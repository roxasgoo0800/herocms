package service

import (
	"context"
	"testing"

	"github.com/cloudcms/dashboard-cms-backend/internal/config"
	"github.com/cloudcms/dashboard-cms-backend/internal/redis"
	"github.com/cloudcms/dashboard-cms-backend/internal/repository"
	"github.com/gin-gonic/gin"
)

func newTestSyncServices() (*Services, *repository.Repository, *redis.Client, string) {
	cfg := &config.Config{
		Port:                 "8085",
		JWTSecret:            []byte("test-secret-key-32-bytes-minimum"),
		Environment:          "development",
		AllowDevAuthBypass:   true,
	}
	repo := repository.NewInMemoryRepository()
	rdb := redis.NewClient(cfg) // uses in-memory Redis store when offline
	svc := NewServices(cfg, repo, rdb, nil)
	svc.Orchestrator = nil // isolate DB + Redis 1:1 sync in unit tests
	tenantID := "99420000-0000-0000-0000-000000009942"
	return svc, repo, rdb, tenantID
}

func TestSync1to1_ContainerLifecycleAndTelemetry(t *testing.T) {
	ctx := context.Background()
	svc, repo, rdb, tenantID := newTestSyncServices()

	repo.Containers = []gin.H{
		{
			"id":           "site-sync-1",
			"name":         "Toko Sync",
			"subdomain":    "tokosync.stackbyte.id",
			"status":       "stopped",
			"uptime":       "Standby • Offline",
			"cpuUsage":     0,
			"ramUsage":     0,
			"ramLimit":     256,
			"lastDeployed": "14 Dec 2026",
		},
	}

	// Warm bundle before mutation
	if _, err := svc.WarmAllMenusCache(ctx, tenantID); err != nil {
		t.Fatalf("WarmAllMenusCache failed: %v", err)
	}

	// Start container -> DB, Redis telemetry, and menu cache must all reflect running
	if ok, err := svc.StartContainer(ctx, tenantID, "site-sync-1"); !ok || err != nil {
		t.Fatalf("StartContainer failed: ok=%v err=%v", ok, err)
	}

	var tel gin.H
	hit, _ := rdb.GetContainerTelemetry(ctx, tenantID, "site-sync-1", &tel)
	if !hit || tel["status"] != "running" {
		t.Fatalf("expected Redis telemetry status=running, got hit=%v tel=%+v", hit, tel)
	}

	listRes, err := svc.GetContainers(ctx, tenantID)
	if err != nil {
		t.Fatalf("GetContainers failed: %v", err)
	}
	list := listRes["containers"].([]gin.H)
	if len(list) != 1 || list[0]["status"] != "running" {
		t.Fatalf("expected GetContainers status=running, got %+v", list)
	}

	// Stop container -> DB, Redis telemetry, and menu cache must all reflect stopped with 0 CPU/RAM
	if ok, err := svc.StopContainer(ctx, tenantID, "site-sync-1"); !ok || err != nil {
		t.Fatalf("StopContainer failed: ok=%v err=%v", ok, err)
	}

	var telAfter gin.H
	hit, _ = rdb.GetContainerTelemetry(ctx, tenantID, "site-sync-1", &telAfter)
	if !hit || telAfter["status"] != "stopped" || telAfter["cpu_percentage"] != float64(0) {
		t.Fatalf("expected Redis telemetry status=stopped cpu=0, got hit=%v tel=%+v", hit, telAfter)
	}

	listAfter, _ := svc.GetContainers(ctx, tenantID)
	itemsAfter := listAfter["containers"].([]gin.H)
	if itemsAfter[0]["status"] != "stopped" || itemsAfter[0]["cpuUsage"] != 0 {
		t.Fatalf("expected GetContainers stopped & cpu=0, got %+v", itemsAfter[0])
	}
}

