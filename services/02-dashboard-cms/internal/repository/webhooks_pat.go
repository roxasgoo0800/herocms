package repository

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"log"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

// CreateWebhookWithSecret persists a webhook subscription including its HMAC signing secret.
func (r *Repository) CreateWebhookWithSecret(ctx context.Context, tenantID, name, targetURL, secretKey string, events []string) (gin.H, error) {
	if len(events) == 0 {
		events = []string{"site.deployed"}
	}
	eventsBytes, _ := json.Marshal(events)

	if r != nil && r.DB != nil {
		var id string
		err := r.DB.QueryRowContext(ctx, `
			INSERT INTO webhooks (tenant_id, name, url, secret_key, events, status, last_triggered)
			VALUES ($1, $2, $3, $4, $5::jsonb, 'active', 'Belum pernah dipicu')
			RETURNING id::text
		`, tenantID, name, targetURL, secretKey, string(eventsBytes)).Scan(&id)
		if err != nil {
			return nil, err
		}
		return gin.H{
			"id":            id,
			"name":          name,
			"url":           targetURL,
			"secretKey":     maskSecretPreview(secretKey),
			"events":        events,
			"status":        "active",
			"lastTriggered": "Belum pernah dipicu",
		}, nil
	}

	r.mu.Lock()
	defer r.mu.Unlock()
	wh := gin.H{
		"id":            uuid.New().String(),
		"name":          name,
		"url":           targetURL,
		"secretKey":     secretKey,
		"events":        events,
		"status":        "active",
		"lastTriggered": "Belum pernah dipicu",
	}
	r.Webhooks = append([]gin.H{wh}, r.Webhooks...)
	return wh, nil
}

// GetWebhookWithSecret retrieves a webhook record (including raw secretKey for server-side HMAC signing).
func (r *Repository) GetWebhookWithSecret(ctx context.Context, tenantID, webhookID string) (gin.H, error) {
	if r == nil {
		return nil, fmt.Errorf("repository tidak tersedia")
	}
	if r.DB != nil {
		var id, name, url, secretKey, eventsStr, status, lastTriggered string
		err := r.DB.QueryRowContext(ctx, `
			SELECT id::text, name, url, COALESCE(secret_key, ''), events::text, status, last_triggered
			FROM webhooks
			WHERE tenant_id = $1 AND id::text = $2
		`, tenantID, webhookID).Scan(&id, &name, &url, &secretKey, &eventsStr, &status, &lastTriggered)
		if err != nil {
			return nil, fmt.Errorf("webhook tidak ditemukan")
		}
		var evList []string
		_ = json.Unmarshal([]byte(eventsStr), &evList)
		return gin.H{
			"id":            id,
			"name":          name,
			"url":           url,
			"secretKey":     secretKey,
			"events":        evList,
			"status":        status,
			"lastTriggered": lastTriggered,
		}, nil
	}

	r.mu.RLock()
	defer r.mu.RUnlock()
	for _, w := range r.Webhooks {
		if fmt.Sprintf("%v", w["id"]) == webhookID {
			return w, nil
		}
	}
	return nil, fmt.Errorf("webhook tidak ditemukan")
}

// UpdateWebhookLastTriggered updates the human-readable last_triggered timestamp after dispatch.
func (r *Repository) UpdateWebhookLastTriggered(ctx context.Context, tenantID, webhookID, label string) {
	if r == nil {
		return
	}
	if r.DB != nil {
		_, _ = r.DB.ExecContext(ctx, `
			UPDATE webhooks SET last_triggered = $3 WHERE tenant_id = $1 AND id::text = $2
		`, tenantID, webhookID, label)
		return
	}
	r.mu.Lock()
	defer r.mu.Unlock()
	for _, w := range r.Webhooks {
		if fmt.Sprintf("%v", w["id"]) == webhookID {
			w["lastTriggered"] = label
			break
		}
	}
}

