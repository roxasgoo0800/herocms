package service

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"regexp"
	"slices"
	"strings"
	"time"

	"github.com/cloudcms/dashboard-cms-backend/internal/repository"
	"github.com/gin-gonic/gin"
)

var (
	patSafePrefixRe = regexp.MustCompile(`[^a-z0-9]`)
	allowedScopes   = []string{
		"content:read",
		"content:write",
		"content:delete",
		"pages:read",
		"pages:write",
		"leads:read",
		"leads:write",
		"media:read",
		"media:upload",
		"media:delete",
		"telemetry:read",
		"telemetry:write",
		"logs:read",
		"tickets:read",
		"tickets:write",
		"domains:read",
		"domains:write",
		"webhooks:read",
		"webhooks:manage",
		"containers:read",
		"containers:deploy",
		"pages:delete",
		"content:publish",
		"leads:delete",
		"domains:delete",
	}
)

// -----------------------------------------------------------------------------
// Scoped Personal Access Tokens (PAT / api_keys)
// -----------------------------------------------------------------------------

// GetAPIKeys returns cached or fresh tenant PAT metadata (no raw secrets/hashes).
func (s *Services) GetAPIKeys(ctx context.Context, tenantID string) []gin.H {
	cacheKey := fmt.Sprintf("tenant:%s:menu:api_keys", tenantID)
	var cached []gin.H
	if s != nil && s.Redis != nil {
		if hit, _ := s.Redis.GetJSON(ctx, cacheKey, &cached); hit && cached != nil {
			return cached
		}
	}
	var keys []gin.H
	if s != nil && s.Repo != nil {
		keys, _ = s.Repo.GetAPIKeys(ctx, tenantID)
	}
	if keys == nil {
		keys = []gin.H{}
	}
	if s != nil && s.Redis != nil {
		_ = s.Redis.SetJSON(ctx, cacheKey, keys, 15*time.Minute)
	}
	return keys
}

// CreateAPIKey generates a cryptographic SHA-256 hashed scoped Personal Access Token.
// The raw token is returned once upon creation and never persisted in plaintext.
func (s *Services) CreateAPIKey(ctx context.Context, tenantID, name string, scopes []string, expiresOption string) (gin.H, string, error) {
	if s == nil || s.Repo == nil {
		return nil, "", fmt.Errorf("repository tidak tersedia")
	}

	name = strings.TrimSpace(name)
	if name == "" {
		return nil, "", fmt.Errorf("nama Personal Access Token wajib diisi")
	}

	validScopes := make([]string, 0, len(scopes))
	for _, sc := range scopes {
		sc = strings.TrimSpace(sc)
		if slices.Contains(allowedScopes, sc) && !slices.Contains(validScopes, sc) {
			validScopes = append(validScopes, sc)
		}
	}
	if len(validScopes) == 0 {
		return nil, "", fmt.Errorf("pilih minimal 1 cakupan scope PAT yang valid")
	}

	rawBytes := make([]byte, 20)
	if _, err := rand.Read(rawBytes); err != nil {
		return nil, "", fmt.Errorf("gagal menghasilkan token kriptografis: %w", err)
	}
	randHex := hex.EncodeToString(rawBytes)

	shortTenant := patSafePrefixRe.ReplaceAllString(strings.ToLower(tenantID), "")
	if len(shortTenant) > 4 {
		shortTenant = shortTenant[:4]
	} else if shortTenant == "" {
		shortTenant = "9942"
	}

	shortSlug := patSafePrefixRe.ReplaceAllString(strings.ToLower(name), "")
	if len(shortSlug) > 4 {
		shortSlug = shortSlug[:4]
	} else if shortSlug == "" {
		shortSlug = "api"
	}

	prefix := fmt.Sprintf("stack_pat_%s_%s", shortTenant, shortSlug)
	rawToken := fmt.Sprintf("%s_%s", prefix, randHex)
	masked := fmt.Sprintf("%s_••••••••••••%s", prefix, randHex[len(randHex)-4:])

	sum := sha256.Sum256([]byte(rawToken))
	keyHash := hex.EncodeToString(sum[:])

	expiresOption = strings.TrimSpace(expiresOption)
	if expiresOption == "" {
		expiresOption = "90 Hari"
	}
	expiresAt := parsePatExpiration(expiresOption)

	created, err := s.Repo.CreateAPIKey(ctx, tenantID, name, prefix, masked, keyHash, validScopes, expiresOption, expiresAt)
	if err != nil {
		return nil, "", err
	}

	s.InvalidateTenantCache(ctx, tenantID)
	return created, rawToken, nil
}

