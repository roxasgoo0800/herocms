package handler

import (
	"net/http"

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
