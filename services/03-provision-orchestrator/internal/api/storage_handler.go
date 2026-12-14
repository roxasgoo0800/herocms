package api

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

// StorageProvisionRequest defines payload for storage creation
type StorageProvisionRequest struct {
	TenantID string `json:"tenant_id" binding:"required"`
	QuotaMB  int    `json:"quota_mb,omitempty"`
}

// ProvisionStorage initializes persistent storage directories for a tenant
func (h *Handler) ProvisionStorage(c *gin.Context) {
	var req StorageProvisionRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	info, err := h.sm.ProvisionTenantStorage(req.TenantID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, info)
}

// InspectStorage returns storage usage and metadata for a tenant
func (h *Handler) InspectStorage(c *gin.Context) {
	tenantID := c.Param("tenant_id")
	info, err := h.sm.InspectTenantStorage(tenantID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, info)
}

// PurgeStorage deletes all storage directories for a tenant
func (h *Handler) PurgeStorage(c *gin.Context) {
	tenantID := c.Param("tenant_id")
	if err := h.sm.PurgeTenantStorage(tenantID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "purged", "tenant_id": tenantID})
}