// RecordWebhookDelivery persists an HTTP webhook dispatch attempt to PostgreSQL/memory.
func (r *Repository) RecordWebhookDelivery(ctx context.Context, tenantID string, entry gin.H) gin.H {
	if r == nil {
		return entry
	}
	headersBytes, _ := json.Marshal(entry["requestHeaders"])
	payloadBytes, _ := json.Marshal(entry["requestPayload"])

	webhookID := fmt.Sprintf("%v", entry["webhookId"])
	webhookName := fmt.Sprintf("%v", entry["webhookName"])
	targetURL := fmt.Sprintf("%v", entry["targetUrl"])
	eventName := fmt.Sprintf("%v", entry["event"])
	statusCode, _ := entry["statusCode"].(int)
	durationMs, _ := entry["durationMs"].(int)
	statusStr := fmt.Sprintf("%v", entry["status"])
	respBody := fmt.Sprintf("%v", entry["responseBody"])

	if r.DB != nil {
		var id string
		var createdAt time.Time
		err := r.DB.QueryRowContext(ctx, `
			INSERT INTO webhook_deliveries (
				tenant_id, webhook_id, webhook_name, target_url, event,
				status_code, duration_ms, status, request_headers, request_payload, response_body
			)
			VALUES ($1, $2::uuid, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb, $11)
			RETURNING id::text, created_at
		`, tenantID, webhookID, webhookName, targetURL, eventName, statusCode, durationMs, statusStr,
			string(headersBytes), string(payloadBytes), respBody).Scan(&id, &createdAt)
		if err == nil {
			entry["id"] = id
			entry["timestamp"] = createdAt.UTC().Format(time.RFC3339)
			return entry
		}
	}

	r.mu.Lock()
	defer r.mu.Unlock()
	if entry["id"] == nil || entry["id"] == "" {
		entry["id"] = uuid.New().String()
	}
	if entry["timestamp"] == nil || entry["timestamp"] == "" {
		entry["timestamp"] = time.Now().UTC().Format(time.RFC3339)
	}
	r.WebhookDeliveries = append([]gin.H{entry}, r.WebhookDeliveries...)
	if len(r.WebhookDeliveries) > 50 {
		r.WebhookDeliveries = r.WebhookDeliveries[:50]
	}
	return entry
}

// GetWebhookDeliveries lists recent HTTP delivery telemetry records for a tenant.
func (r *Repository) GetWebhookDeliveries(ctx context.Context, tenantID string, limit int) ([]gin.H, error) {
	if limit <= 0 || limit > 100 {
		limit = 25
	}
	if r == nil {
		return []gin.H{}, nil
	}
	if r.DB != nil {
		rows, err := r.DB.QueryContext(ctx, `
			SELECT id::text, webhook_id::text, webhook_name, target_url, event,
			       status_code, duration_ms, status, request_headers::text,
			       request_payload::text, response_body, created_at
			FROM webhook_deliveries
			WHERE tenant_id = $1
			ORDER BY created_at DESC
			LIMIT $2
		`, tenantID, limit)
		if err == nil {
			defer rows.Close()
			list := make([]gin.H, 0)
			for rows.Next() {
				var id, whID, whName, targetURL, ev, statusStr, hdrStr, payStr, respBody string
				var statusCode, durationMs int
				var createdAt time.Time
				if err := rows.Scan(&id, &whID, &whName, &targetURL, &ev, &statusCode, &durationMs, &statusStr, &hdrStr, &payStr, &respBody, &createdAt); err == nil {
					var hdrMap map[string]string
					var payMap map[string]interface{}
					_ = json.Unmarshal([]byte(hdrStr), &hdrMap)
					_ = json.Unmarshal([]byte(payStr), &payMap)
					list = append(list, gin.H{
						"id":             id,
						"webhookId":      whID,
						"webhookName":    whName,
						"targetUrl":      targetURL,
						"event":          ev,
						"statusCode":     statusCode,
						"durationMs":     durationMs,
						"status":         statusStr,
						"timestamp":      createdAt.UTC().Format(time.RFC3339),
						"requestHeaders": hdrMap,
						"requestPayload": payMap,
						"responseBody":   respBody,
					})
				}
			}
			return list, rows.Err()
		}
	}

	r.mu.RLock()
	defer r.mu.RUnlock()
	if len(r.WebhookDeliveries) > limit {
		return r.WebhookDeliveries[:limit], nil
	}
	return r.WebhookDeliveries, nil
}

// GetWebhookDeliveryByID fetches a single delivery log entry for manual redelivery.
func (r *Repository) GetWebhookDeliveryByID(ctx context.Context, tenantID, deliveryID string) (gin.H, error) {
	list, err := r.GetWebhookDeliveries(ctx, tenantID, 100)
	if err != nil {
		return nil, err
	}
	for _, item := range list {
		if fmt.Sprintf("%v", item["id"]) == deliveryID {
			return item, nil
		}
	}
	return nil, fmt.Errorf("log pengiriman webhook tidak ditemukan")
}

// -----------------------------------------------------------------------------
// Scoped Personal Access Tokens (api_keys)
// -----------------------------------------------------------------------------

