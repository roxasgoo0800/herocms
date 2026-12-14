package api

import (
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/cloudcms/provision-orchestrator/internal/docker"
	"github.com/cloudcms/provision-orchestrator/internal/messaging/kafka"
	"github.com/cloudcms/provision-orchestrator/internal/storage"
	"github.com/gin-gonic/gin"
)

// DeployRequest defines payload for deploying a tenant container
type DeployRequest struct {
	TenantID     string            `json:"tenant_id" binding:"required"`
	SiteID       string            `json:"site_id" binding:"required"`
	Subdomain    string            `json:"subdomain" binding:"required"`
	CustomDomain string            `json:"custom_domain,omitempty"`
	VersionHash  string            `json:"version_hash" binding:"required"`
	SiteName     string            `json:"site_name,omitempty"`
	TemplateName string            `json:"template_name,omitempty"`
	Category     string            `json:"category,omitempty"`
	RoleHeadline string            `json:"role_headline,omitempty"`
	BioIntro     string            `json:"bio_intro,omitempty"`
	AccentColor  string            `json:"accent_color,omitempty"`
	CustomHTML   string            `json:"custom_html,omitempty"`
	Pages        map[string]string `json:"pages,omitempty"`
	Files        map[string]string `json:"files,omitempty"`
}

// Deploy provisions or updates a tenant container
func (h *Handler) Deploy(c *gin.Context) {
	var req DeployRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error(), "code": "ERR_INVALID_PAYLOAD"})
		return
	}

	if !subdomainRegex.MatchString(req.Subdomain) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Format subdomain tidak valid. Hanya huruf kecil, angka, dan tanda hubung (-).",
			"code":  "ERR_INVALID_SUBDOMAIN",
		})
		return
	}

	if !tenantRegex.MatchString(req.TenantID) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Format tenant_id tidak valid. Hanya alphanumeric, underscore, dan hyphen.",
			"code":  "ERR_INVALID_TENANT_ID",
		})
		return
	}

	if req.CustomDomain != "" && !domainRegex.MatchString(req.CustomDomain) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Format custom_domain tidak valid.",
			"code":  "ERR_INVALID_CUSTOM_DOMAIN",
		})
		return
	}

	containerID, err := h.prov.DeployTenantContainer(c.Request.Context(), docker.TenantDeployParams{
		TenantID:     req.TenantID,
		SiteID:       req.SiteID,
		Subdomain:    req.Subdomain,
		CustomDomain: req.CustomDomain,
		VersionHash:  req.VersionHash,
		SiteName:     req.SiteName,
		TemplateName: req.TemplateName,
		Category:     req.Category,
		RoleHeadline: req.RoleHeadline,
		BioIntro:     req.BioIntro,
		AccentColor:  req.AccentColor,
		CustomHTML:   req.CustomHTML,
		Pages:        req.Pages,
		Files:        req.Files,
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
			"code":  "ERR_DEPLOY_FAILED",
		})
		return
	}

	cleanSub := strings.TrimSuffix(req.Subdomain, ".stackbyte.id")
	cleanSub = strings.TrimSuffix(cleanSub, ".herocms.stackbyte.id")
	cleanSub = strings.TrimSuffix(cleanSub, ".cloudcms.app")

	c.JSON(http.StatusOK, gin.H{
		"status":        "deployed",
		"container_id":  containerID,
		"subdomain":     cleanSub + ".stackbyte.id",
		"custom_domain": req.CustomDomain,
		"deployed_at":   time.Now().UTC().Format(time.RFC3339),
	})
}

// ListContainers lists all managed tenant containers
func (h *Handler) ListContainers(c *gin.Context) {
	list, err := h.prov.ListTenantContainers(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"count":      len(list),
		"containers": list,
	})
}

// InspectContainer returns detailed inspection info for a container
func (h *Handler) InspectContainer(c *gin.Context) {
	id := c.Param("id")
	info, err := h.prov.InspectTenantContainer(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, info)
}