func TestSync1to1_DomainsWebhooksBillingAndDrafts(t *testing.T) {
	ctx := context.Background()
	svc, repo, rdb, tenantID := newTestSyncServices()

	repo.Containers = []gin.H{
		{
			"id":           "site-sync-2",
			"name":         "Corporate Sync",
			"subdomain":    "corp.stackbyte.id",
			"customDomain": "",
			"status":       "running",
		},
	}

	// 1. Warm cache first to ensure mutations properly invalidate Redis
	_, _ = svc.WarmAllMenusCache(ctx, tenantID)

	// 2. Domain create & delete must reflect in GetDomains AND linked container
	dom, err := svc.CreateDomain(ctx, tenantID, "site-sync-2", "https://corp.example.com/path")
	if err != nil {
		t.Fatalf("CreateDomain failed: %v", err)
	}
	if dom["domain"] != "corp.example.com" {
		t.Fatalf("expected sanitized domain corp.example.com, got %v", dom["domain"])
	}
	domains := svc.GetDomains(ctx, tenantID)
	if len(domains) != 1 || domains[0]["domain"] != "corp.example.com" {
		t.Fatalf("expected 1 synced domain after CreateDomain, got %+v", domains)
	}

	if err := svc.DeleteDomain(ctx, tenantID, dom["id"].(string)); err != nil {
		t.Fatalf("DeleteDomain failed: %v", err)
	}
	if got := svc.GetDomains(ctx, tenantID); len(got) != 0 {
		t.Fatalf("expected 0 domains after DeleteDomain, got %+v", got)
	}

	// 3. Webhook create, toggle, and delete must invalidate Redis and stay 1:1
	wh, err := svc.CreateWebhook(ctx, tenantID, "Deploy Hook", "https://hooks.example.com/deploy", []string{"site.deployed"})
	if err != nil {
		t.Fatalf("CreateWebhook failed: %v", err)
	}
	whID := wh["id"].(string)
	if len(svc.GetWebhooks(ctx, tenantID)) != 1 {
		t.Fatalf("expected 1 webhook after CreateWebhook")
	}

	newStatus, err := svc.ToggleWebhookStatus(ctx, tenantID, whID)
	if err != nil || newStatus != "paused" {
		t.Fatalf("expected webhook toggled to paused, got status=%s err=%v", newStatus, err)
	}
	if whList := svc.GetWebhooks(ctx, tenantID); whList[0]["status"] != "paused" {
		t.Fatalf("expected cached webhook status=paused, got %+v", whList[0])
	}

	if err := svc.DeleteWebhook(ctx, tenantID, whID); err != nil {
		t.Fatalf("DeleteWebhook failed: %v", err)
	}
	if len(svc.GetWebhooks(ctx, tenantID)) != 0 {
		t.Fatalf("expected 0 webhooks after DeleteWebhook")
	}

	// 4. Billing quota reflects real storage (not hardcoded 120 MB) & checkout updates invoices
	quota := svc.GetBillingQuota(ctx, tenantID)
	plan := quota["plan"].(gin.H)
	if plan["usedStorage"] != "0 MB" {
		t.Fatalf("expected real usedStorage='0 MB' for 0 assets, got %v", plan["usedStorage"])
	}

	checkoutRes, err := svc.ProcessCheckout(ctx, CheckoutInput{
		TenantID:      tenantID,
		PlanTier:      "agency",
		PaymentMethod: "qris",
	})
	if err != nil {
		t.Fatalf("ProcessCheckout failed: %v", err)
	}
	if checkoutRes["plan"].(gin.H)["name"] != "Stack Agency Plan" {
		t.Fatalf("expected Stack Agency Plan, got %v", checkoutRes["plan"].(gin.H)["name"])
	}
	if invs := svc.GetInvoices(ctx, tenantID); len(invs) != 1 {
		t.Fatalf("expected 1 invoice after checkout, got %d", len(invs))
	}

	// 5. SaveSiteDesign invalidates stale Redis editor draft
	_ = svc.SaveEditorDraft(ctx, tenantID, "site-sync-2", gin.H{"stale": true})
	if err := svc.SaveSiteDesign(ctx, tenantID, "site-sync-2", gin.H{"accentColor": "#2563eb"}); err != nil {
		t.Fatalf("SaveSiteDesign failed: %v", err)
	}
	if _, draftErr := svc.GetEditorDraft(ctx, tenantID, "site-sync-2"); draftErr == nil {
		t.Fatalf("expected stale Redis draft to be invalidated on SaveSiteDesign")
	}
	_ = rdb
}
