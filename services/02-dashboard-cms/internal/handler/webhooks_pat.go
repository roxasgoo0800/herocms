package handler

import (
	"errors"
	"fmt"
	"net/http"
	"strings"

	"github.com/cloudcms/dashboard-cms-backend/internal/webhook"
	"github.com/gin-gonic/gin"
)

// -----------------------------------------------------------------------------
// Studio Dashboard Endpoints: Personal Access Tokens (PAT) & Webhook Deliveries
// -----------------------------------------------------------------------------

// ListAPIKeys returns all scoped PAT metadata for the authenticated tenant.
func (h *Handler) ListAPIKeys(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"api_keys": h.Services.GetAPIKeys(c.Request.Context(), getTenantID(c)),
	})
}

type CreateAPIKeyPayload struct {
	Name          string   `json:"name" binding:"required"`
	Scopes        []string `json:"scopes" binding:"required"`
	ExpiresOption string   `json:"expiresOption"`
}

// CreateAPIKey generates and stores a new SHA-256 hashed Personal Access Token.
func (h *Handler) CreateAPIKey(c *gin.Context) {
	var req CreateAPIKeyPayload
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Nama token dan minimal 1 scope wajib diisi"})
		return
	}

	tokenMeta, rawToken, err := h.Services.CreateAPIKey(c.Request.Context(), getTenantID(c), req.Name, req.Scopes, req.ExpiresOption)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"token":    tokenMeta,
		"rawToken": rawToken,
	})
}

// RevokeAPIKey marks an active PAT as revoked so future Bearer requests fail immediately.
func (h *Handler) RevokeAPIKey(c *gin.Context) {
	id := c.Param("id")
	if err := h.Services.RevokeAPIKey(c.Request.Context(), getTenantID(c), id); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"id": id, "status": "revoked"})
}

// DeleteAPIKey removes a PAT record permanently.
func (h *Handler) DeleteAPIKey(c *gin.Context) {
	id := c.Param("id")
	if err := h.Services.DeleteAPIKey(c.Request.Context(), getTenantID(c), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menghapus token PAT: " + err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "deleted", "id": id})
}

// ListWebhookDeliveries returns recent HTTP webhook delivery attempts & payload telemetry.
func (h *Handler) ListWebhookDeliveries(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"deliveries": h.Services.GetWebhookDeliveries(c.Request.Context(), getTenantID(c)),
	})
}

// TestWebhook performs a real signed HTTP POST test ping to the target webhook URL.
func (h *Handler) TestWebhook(c *gin.Context) {
	id := c.Param("id")
	delivery, err := h.Services.TestWebhook(c.Request.Context(), getTenantID(c), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"delivery": delivery})
}

// RedeliverWebhook retries an earlier webhook delivery payload with a fresh signature.
func (h *Handler) RedeliverWebhook(c *gin.Context) {
	id := c.Param("id")
	delivery, err := h.Services.RedeliverWebhook(c.Request.Context(), getTenantID(c), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"delivery": delivery})
}

// -----------------------------------------------------------------------------
// Headless Public API v1 (/api/v1/*) Protected by Scoped Personal Access Tokens
// -----------------------------------------------------------------------------

// HeadlessListArticles serves published/tenant articles for external Jamstack consumers (scope: content:read).
func (h *Handler) HeadlessListArticles(c *gin.Context) {
	tenantID := getTenantID(c)
	allArticles := h.Services.GetArticles(c.Request.Context(), tenantID)

	statusFilter := strings.ToLower(strings.TrimSpace(c.Query("status")))
	filtered := make([]gin.H, 0, len(allArticles))
	for _, art := range allArticles {
		if statusFilter != "" && !strings.EqualFold(fmt.Sprintf("%v", art["status"]), statusFilter) {
			continue
		}
		filtered = append(filtered, art)
	}

	c.JSON(http.StatusOK, gin.H{
		"status": "success",
		"tenant": tenantID,
		"total":  len(filtered),
		"data":   filtered,
	})
}