// StartContainer starts a stopped tenant container
func (h *Handler) StartContainer(c *gin.Context) {
	id := c.Param("id")
	if err := h.prov.StartContainer(c.Request.Context(), id); err != nil {
		if isContainerNotFound(err) {
			c.JSON(http.StatusNotFound, gin.H{"error": "Container not found", "code": "ERR_CONTAINER_NOT_FOUND"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "running", "container_id": id})
}

// StopContainer stops a running tenant container
func (h *Handler) StopContainer(c *gin.Context) {
	id := c.Param("id")
	if err := h.prov.StopContainer(c.Request.Context(), id); err != nil {
		if isContainerNotFound(err) {
			c.JSON(http.StatusNotFound, gin.H{"error": "Container not found", "code": "ERR_CONTAINER_NOT_FOUND"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "stopped", "container_id": id})
}

// RestartContainer triggers an emergency restart on a tenant container
func (h *Handler) RestartContainer(c *gin.Context) {
	id := c.Param("id")
	if err := h.prov.EmergencyRestart(c.Request.Context(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "restarted", "container_id": id})
}

// SetMaintenance toggles maintenance mode on container & storage
func (h *Handler) SetMaintenance(c *gin.Context) {
	id := c.Param("id")
	var req struct {
		Enabled          bool   `json:"enabled"`
		Message          string `json:"message"`
		EstimatedEndTime string `json:"estimated_end_time"`
		TenantID         string `json:"tenant_id"`
		Subdomain        string `json:"subdomain"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		req.Enabled = true
	}

	if err := h.prov.SetContainerMaintenance(c.Request.Context(), id, req.TenantID, req.Subdomain, req.Enabled, req.Message, req.EstimatedEndTime); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	status := "running"
	if req.Enabled {
		status = "maintenance"
	}
	c.JSON(http.StatusOK, gin.H{
		"status":             status,
		"container_id":       id,
		"enabled":            req.Enabled,
		"message":            req.Message,
		"estimated_end_time": req.EstimatedEndTime,
	})
}

// UpdateHTML updates tenant HTML content for live static site sync
func (h *Handler) UpdateHTML(c *gin.Context) {
	id := c.Param("id")
	var req struct {
		TenantID string `json:"tenant_id"`
		HTML     string `json:"html" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error(), "code": "ERR_INVALID_PAYLOAD"})
		return
	}
	tenantID := req.TenantID
	if tenantID == "" {
		tenantID = id
	}
	if err := h.prov.SetTenantSiteHTML(tenantID, req.HTML); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error(), "code": "ERR_UPDATE_HTML_FAILED"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "updated", "tenant_id": tenantID})
}