// GetAPIKeys returns all tenant PAT metadata (never returning raw tokens or hashes).
func (r *Repository) GetAPIKeys(ctx context.Context, tenantID string) ([]gin.H, error) {
	if r == nil {
		return []gin.H{}, nil
	}
	if r.DB != nil {
		rows, err := r.DB.QueryContext(ctx, `
			SELECT id::text, name, key_prefix, token_masked, scopes::text,
			       status, expires_option, expires_at, last_used_at, created_at
			FROM api_keys
			WHERE tenant_id = $1
			ORDER BY created_at DESC
		`, tenantID)
		if err == nil {
			defer rows.Close()
			list := make([]gin.H, 0)
			for rows.Next() {
				var id, name, prefix, masked, scopesStr, status, expOpt string
				var expiresAt, lastUsed sql.NullTime
				var createdAt time.Time
				if err := rows.Scan(&id, &name, &prefix, &masked, &scopesStr, &status, &expOpt, &expiresAt, &lastUsed, &createdAt); err == nil {
					var scopes []string
					_ = json.Unmarshal([]byte(scopesStr), &scopes)
					if expiresAt.Valid && time.Now().UTC().After(expiresAt.Time) && status == "active" {
						status = "expired"
					}
					lastUsedStr := "Belum pernah digunakan"
					if lastUsed.Valid {
						lastUsedStr = lastUsed.Time.UTC().Format(time.RFC3339)
					}
					list = append(list, gin.H{
						"id":          id,
						"name":        name,
						"tokenPrefix": prefix,
						"tokenMasked": masked,
						"scopes":      scopes,
						"status":      status,
						"expiresAt":   expOpt,
						"lastUsedAt":  lastUsedStr,
						"createdAt":   createdAt.UTC().Format("02 Jan 2006"),
					})
				}
			}
			return list, rows.Err()
		}
	}

	r.mu.RLock()
	defer r.mu.RUnlock()
	out := make([]gin.H, 0, len(r.APIKeys))
	for _, k := range r.APIKeys {
		out = append(out, gin.H{
			"id":          k["id"],
			"name":        k["name"],
			"tokenPrefix": k["tokenPrefix"],
			"tokenMasked": k["tokenMasked"],
			"scopes":      k["scopes"],
			"status":      k["status"],
			"expiresAt":   k["expiresAt"],
			"lastUsedAt":  k["lastUsedAt"],
			"createdAt":   k["createdAt"],
		})
	}
	return out, nil
}

// CreateAPIKey inserts a SHA-256 hashed scoped Personal Access Token into PostgreSQL/memory.
func (r *Repository) CreateAPIKey(
	ctx context.Context,
	tenantID, name, prefix, tokenMasked, keyHash string,
	scopes []string,
	expiresOption string,
	expiresAt *time.Time,
) (gin.H, error) {
	scopesBytes, _ := json.Marshal(scopes)

	if r != nil && r.DB != nil {
		var id string
		var createdAt time.Time
		err := r.DB.QueryRowContext(ctx, `
			INSERT INTO api_keys (
				tenant_id, name, key_prefix, token_masked, key_hash,
				scopes, status, expires_option, expires_at
			)
			VALUES ($1, $2, $3, $4, $5, $6::jsonb, 'active', $7, $8)
			RETURNING id::text, created_at
		`, tenantID, name, prefix, tokenMasked, keyHash, string(scopesBytes), expiresOption, expiresAt).Scan(&id, &createdAt)
		if err != nil {
			return nil, err
		}
		return gin.H{
			"id":          id,
			"name":        name,
			"tokenPrefix": prefix,
			"tokenMasked": tokenMasked,
			"scopes":      scopes,
			"status":      "active",
			"expiresAt":   expiresOption,
			"lastUsedAt":  "Belum pernah digunakan",
			"createdAt":   createdAt.UTC().Format("02 Jan 2006"),
		}, nil
	}

	r.mu.Lock()
	defer r.mu.Unlock()
	id := uuid.New().String()
	item := gin.H{
		"id":          id,
		"tenantId":    tenantID,
		"name":        name,
		"tokenPrefix": prefix,
		"tokenMasked": tokenMasked,
		"keyHash":     keyHash,
		"scopes":      scopes,
		"status":      "active",
		"expiresAt":   expiresOption,
		"expiresTime": expiresAt,
		"lastUsedAt":  "Belum pernah digunakan",
		"createdAt":   time.Now().UTC().Format("02 Jan 2006"),
	}
	r.APIKeys = append([]gin.H{item}, r.APIKeys...)
	return gin.H{
		"id":          id,
		"name":        name,
		"tokenPrefix": prefix,
		"tokenMasked": tokenMasked,
		"scopes":      scopes,
		"status":      "active",
		"expiresAt":   expiresOption,
		"lastUsedAt":  "Belum pernah digunakan",
		"createdAt":   item["createdAt"],
	}, nil
}