// RevokeAPIKey disables an active PAT immediately in PostgreSQL and Redis.
func (s *Services) RevokeAPIKey(ctx context.Context, tenantID, keyID string) error {
	if s == nil || s.Repo == nil {
		return fmt.Errorf("repository tidak tersedia")
	}
	if err := s.Repo.RevokeAPIKey(ctx, tenantID, keyID); err != nil {
		return err
	}
	s.InvalidateTenantCache(ctx, tenantID)
	if s.Redis != nil {
		_ = s.Redis.DeleteKeysByPrefix(ctx, "pat:hash:")
	}
	return nil
}

// DeleteAPIKey removes a PAT permanently from PostgreSQL and Redis.
func (s *Services) DeleteAPIKey(ctx context.Context, tenantID, keyID string) error {
	if s == nil || s.Repo == nil {
		return nil
	}
	if err := s.Repo.DeleteAPIKey(ctx, tenantID, keyID); err != nil {
		return err
	}
	s.InvalidateTenantCache(ctx, tenantID)
	if s.Redis != nil {
		_ = s.Redis.DeleteKeysByPrefix(ctx, "pat:hash:")
	}
	return nil
}

// AuthenticatePAT validates a raw Bearer PAT token via SHA-256 lookup (Redis + PostgreSQL).
func (s *Services) AuthenticatePAT(ctx context.Context, rawToken string) (*repository.PATIdentity, error) {
	if s == nil || s.Repo == nil {
		return nil, fmt.Errorf("repository tidak tersedia")
	}
	rawToken = strings.TrimSpace(rawToken)
	if rawToken == "" {
		return nil, fmt.Errorf("token kosong")
	}

	sum := sha256.Sum256([]byte(rawToken))
	keyHash := hex.EncodeToString(sum[:])

	cacheKey := "pat:hash:" + keyHash
	if s.Redis != nil {
		var cached repository.PATIdentity
		if hit, _ := s.Redis.GetJSON(ctx, cacheKey, &cached); hit && cached.ID != "" {
			if cached.Status != "active" {
				return nil, fmt.Errorf("token telah dicabut (revoked)")
			}
			go func(id string) {
				bgCtx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
				defer cancel()
				s.Repo.TouchAPIKeyLastUsed(bgCtx, id)
				s.InvalidateTenantCache(bgCtx, cached.TenantID)
			}(cached.ID)
			return &cached, nil
		}
	}

	identity, err := s.Repo.VerifyPATByHash(ctx, keyHash)
	if err != nil {
		return nil, err
	}

	if s.Redis != nil {
		_ = s.Redis.SetJSON(ctx, cacheKey, identity, 5*time.Minute)
	}
	s.Repo.TouchAPIKeyLastUsed(ctx, identity.ID)
	s.InvalidateTenantCache(ctx, identity.TenantID)
	return identity, nil
}

func parsePatExpiration(opt string) *time.Time {
	now := time.Now().UTC()
	switch strings.ToLower(opt) {
	case "30 hari":
		t := now.AddDate(0, 0, 30)
		return &t
	case "90 hari":
		t := now.AddDate(0, 0, 90)
		return &t
	case "1 tahun":
		t := now.AddDate(1, 0, 0)
		return &t
	case "tidak pernah":
		return nil
	default:
		t := now.AddDate(0, 0, 90)
		return &t
	}
}

