package handler

import (
	"net/http"
	"strconv"

	"github.com/cloudcms/dashboard-cms-backend/internal/logs"
	"github.com/gin-gonic/gin"
)

// GetFleetTelemetry returns real-time Traefik, cgroups v2, PostgreSQL, and Redis fleet telemetry.
func (h *Handler) GetFleetTelemetry(c *gin.Context) {
	tenantID := getTenantID(c)
	scope := c.DefaultQuery("scope", "all")
	timeframe := c.DefaultQuery("timeframe", "24h")

	report, err := h.Services.GetFleetTelemetry(c.Request.Context(), tenantID, scope, timeframe)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengumpulkan telemetri fleet: " + err.Error()})
		return
	}
	c.JSON(http.StatusOK, report)
}

// GetPodAnalytics returns real-time Traefik and cgroups v2 analytics for a single container pod.
func (h *Handler) GetPodAnalytics(c *gin.Context) {
	tenantID := getTenantID(c)
	id := c.Param("id")
	timeframe := c.DefaultQuery("timeframe", "24h")

	report, err := h.Services.GetPodAnalytics(c.Request.Context(), tenantID, id, timeframe)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, report)
}

// GetCentralizedLogs proxies interactive log searches to services/08-logs (Loki + Alloy).
func (h *Handler) GetCentralizedLogs(c *gin.Context) {
	limit := 100
	if raw := c.Query("limit"); raw != "" {
		if parsed, err := strconv.Atoi(raw); err == nil {
			limit = parsed
		}
	}

	params := logs.QueryParams{
		TenantID:  c.Query("tenant_id"),
		Service:   c.Query("service"),
		Container: c.Query("container"),
		Source:    c.DefaultQuery("source", "all"),
		Level:     c.DefaultQuery("level", "all"),
		Search:    c.Query("search"),
		Timeframe: c.DefaultQuery("timeframe", "24h"),
		Limit:     limit,
	}

	res, statusCode, err := h.Services.Logs.Query(c.Request.Context(), params)
	if err != nil {
		c.JSON(statusCode, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, res)
}

// GetCentralizedLogLabels fetches discovered containers, services, and severity levels from 08-logs.
func (h *Handler) GetCentralizedLogLabels(c *gin.Context) {
	summary := h.Services.Logs.Labels(c.Request.Context())
	c.JSON(http.StatusOK, summary)
}