// RevokeAPIKey sets an API key status to 'revoked' in PostgreSQL/memory.
func (r *Repository) RevokeAPIKey(ctx context.Context, tenantID, keyID string) error {
	if r == nil {
		return fmt.Errorf("repository tidak tersedia")
	}
	if r.DB != nil {
		res, err := r.DB.ExecContext(ctx, `
			UPDATE api_keys SET status = 'revoked' WHERE tenant_id = $1 AND id::text = $2
		`, tenantID, keyID)
		if err != nil {
			return err
		}
		if rows, _ := res.RowsAffected(); rows == 0 {
			return fmt.Errorf("token PAT tidak ditemukan")
		}
		return nil
	}
	r.mu.Lock()
	defer r.mu.Unlock()
	for _, k := range r.APIKeys {
		if fmt.Sprintf("%v", k["id"]) == keyID {
			k["status"] = "revoked"
			return nil
		}
	}
	return fmt.Errorf("token PAT tidak ditemukan")
}

// DeleteAPIKey permanently removes an API key for the tenant.
func (r *Repository) DeleteAPIKey(ctx context.Context, tenantID, keyID string) error {
	if r == nil {
		return nil
	}
	if r.DB != nil {
		_, err := r.DB.ExecContext(ctx, `DELETE FROM api_keys WHERE tenant_id = $1 AND id::text = $2`, tenantID, keyID)
		return err
	}
	r.mu.Lock()
	defer r.mu.Unlock()
	for i, k := range r.APIKeys {
		if fmt.Sprintf("%v", k["id"]) == keyID {
			r.APIKeys = append(r.APIKeys[:i], r.APIKeys[i+1:]...)
			return nil
		}
	}
	return nil
}

// PATIdentity represents an authenticated scoped Personal Access Token resolved from SHA-256 hash.
type PATIdentity struct {
	ID       string   `json:"id"`
	TenantID string   `json:"tenantId"`
	Name     string   `json:"name"`
	Scopes   []string `json:"scopes"`
	Status   string   `json:"status"`
}

// VerifyPATByHash looks up a SHA-256 token hash and verifies it is active and unexpired.
func (r *Repository) VerifyPATByHash(ctx context.Context, keyHash string) (*PATIdentity, error) {
	if r == nil {
		return nil, fmt.Errorf("repository tidak tersedia")
	}
	if r.DB != nil {
		var id, tenantID, name, scopesStr, status string
		var expiresAt sql.NullTime
		err := r.DB.QueryRowContext(ctx, `
			SELECT id::text, tenant_id::text, name, scopes::text, status, expires_at
			FROM api_keys
			WHERE key_hash = $1
			LIMIT 1
		`, keyHash).Scan(&id, &tenantID, &name, &scopesStr, &status, &expiresAt)
		if err != nil {
			return nil, fmt.Errorf("token tidak valid")
		}
		if status != "active" {
			return nil, fmt.Errorf("token telah dicabut (revoked)")
		}
		if expiresAt.Valid && time.Now().UTC().After(expiresAt.Time) {
			return nil, fmt.Errorf("token telah kedaluwarsa")
		}
		var scopes []string
		_ = json.Unmarshal([]byte(scopesStr), &scopes)
		return &PATIdentity{
			ID:       id,
			TenantID: tenantID,
			Name:     name,
			Scopes:   scopes,
			Status:   status,
		}, nil
	}

	r.mu.RLock()
	defer r.mu.RUnlock()
	for _, k := range r.APIKeys {
		if fmt.Sprintf("%v", k["keyHash"]) == keyHash {
			status := fmt.Sprintf("%v", k["status"])
			if status != "active" {
				return nil, fmt.Errorf("token telah dicabut (revoked)")
			}
			if exp, ok := k["expiresTime"].(*time.Time); ok && exp != nil && time.Now().UTC().After(*exp) {
				return nil, fmt.Errorf("token telah kedaluwarsa")
			}
			scopes, _ := k["scopes"].([]string)
			return &PATIdentity{
				ID:       fmt.Sprintf("%v", k["id"]),
				TenantID: fmt.Sprintf("%v", k["tenantId"]),
				Name:     fmt.Sprintf("%v", k["name"]),
				Scopes:   scopes,
				Status:   status,
			}, nil
		}
	}
	return nil, fmt.Errorf("token tidak valid")
}