// -----------------------------------------------------------------------------
// Anti-SSRF Real HTTP Webhook Dispatching & Delivery History
// -----------------------------------------------------------------------------

// CreateValidatedWebhook checks targetURL against Anti-SSRF rules, generates an HMAC signing secret if absent, and persists it.
func (s *Services) CreateValidatedWebhook(ctx context.Context, tenantID, name, targetURL string, events []string, secretKey string) (gin.H, error) {
	if s == nil || s.Repo == nil {
		return nil, fmt.Errorf("repository tidak tersedia")
	}
	if err := s.Dispatcher.ValidateURL(ctx, targetURL); err != nil {
		return nil, err
	}
	secretKey = strings.TrimSpace(secretKey)
	if secretKey == "" {
		raw := make([]byte, 16)
		_, _ = rand.Read(raw)
		secretKey = "whsec_" + hex.EncodeToString(raw)
	}
	wh, err := s.Repo.CreateWebhookWithSecret(ctx, tenantID, name, targetURL, secretKey, events)
	if err != nil {
		return nil, err
	}
	s.InvalidateTenantCache(ctx, tenantID)
	return wh, nil
}

// GetWebhookDeliveries lists recent HTTP delivery telemetry logs from PostgreSQL/Redis.
func (s *Services) GetWebhookDeliveries(ctx context.Context, tenantID string) []gin.H {
	cacheKey := fmt.Sprintf("tenant:%s:menu:webhook_deliveries", tenantID)
	var cached []gin.H
	if s != nil && s.Redis != nil {
		if hit, _ := s.Redis.GetJSON(ctx, cacheKey, &cached); hit && cached != nil {
			return cached
		}
	}
	var list []gin.H
	if s != nil && s.Repo != nil {
		list, _ = s.Repo.GetWebhookDeliveries(ctx, tenantID, 25)
	}
	if list == nil {
		list = []gin.H{}
	}
	if s != nil && s.Redis != nil {
		_ = s.Redis.SetJSON(ctx, cacheKey, list, 5*time.Minute)
	}
	return list
}

// TestWebhook performs a real signed HTTP POST request to the registered webhook URL and records the delivery telemetry.
func (s *Services) TestWebhook(ctx context.Context, tenantID, webhookID string) (gin.H, error) {
	if s == nil || s.Repo == nil {
		return nil, fmt.Errorf("repository tidak tersedia")
	}
	wh, err := s.Repo.GetWebhookWithSecret(ctx, tenantID, webhookID)
	if err != nil {
		return nil, err
	}

	evList, _ := wh["events"].([]string)
	eventName := "webhook.ping"
	if len(evList) > 0 && strings.TrimSpace(evList[0]) != "" {
		eventName = evList[0]
	}

	payload := map[string]interface{}{
		"event":     eventName,
		"timestamp": time.Now().UTC().Format(time.RFC3339),
		"tenant_id": tenantID,
		"data": map[string]interface{}{
			"test":         true,
			"triggered_by": "manual_ping",
			"webhook_id":   wh["id"],
			"webhook_name": wh["name"],
		},
	}

	return s.dispatchAndRecord(ctx, tenantID, wh, eventName, payload), nil
}

// RedeliverWebhook re-sends a previous webhook delivery payload via real HTTP POST with fresh HMAC-SHA256 timestamp.
func (s *Services) RedeliverWebhook(ctx context.Context, tenantID, deliveryID string) (gin.H, error) {
	if s == nil || s.Repo == nil {
		return nil, fmt.Errorf("repository tidak tersedia")
	}
	prev, err := s.Repo.GetWebhookDeliveryByID(ctx, tenantID, deliveryID)
	if err != nil {
		return nil, err
	}

	webhookID := fmt.Sprintf("%v", prev["webhookId"])
	wh, err := s.Repo.GetWebhookWithSecret(ctx, tenantID, webhookID)
	if err != nil {
		return nil, err
	}

	eventName := fmt.Sprintf("%v", prev["event"])
	payload, _ := prev["requestPayload"].(map[string]interface{})
	if payload == nil {
		payload = map[string]interface{}{
			"event":     eventName,
			"timestamp": time.Now().UTC().Format(time.RFC3339),
			"tenant_id": tenantID,
			"retry_of":  deliveryID,
		}
	}

	return s.dispatchAndRecord(ctx, tenantID, wh, eventName, payload), nil
}

