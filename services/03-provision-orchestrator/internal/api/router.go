package api

import (
	"github.com/cloudcms/provision-orchestrator/config"
	"github.com/cloudcms/provision-orchestrator/internal/docker"
	"github.com/cloudcms/provision-orchestrator/internal/messaging/kafka"
	"github.com/cloudcms/provision-orchestrator/internal/messaging/redis"
	"github.com/cloudcms/provision-orchestrator/internal/storage"
	"github.com/gin-gonic/gin"
)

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

	h := NewHandler(cfg, prov, sm, rm, kp)

	// Liveness & Readiness Probes
	router.GET("/healthz", h.Healthz)
	router.GET("/readyz", h.Readyz)

	api := router.Group("/api/v1")
	{
		// Deploy / Provision Tenant Container (both endpoints kept for backwards compatibility)
		api.POST("/deploy", h.Deploy)
		api.POST("/containers/provision", h.Deploy)

		// Container Lifecycle & Telemetry
		api.GET("/containers", h.ListContainers)
		api.GET("/containers/:id", h.InspectContainer)
		api.POST("/containers/:id/start", h.StartContainer)
		api.POST("/containers/:id/stop", h.StopContainer)
		api.POST("/containers/:id/restart", h.RestartContainer)
		api.POST("/containers/:id/maintenance", h.SetMaintenance)
		api.PUT("/containers/:id/html", h.UpdateHTML)
		api.POST("/containers/:id/template", h.ApplyTemplate)
		api.POST("/containers/:id/rollback", h.RollbackTemplate)
		api.DELETE("/containers/:id", h.DestroyContainer)
		api.GET("/containers/:id/stats", h.GetContainerStats)
		api.GET("/containers/:id/logs", h.GetContainerLogs)

		// Storage Management Endpoints
		api.POST("/storage/provision", h.ProvisionStorage)
		api.GET("/storage/:tenant_id", h.InspectStorage)
		api.DELETE("/storage/:tenant_id", h.PurgeStorage)

		// Event Bus Audit Trail & Cached State
		api.GET("/events", h.Events)
		api.GET("/state/:tenant_id", h.GetState)
	}

	return router
}