// TouchAPIKeyLastUsed stamps last_used_at after a valid PAT request.
func (r *Repository) TouchAPIKeyLastUsed(ctx context.Context, keyID string) {
	if r == nil {
		return
	}
	now := time.Now().UTC()
	if r.DB != nil {
		_, _ = r.DB.ExecContext(ctx, `UPDATE api_keys SET last_used_at = $2 WHERE id::text = $1`, keyID, now)
		return
	}
	r.mu.Lock()
	defer r.mu.Unlock()
	for _, k := range r.APIKeys {
		if fmt.Sprintf("%v", k["id"]) == keyID {
			k["lastUsedAt"] = now.Format(time.RFC3339)
			break
		}
	}
}

// -----------------------------------------------------------------------------
// Leads Persistence (Headless API POST /api/v1/leads/submit)
// -----------------------------------------------------------------------------

// CreateLead stores a submitted lead/contact inquiry in PostgreSQL/memory.
func (r *Repository) CreateLead(ctx context.Context, tenantID, name, email, message, source string) (gin.H, error) {
	if strings.TrimSpace(source) == "" {
		source = "headless_api"
	}
	if r != nil && r.DB != nil {
		var id string
		var createdAt time.Time
		err := r.DB.QueryRowContext(ctx, `
			INSERT INTO leads (tenant_id, name, email, message, source)
			VALUES ($1, $2, $3, $4, $5)
			RETURNING id::text, created_at
		`, tenantID, name, email, message, source).Scan(&id, &createdAt)
		if err != nil {
			return nil, err
		}
		return gin.H{
			"id":        id,
			"name":      name,
			"email":     email,
			"message":   message,
			"source":    source,
			"createdAt": createdAt.UTC().Format(time.RFC3339),
		}, nil
	}

	r.mu.Lock()
	defer r.mu.Unlock()
	id := uuid.New().String()
	item := gin.H{
		"id":        id,
		"name":      name,
		"email":     email,
		"message":   message,
		"source":    source,
		"createdAt": time.Now().UTC().Format(time.RFC3339),
	}
	r.Leads = append([]gin.H{item}, r.Leads...)
	return item, nil
}

// GetLeads retrieves recent leads for a tenant.
func (r *Repository) GetLeads(ctx context.Context, tenantID string, limit int) ([]gin.H, error) {
	if limit <= 0 || limit > 100 {
		limit = 50
	}
	if r == nil {
		return []gin.H{}, nil
	}
	if r.DB != nil {
		rows, err := r.DB.QueryContext(ctx, `
			SELECT id::text, name, email, message, source, created_at
			FROM leads
			WHERE tenant_id = $1
			ORDER BY created_at DESC
			LIMIT $2
		`, tenantID, limit)
		if err == nil {
			defer rows.Close()
			list := make([]gin.H, 0)
			for rows.Next() {
				var id, name, email, message, source string
				var createdAt time.Time
				if err := rows.Scan(&id, &name, &email, &message, &source, &createdAt); err == nil {
					list = append(list, gin.H{
						"id":        id,
						"name":      name,
						"email":     email,
						"message":   message,
						"source":    source,
						"createdAt": createdAt.UTC().Format(time.RFC3339),
					})
				}
			}
			return list, rows.Err()
		}
	}
	r.mu.RLock()
	defer r.mu.RUnlock()
	return r.Leads, nil
}

// DeleteLead removes a single captured lead for a tenant (scope: leads:delete).
func (r *Repository) DeleteLead(ctx context.Context, tenantID, leadID string) error {
	if r == nil {
		return nil
	}
	if r.DB != nil {
		_, err := r.DB.ExecContext(ctx, `
			DELETE FROM leads
			WHERE tenant_id = $1 AND id::text = $2
		`, tenantID, leadID)
		if err != nil {
			log.Printf("[DB ERROR] DeleteLead: %v", err)
			return err
		}
	}

	r.mu.Lock()
	defer r.mu.Unlock()
	for i, l := range r.Leads {
		if l["id"] == leadID {
			r.Leads = append(r.Leads[:i], r.Leads[i+1:]...)
			return nil
		}
	}
	return nil
}

func maskSecretPreview(secret string) string {
	if len(secret) <= 10 {
		return "whsec_••••••••"
	}
	return secret[:10] + "••••••••" + secret[len(secret)-4:]
}