// HeadlessGetArticleBySlug retrieves a single article by slug (scope: content:read).
func (h *Handler) HeadlessGetArticleBySlug(c *gin.Context) {
	tenantID := getTenantID(c)
	slug := strings.TrimSpace(c.Param("slug"))
	allArticles := h.Services.GetArticles(c.Request.Context(), tenantID)
	for _, art := range allArticles {
		if strings.EqualFold(fmt.Sprintf("%v", art["slug"]), slug) {
			c.JSON(http.StatusOK, gin.H{
				"status": "success",
				"data":   art,
			})
			return
		}
	}
	c.JSON(http.StatusNotFound, gin.H{
		"error":   "Not Found",
		"message": "Artikel dengan slug tersebut tidak ditemukan.",
	})
}

type SubmitLeadPayload struct {
	Name    string `json:"name" binding:"required"`
	Email   string `json:"email" binding:"required"`
	Message string `json:"message"`
}

// HeadlessSubmitLead stores a contact/lead form submission into PostgreSQL and triggers lead.received webhooks (scope: leads:write).
func (h *Handler) HeadlessSubmitLead(c *gin.Context) {
	var req SubmitLeadPayload
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Field name dan email wajib diisi"})
		return
	}

	lead, err := h.Services.SubmitHeadlessLead(c.Request.Context(), getTenantID(c), strings.TrimSpace(req.Name), strings.TrimSpace(req.Email), strings.TrimSpace(req.Message))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menyimpan prospek: " + err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{
		"status":  "success",
		"message": "Formulir prospek berhasil disimpan ke PostgreSQL.",
		"lead":    lead,
	})
}

// HeadlessListLeads lists captured tenant leads (scope: leads:read).
func (h *Handler) HeadlessListLeads(c *gin.Context) {
	leads, err := h.Services.Repo.GetLeads(c.Request.Context(), getTenantID(c), 50)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil data prospek"})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"status": "success",
		"total":  len(leads),
		"data":   leads,
	})
}

// PublishArticle flips an article to published via the scoped API (scope: content:publish).
func (h *Handler) PublishArticle(c *gin.Context) {
	tenantID := getTenantID(c)
	id := strings.TrimSpace(c.Param("id"))
	if id == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID artikel wajib diisi"})
		return
	}
	if err := h.Services.PublishArticle(c.Request.Context(), tenantID, id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mempublikasikan artikel: " + err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"status":  "success",
		"message": "Artikel berhasil dipublikasikan.",
		"id":      id,
	})
}

// HeadlessDeleteLead removes a captured lead (scope: leads:delete).
func (h *Handler) HeadlessDeleteLead(c *gin.Context) {
	tenantID := getTenantID(c)
	id := strings.TrimSpace(c.Param("id"))
	if id == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID prospek wajib diisi"})
		return
	}
	if err := h.Services.Repo.DeleteLead(c.Request.Context(), tenantID, id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menghapus prospek: " + err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"status":  "success",
		"message": "Prospek berhasil dihapus.",
		"id":      id,
	})
}

// HeadlessListAssets serves tenant S3 media metadata (scope: media:read).
func (h *Handler) HeadlessListAssets(c *gin.Context) {
	assets := h.Services.GetAssets(c.Request.Context(), getTenantID(c))
	c.JSON(http.StatusOK, gin.H{
		"status": "success",
		"data":   assets,
	})
}

// HeadlessTelemetryOverview returns real Traefik/fleet telemetry summary (scope: telemetry:read).
func (h *Handler) HeadlessTelemetryOverview(c *gin.Context) {
	tenantID := getTenantID(c)
	report, err := h.Services.GetFleetTelemetry(c.Request.Context(), tenantID, "all", "24h")
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal memuat telemetri: " + err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"status":    "success",
		"tenant_id": tenantID,
		"telemetry": report.SLA,
		"source":    report.DataSource,
	})
}

func isWebhookSSRFError(err error) bool {
	return errors.Is(err, webhook.ErrSSRFBlocked)
}
