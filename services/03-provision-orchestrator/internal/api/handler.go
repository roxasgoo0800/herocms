package api

import (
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

// Pre-compiled validation patterns to prevent Traefik Rule & path injection
var (
	subdomainRegex = regexp.MustCompile(`^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$`)
	tenantRegex    = regexp.MustCompile(`^[a-zA-Z0-9_-]{1,64}$`)
	domainRegex    = regexp.MustCompile(`^([a-zA-Z0-9]+(-[a-zA-Z0-9]+)*\.)+[a-zA-Z]{2,}$`)
)

// Handler groups HTTP dependencies for the internal orchestrator API
type Handler struct {
	cfg  *config.Config
	prov *docker.Provisioner
	sm   *storage.Manager
	rm   *redis.Manager
	kp   *kafka.Producer
}

// NewHandler constructs an API Handler with all required orchestrator dependencies
func NewHandler(
	cfg *config.Config,
	prov *docker.Provisioner,
	sm *storage.Manager,
	rm *redis.Manager,
	kp *kafka.Producer,
) *Handler {
	return &Handler{
		cfg:  cfg,
		prov: prov,
		sm:   sm,
		rm:   rm,
		kp:   kp,
	}
}

func isContainerNotFound(err error) bool {
	return client.IsErrNotFound(err) || strings.Contains(err.Error(), "No such container")
}

// Healthz handles the liveness probe
func (h *Handler) Healthz(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"status":   "healthy",
		"service":  "provision-orchestrator",
		"mode":     "headless-daemon",
		"time_utc": time.Now().UTC().Format(time.RFC3339),
	})
}

// Readyz handles the readiness probe (checks storage, docker, and redis status)
func (h *Handler) Readyz(c *gin.Context) {
	dockerOk := h.prov.IsDockerLive(c.Request.Context())
	redisOk := h.rm.IsLive()

	c.JSON(http.StatusOK, gin.H{
		"status":          "ready",
		"docker_live":     dockerOk,
		"redis_live":      redisOk,
		"storage_ready":   h.sm != nil,
		"edge_network":    h.cfg.DockerEdgeNetwork,
		"storage_root":    h.sm.GetBaseDir(),
		"simulation_mode": !dockerOk,
	})
}

// Events returns recent Kafka lifecycle audit events
func (h *Handler) Events(c *gin.Context) {
	limitStr := c.DefaultQuery("limit", "20")
	limit, _ := strconv.Atoi(limitStr)
	events := h.kp.GetRecentEvents(limit)
	c.JSON(http.StatusOK, gin.H{
		"count":  len(events),
		"events": events,
	})
}

// GetState returns cached container state from Redis for a tenant
func (h *Handler) GetState(c *gin.Context) {
	tenantID := c.Param("tenant_id")
	state, err := h.rm.GetContainerState(c.Request.Context(), tenantID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if state == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "state not found in redis cache"})
		return
	}
	c.JSON(http.StatusOK, state)
}