// ApplyTemplate applies or re-seeds a website template to container storage
func (h *Handler) ApplyTemplate(c *gin.Context) {
	id := c.Param("id")
	var req struct {
		TenantID     string            `json:"tenant_id"`
		Subdomain    string            `json:"subdomain"`
		SiteName     string            `json:"site_name"`
		TemplateName string            `json:"template_name"`
		Category     string            `json:"category"`
		RoleHeadline string            `json:"role_headline"`
		BioIntro     string            `json:"bio_intro"`
		AccentColor  string            `json:"accent_color"`
		CustomHTML   string            `json:"custom_html,omitempty"`
		Pages        map[string]string `json:"pages,omitempty"`
		Files        map[string]string `json:"files,omitempty"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error(), "code": "ERR_INVALID_PAYLOAD"})
		return
	}
	tenantID := req.TenantID
	if tenantID == "" {
		tenantID = id
	}

	if h.sm != nil {
		if err := h.sm.SeedTenantWebsite(tenantID, storage.TemplateSeedParams{
			SiteName:     req.SiteName,
			Subdomain:    req.Subdomain,
			TemplateName: req.TemplateName,
			Category:     req.Category,
			RoleHeadline: req.RoleHeadline,
			BioIntro:     req.BioIntro,
			AccentColor:  req.AccentColor,
			CustomHTML:   req.CustomHTML,
			Pages:        req.Pages,
			Files:        req.Files,
		}); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error(), "code": "ERR_APPLY_TEMPLATE_FAILED"})
			return
		}
	}

	nowStr := time.Now().Format("15:04:05")
	if h.rm != nil {
		_ = h.rm.PushLog(c.Request.Context(), tenantID, id, fmt.Sprintf("[%s] 🎨 [TEMPLATE] Blueprint '%s' (%s) diterapkan ke kontainer", nowStr, req.TemplateName, req.Category))
		_ = h.rm.PushLog(c.Request.Context(), tenantID, id, fmt.Sprintf("[%s] 🌐 [TRAEFIK] Rute ingress %s disinkronkan", nowStr, req.Subdomain))
		_ = h.rm.PushLog(c.Request.Context(), tenantID, id, fmt.Sprintf("[%s] 🚀 [RUNNING] Kontainer live dengan template baru", nowStr))
	}

	if h.kp != nil {
		_ = h.kp.Publish(c.Request.Context(), "herocms.orchestrator.lifecycle", kafka.LifecycleEvent{
			Type:      kafka.EventProvisionStarted,
			TenantID:  tenantID,
			SiteID:    id,
			Status:    "running",
			Message:   fmt.Sprintf("Template '%s' diterapkan ke kontainer %s", req.TemplateName, req.Subdomain),
			Timestamp: time.Now().UTC().Format(time.RFC3339),
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"status":        "template_applied",
		"container_id":  id,
		"tenant_id":     tenantID,
		"template_name": req.TemplateName,
		"category":      req.Category,
	})
}

// RollbackTemplate restores the website template to the previous backup snapshot
func (h *Handler) RollbackTemplate(c *gin.Context) {
	id := c.Param("id")
	var req struct {
		TenantID string `json:"tenant_id"`
	}
	_ = c.ShouldBindJSON(&req)
	tenantID := req.TenantID
	if tenantID == "" {
		tenantID = id
	}
	if h.sm == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "storage manager unavailable"})
		return
	}
	if err := h.sm.RestoreBackupWebsite(tenantID); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error(), "code": "ERR_ROLLBACK_UNAVAILABLE"})
		return
	}
	if h.rm != nil {
		nowStr := time.Now().Format("15:04:05")
		_ = h.rm.PushLog(c.Request.Context(), tenantID, id, fmt.Sprintf("[%s] ↩️ [ROLLBACK] Snapshot website sebelumnya berhasil dipulihkan", nowStr))
	}
	c.JSON(http.StatusOK, gin.H{
		"status":       "rolled_back",
		"container_id": id,
		"tenant_id":    tenantID,
	})
}

// DestroyContainer removes a container and optionally purges its storage
func (h *Handler) DestroyContainer(c *gin.Context) {
	id := c.Param("id")
	purgeStorage := c.Query("purge_storage") == "true"

	if err := h.prov.DestroyContainer(c.Request.Context(), id, purgeStorage); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"status":         "destroyed",
		"container_id":   id,
		"storage_purged": purgeStorage,
	})
}

// GetContainerStats returns CPU/memory/network stats for a container
func (h *Handler) GetContainerStats(c *gin.Context) {
	id := c.Param("id")
	stats, err := h.prov.GetContainerStats(c.Request.Context(), id)
	if err != nil {
		if strings.Contains(err.Error(), "No such container") || strings.Contains(err.Error(), "not found") {
			c.JSON(http.StatusNotFound, gin.H{"error": "container not found in docker engine", "status": "stopped"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, stats)
}

// GetContainerLogs streams container logs as plain text
func (h *Handler) GetContainerLogs(c *gin.Context) {
	id := c.Param("id")
	tail := c.DefaultQuery("tail", "100")

	logsReader, err := h.prov.GetContainerLogs(c.Request.Context(), id, tail)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer logsReader.Close()

	c.Header("Content-Type", "text/plain; charset=utf-8")
	_, _ = io.Copy(c.Writer, logsReader)
}
