package service

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/cloudcms/dashboard-cms-backend/internal/config"
	"github.com/cloudcms/dashboard-cms-backend/internal/redis"
	"github.com/cloudcms/dashboard-cms-backend/internal/repository"
	"github.com/cloudcms/dashboard-cms-backend/internal/webhook"
)

func TestPAT_LifecycleAndVerifyHash(t *testing.T) {
	cfg := &config.Config{JWTSecret: []byte("test-secret-key")}
	repo := repository.NewInMemoryRepository()
	rdb := redis.NewClient(cfg)
	svc := NewServices(cfg, repo, rdb, nil)
	ctx := context.Background()
	tenantID := "99420000-0000-0000-0000-000000009942"

	meta, rawToken, err := svc.CreateAPIKey(ctx, tenantID, "NextJS Prod", []string{"content:read", "media:read"}, "90 Hari")
	if err != nil {
		t.Fatalf("CreateAPIKey failed: %v", err)
	}
	if rawToken == "" || meta["id"] == "" {
		t.Fatalf("expected non-empty rawToken and id")
	}

	// Authenticate with raw token
	identity, err := svc.AuthenticatePAT(ctx, rawToken)
	if err != nil {
		t.Fatalf("AuthenticatePAT failed: %v", err)
	}
	if identity.TenantID != tenantID || len(identity.Scopes) != 2 {
		t.Fatalf("unexpected PAT identity: %+v", identity)
	}

	// Revoke token -> immediate rejection
	keyID := meta["id"].(string)
	if err := svc.RevokeAPIKey(ctx, tenantID, keyID); err != nil {
		t.Fatalf("RevokeAPIKey failed: %v", err)
	}
	if _, err := svc.AuthenticatePAT(ctx, rawToken); err == nil {
		t.Fatalf("expected revoked PAT to fail authentication")
	}

	// Delete token -> removed from list
	if err := svc.DeleteAPIKey(ctx, tenantID, keyID); err != nil {
		t.Fatalf("DeleteAPIKey failed: %v", err)
	}
	if list := svc.GetAPIKeys(ctx, tenantID); len(list) != 0 {
		t.Fatalf("expected 0 API keys after deletion, got %d", len(list))
	}
}

func TestWebhook_SSRFBlockAndRealTestDelivery(t *testing.T) {
	cfg := &config.Config{JWTSecret: []byte("test-secret-key")}
	repo := &repository.Repository{}
	rdb := redis.NewClient(cfg)
	svc := NewServices(cfg, repo, rdb, nil)
	ctx := context.Background()
	tenantID := "99420000-0000-0000-0000-000000009942"

	// 1. SSRF URL blocked
	if _, err := svc.CreateValidatedWebhook(ctx, tenantID, "Bad Hook", "https://127.0.0.1/admin", []string{"article.published"}, ""); !errors.Is(err, webhook.ErrSSRFBlocked) {
		t.Fatalf("expected ErrSSRFBlocked, got %v", err)
	}

	// 2. Real test webhook ping & redeliver against httptest.NewServer
	hits := 0
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		hits++
		w.WriteHeader(http.StatusAccepted)
		_, _ = w.Write([]byte(`{"accepted":true}`))
	}))
	defer srv.Close()

	svc.Dispatcher.AllowInsecureTests = true
	wh, err := svc.CreateValidatedWebhook(ctx, tenantID, "Valid Hook", srv.URL, []string{"lead.received"}, "whsec_custom_9942")
	if err != nil {
		t.Fatalf("CreateValidatedWebhook failed: %v", err)
	}

	del, err := svc.TestWebhook(ctx, tenantID, wh["id"].(string))
	if err != nil {
		t.Fatalf("TestWebhook failed: %v", err)
	}
	if del["status"] != "success" || del["statusCode"] != 202 || hits != 1 {
		t.Fatalf("unexpected delivery telemetry: %+v hits=%d", del, hits)
	}

	// Redeliver
	del2, err := svc.RedeliverWebhook(ctx, tenantID, del["id"].(string))
	if err != nil {
		t.Fatalf("RedeliverWebhook failed: %v", err)
	}
	if del2["status"] != "success" || hits != 2 {
		t.Fatalf("expected 2 total HTTP hits after redeliver, got hits=%d del2=%+v", hits, del2)
	}

	if logs := svc.GetWebhookDeliveries(ctx, tenantID); len(logs) != 2 {
		t.Fatalf("expected 2 persisted delivery logs, got %d", len(logs))
	}
}
