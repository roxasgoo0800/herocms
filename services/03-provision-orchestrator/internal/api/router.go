package api

import (
	"fmt"
	"io"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"time"

	"github.com/cloudcms/provision-orchestrator/config"
	"github.com/cloudcms/provision-orchestrator/internal/docker"
	"github.com/cloudcms/provision-orchestrator/internal/messaging/kafka"
	"github.com/cloudcms/provision-orchestrator/internal/messaging/redis"
	"github.com/cloudcms/provision-orchestrator/internal/storage"
	"github.com/docker/docker/client"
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

// StorageProvisionRequest defines payload for storage creation
type StorageProvisionRequest struct {
	TenantID string `json:"tenant_id" binding:"required"`
	QuotaMB  int    `json:"quota_mb,omitempty"`
}

// SetupRouter initializes Gin engine with security middleware and RESTful routes
func SetupRouter(
	cfg *config.Config,
	prov *docker.Provisioner,
	sm *storage.Manager,
	rm *redis.Manager,
	kp *kafka.Producer,
) *gin.Engine {
	gin.SetMode(gin.ReleaseMode)
	router := gin.New()

	router.Use(JSONRecovery())
	router.Use(RequestLogger())
	router.Use(InternalSecretGuard(cfg.InternalSecretToken, cfg.RequireInternalAuth))

	// Liveness Probe
	router.GET("/healthz", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":   "healthy",
			"service":  "provision-orchestrator",
			"mode":     "headless-daemon",
			"time_utc": time.Now().UTC().Format(time.RFC3339),
		})
	})

	// Readiness Probe (checks storage, docker, and redis status)
	router.GET("/readyz", func(c *gin.Context) {
		dockerOk := prov.IsDockerLive(c.Request.Context())
		redisOk := rm.IsLive()

		c.JSON(http.StatusOK, gin.H{
			"status":          "ready",
			"docker_live":     dockerOk,
			"redis_live":      redisOk,
			"storage_ready":   sm != nil,
			"edge_network":    cfg.DockerEdgeNetwork,
			"storage_root":    sm.GetBaseDir(),
			"simulation_mode": !dockerOk,
		})
	})

	api := router.Group("/api/v1")
	{
		// Deploy / Provision Tenant Container Handler
		deployHandler := func(c *gin.Context) {
			var req DeployRequest
			if err := c.ShouldBindJSON(&req); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error(), "code": "ERR_INVALID_PAYLOAD"})
				return
			}

			// Pentest Security Validations: Subdomain, TenantID, and CustomDomain
			subdomainRegex := regexp.MustCompile(`^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$`)
			if !subdomainRegex.MatchString(req.Subdomain) {
				c.JSON(http.StatusBadRequest, gin.H{
					"error": "Format subdomain tidak valid. Hanya huruf kecil, angka, dan tanda hubung (-).",
					"code":  "ERR_INVALID_SUBDOMAIN",
				})
				return
			}

			tenantRegex := regexp.MustCompile(`^[a-zA-Z0-9_-]{1,64}$`)
			if !tenantRegex.MatchString(req.TenantID) {
				c.JSON(http.StatusBadRequest, gin.H{
					"error": "Format tenant_id tidak valid. Hanya alphanumeric, underscore, dan hyphen.",
					"code":  "ERR_INVALID_TENANT_ID",
				})
				return
			}

			if req.CustomDomain != "" {
				domainRegex := regexp.MustCompile(`^([a-zA-Z0-9]+(-[a-zA-Z0-9]+)*\.)+[a-zA-Z]{2,}$`)
				if !domainRegex.MatchString(req.CustomDomain) {
					c.JSON(http.StatusBadRequest, gin.H{
						"error": "Format custom_domain tidak valid.",
						"code":  "ERR_INVALID_CUSTOM_DOMAIN",
					})
					return
				}
			}

			containerID, err := prov.DeployTenantContainer(c.Request.Context(), docker.TenantDeployParams{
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

		// Support both endpoints for backwards compatibility
		api.POST("/deploy", deployHandler)
		api.POST("/containers/provision", deployHandler)

		// List Containers
		api.GET("/containers", func(c *gin.Context) {
			list, err := prov.ListTenantContainers(c.Request.Context())
			if err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			c.JSON(http.StatusOK, gin.H{
				"count":      len(list),
				"containers": list,
			})
		})

		// Inspect Container
		api.GET("/containers/:id", func(c *gin.Context) {
			id := c.Param("id")
			info, err := prov.InspectTenantContainer(c.Request.Context(), id)
			if err != nil {
				c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
				return
			}
			c.JSON(http.StatusOK, info)
		})

		// Start Container
		api.POST("/containers/:id/start", func(c *gin.Context) {
			id := c.Param("id")
			if err := prov.StartContainer(c.Request.Context(), id); err != nil {
				if client.IsErrNotFound(err) || strings.Contains(err.Error(), "No such container") {
					c.JSON(http.StatusNotFound, gin.H{"error": "Container not found", "code": "ERR_CONTAINER_NOT_FOUND"})
					return
				}
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			c.JSON(http.StatusOK, gin.H{"status": "running", "container_id": id})
		})

		// Stop Container
		api.POST("/containers/:id/stop", func(c *gin.Context) {
			id := c.Param("id")
			if err := prov.StopContainer(c.Request.Context(), id); err != nil {
				if client.IsErrNotFound(err) || strings.Contains(err.Error(), "No such container") {
					c.JSON(http.StatusNotFound, gin.H{"error": "Container not found", "code": "ERR_CONTAINER_NOT_FOUND"})
					return
				}
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			c.JSON(http.StatusOK, gin.H{"status": "stopped", "container_id": id})
		})

		// Emergency Restart Container
		api.POST("/containers/:id/restart", func(c *gin.Context) {
			id := c.Param("id")
			if err := prov.EmergencyRestart(c.Request.Context(), id); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			c.JSON(http.StatusOK, gin.H{"status": "restarted", "container_id": id})
		})

		// Toggle Maintenance Mode on Container & Storage
		api.POST("/containers/:id/maintenance", func(c *gin.Context) {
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

			if err := prov.SetContainerMaintenance(c.Request.Context(), id, req.TenantID, req.Subdomain, req.Enabled, req.Message, req.EstimatedEndTime); err != nil {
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
		})

		// Update Tenant HTML Content (Live Static Site Sync)
		api.PUT("/containers/:id/html", func(c *gin.Context) {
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
			if err := prov.SetTenantSiteHTML(tenantID, req.HTML); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error(), "code": "ERR_UPDATE_HTML_FAILED"})
				return
			}
			c.JSON(http.StatusOK, gin.H{"status": "updated", "tenant_id": tenantID})
		})

		// Apply/Re-seed Website Template to Container Storage
		api.POST("/containers/:id/template", func(c *gin.Context) {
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

			if sm != nil {
				if err := sm.SeedTenantWebsite(tenantID, storage.TemplateSeedParams{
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
			if rm != nil {
				_ = rm.PushLog(c.Request.Context(), tenantID, id, fmt.Sprintf("[%s] 🎨 [TEMPLATE] Blueprint '%s' (%s) diterapkan ke kontainer", nowStr, req.TemplateName, req.Category))
				_ = rm.PushLog(c.Request.Context(), tenantID, id, fmt.Sprintf("[%s] 🌐 [TRAEFIK] Rute ingress %s disinkronkan", nowStr, req.Subdomain))
				_ = rm.PushLog(c.Request.Context(), tenantID, id, fmt.Sprintf("[%s] 🚀 [RUNNING] Kontainer live dengan template baru", nowStr))
			}

			if kp != nil {
				_ = kp.Publish(c.Request.Context(), "herocms.orchestrator.lifecycle", kafka.LifecycleEvent{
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
		})

		// Rollback Website Template to Previous Backup Snapshot
		api.POST("/containers/:id/rollback", func(c *gin.Context) {
			id := c.Param("id")
			var req struct {
				TenantID string `json:"tenant_id"`
			}
			_ = c.ShouldBindJSON(&req)
			tenantID := req.TenantID
			if tenantID == "" {
				tenantID = id
			}
			if sm == nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "storage manager unavailable"})
				return
			}
			if err := sm.RestoreBackupWebsite(tenantID); err != nil {
				c.JSON(http.StatusNotFound, gin.H{"error": err.Error(), "code": "ERR_ROLLBACK_UNAVAILABLE"})
				return
			}
			if rm != nil {
				nowStr := time.Now().Format("15:04:05")
				_ = rm.PushLog(c.Request.Context(), tenantID, id, fmt.Sprintf("[%s] ↩️ [ROLLBACK] Snapshot website sebelumnya berhasil dipulihkan", nowStr))
			}
			c.JSON(http.StatusOK, gin.H{
				"status":       "rolled_back",
				"container_id": id,
				"tenant_id":    tenantID,
			})
		})

		// Destroy Container
		api.DELETE("/containers/:id", func(c *gin.Context) {
			id := c.Param("id")
			purgeStorage := c.Query("purge_storage") == "true"

			if err := prov.DestroyContainer(c.Request.Context(), id, purgeStorage); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			c.JSON(http.StatusOK, gin.H{
				"status":         "destroyed",
				"container_id":   id,
				"storage_purged": purgeStorage,
			})
		})

		// Container Resource Stats
		api.GET("/containers/:id/stats", func(c *gin.Context) {
			id := c.Param("id")
			stats, err := prov.GetContainerStats(c.Request.Context(), id)
			if err != nil {
				if strings.Contains(err.Error(), "No such container") || strings.Contains(err.Error(), "not found") {
					c.JSON(http.StatusNotFound, gin.H{"error": "container not found in docker engine", "status": "stopped"})
					return
				}
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			c.JSON(http.StatusOK, stats)
		})

		// Container Logs
		api.GET("/containers/:id/logs", func(c *gin.Context) {
			id := c.Param("id")
			tail := c.DefaultQuery("tail", "100")

			logsReader, err := prov.GetContainerLogs(c.Request.Context(), id, tail)
			if err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			defer logsReader.Close()

			c.Header("Content-Type", "text/plain; charset=utf-8")
			_, _ = io.Copy(c.Writer, logsReader)
		})

		// Storage Management Endpoints
		api.POST("/storage/provision", func(c *gin.Context) {
			var req StorageProvisionRequest
			if err := c.ShouldBindJSON(&req); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}

			info, err := sm.ProvisionTenantStorage(req.TenantID)
			if err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			c.JSON(http.StatusOK, info)
		})

		api.GET("/storage/:tenant_id", func(c *gin.Context) {
			tenantID := c.Param("tenant_id")
			info, err := sm.InspectTenantStorage(tenantID)
			if err != nil {
				c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
				return
			}
			c.JSON(http.StatusOK, info)
		})

		api.DELETE("/storage/:tenant_id", func(c *gin.Context) {
			tenantID := c.Param("tenant_id")
			if err := sm.PurgeTenantStorage(tenantID); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			c.JSON(http.StatusOK, gin.H{"status": "purged", "tenant_id": tenantID})
		})

		// Event Bus Audit Trail
		api.GET("/events", func(c *gin.Context) {
			limitStr := c.DefaultQuery("limit", "20")
			limit, _ := strconv.Atoi(limitStr)
			events := kp.GetRecentEvents(limit)
			c.JSON(http.StatusOK, gin.H{
				"count":  len(events),
				"events": events,
			})
		})

		// Cached State from Redis
		api.GET("/state/:tenant_id", func(c *gin.Context) {
			tenantID := c.Param("tenant_id")
			state, err := rm.GetContainerState(c.Request.Context(), tenantID)
			if err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			if state == nil {
				c.JSON(http.StatusNotFound, gin.H{"error": "state not found in redis cache"})
				return
			}
			c.JSON(http.StatusOK, state)
		})
	}

	return router
}