// TriggerWebhookEvent dispatches a domain event asynchronously to all active tenant webhooks subscribed to eventName.
func (s *Services) TriggerWebhookEvent(tenantID, eventName string, data map[string]interface{}) {
	if s == nil || s.Repo == nil || s.Dispatcher == nil {
		return
	}
	go func() {
		ctx, cancel := context.WithTimeout(context.Background(), 12*time.Second)
		defer cancel()

		hooks, err := s.Repo.GetWebhooks(ctx, tenantID)
		if err != nil || len(hooks) == 0 {
			return
		}

		for _, item := range hooks {
			if fmt.Sprintf("%v", item["status"]) != "active" {
				continue
			}
			evs, _ := item["events"].([]string)
			if !slices.Contains(evs, eventName) && !slices.Contains(evs, "*") {
				continue
			}
			whID := fmt.Sprintf("%v", item["id"])
			fullWh, err := s.Repo.GetWebhookWithSecret(ctx, tenantID, whID)
			if err != nil {
				continue
			}
			payload := map[string]interface{}{
				"event":     eventName,
				"timestamp": time.Now().UTC().Format(time.RFC3339),
				"tenant_id": tenantID,
				"data":      data,
			}
			s.dispatchAndRecord(ctx, tenantID, fullWh, eventName, payload)
		}
	}()
}

func (s *Services) dispatchAndRecord(ctx context.Context, tenantID string, wh gin.H, eventName string, payload map[string]interface{}) gin.H {
	webhookID := fmt.Sprintf("%v", wh["id"])
	webhookName := fmt.Sprintf("%v", wh["name"])
	targetURL := fmt.Sprintf("%v", wh["url"])
	secretKey := fmt.Sprintf("%v", wh["secretKey"])

	deliveryID := fmt.Sprintf("del_%d", time.Now().UnixNano())
	res := s.Dispatcher.Dispatch(ctx, targetURL, secretKey, deliveryID, eventName, payload)

	entry := gin.H{
		"id":             res.DeliveryID,
		"webhookId":      webhookID,
		"webhookName":    webhookName,
		"targetUrl":      targetURL,
		"event":          eventName,
		"statusCode":     res.StatusCode,
		"durationMs":     res.DurationMs,
		"timestamp":      time.Now().UTC().Format(time.RFC3339),
		"status":         res.Status,
		"requestHeaders": res.RequestHeaders,
		"requestPayload": res.RequestPayload,
		"responseBody":   res.ResponseBody,
	}

	saved := s.Repo.RecordWebhookDelivery(ctx, tenantID, entry)
	s.Repo.UpdateWebhookLastTriggered(ctx, tenantID, webhookID, time.Now().UTC().Format("02 Jan 15:04 UTC"))
	s.InvalidateTenantCache(ctx, tenantID)
	return saved
}

// -----------------------------------------------------------------------------
// Headless API Operations (Triggered via Scoped PAT /api/v1/*)
// -----------------------------------------------------------------------------

// SubmitHeadlessLead stores a lead in PostgreSQL and triggers lead.received webhook events.
func (s *Services) SubmitHeadlessLead(ctx context.Context, tenantID, name, email, message string) (gin.H, error) {
	if s == nil || s.Repo == nil {
		return nil, fmt.Errorf("repository tidak tersedia")
	}
	lead, err := s.Repo.CreateLead(ctx, tenantID, name, email, message, "headless_api")
	if err != nil {
		return nil, err
	}
	s.TriggerWebhookEvent(tenantID, "lead.received", map[string]interface{}{
		"lead_id": lead["id"],
		"name":    name,
		"email":   email,
		"source":  "headless_api",
	})
	return lead, nil
}
