package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"strings"
	"syscall"
	"time"

	"github.com/cloudcms/dashboard-cms-backend/internal/config"
	"github.com/cloudcms/dashboard-cms-backend/internal/handler"
	"github.com/cloudcms/dashboard-cms-backend/internal/middleware"
	"github.com/cloudcms/dashboard-cms-backend/internal/redis"
	"github.com/cloudcms/dashboard-cms-backend/internal/repository"
	"github.com/cloudcms/dashboard-cms-backend/internal/service"
	"github.com/cloudcms/dashboard-cms-backend/internal/storage"
	"github.com/gin-gonic/gin"
)

func main() {
	// 1. Load System Configuration & Secrets
	cfg := config.LoadConfig()

	// 2. Initialize Redis 7 Client (Cache, Rate-Limit, Top-Views ZSET)
	rdb := redis.NewClient(cfg)

	// 3. Initialize PostgreSQL 16 Repository (Row-Level Security)
	repo := repository.NewRepository(cfg)

	// 4. Initialize MinIO S3 Object Storage Client
	s3Client := storage.NewS3Client(cfg)

	// 5. Initialize Core Business Logic Services
	services := service.NewServices(cfg, repo, rdb, s3Client)

	// 6. Initialize HTTP Handlers
	h := handler.NewHandler(services)

	// 7. Setup Router
	router := SetupRouter(cfg, repo, rdb, s3Client, h)

	// 8. Launch Server with Graceful Shutdown
	srv := &http.Server{
		Addr:    ":" + cfg.Port,
		Handler: router,
	}

	go func() {
		log.Printf("[AETHER CORE STACK STUDIO] Golang Backend & Vue Host listening on http://127.0.0.1:%s", cfg.Port)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Server error: %v\n", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	log.Println("Shutting down Stack Studio (Aether Core) server gracefully...")

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		log.Fatalf("Server forced to shutdown: %v", err)
	}
	log.Println("Server exiting cleanly")
}

// SetupRouter builds and configures the Gin router with all middleware and routes
func SetupRouter(cfg *config.Config, repo *repository.Repository, rdb *redis.Client, s3Client *storage.S3Client, h *handler.Handler) *gin.Engine {
	gin.SetMode(gin.ReleaseMode)
	router := gin.New()
	router.Use(gin.Recovery())

	// Enterprise Security Headers, Strict CORS, & CSRF Protection
	router.Use(middleware.SecurityHeaders())
	router.Use(middleware.CORS(cfg))
	router.Use(middleware.CSRFProtection(cfg))

	// Health Check
	router.GET("/healthz", func(c *gin.Context) {
		dbConnected := false
		if repo != nil && repo.DB != nil {
			dbConnected = true
		}
		redisConnected := false
		if rdb != nil && rdb.Rdb != nil {
			redisConnected = true
		}
		s3Available := false
		if s3Client != nil && s3Client.Available {
			s3Available = true
		}

		c.JSON(http.StatusOK, gin.H{
			"service":  "Stack Studio Backend & Static Host (Aether Core)",
			"status":   "healthy",
			"database": dbConnected,
			"redis":    redisConnected,
			"s3":       s3Available,
			"time":     time.Now().UTC().Format(time.RFC3339),
		})
	})

	// API Routing Layer
	api := router.Group("/api")
	api.Use(middleware.NoCache())
	{
		api.GET("/healthz", func(c *gin.Context) {
			c.JSON(http.StatusOK, gin.H{"status": "ok", "service": "api"})
		})

		// Public Auth Endpoints (Protected with 15 req/min brute-force limiter)
		auth := api.Group("/auth")
		auth.Use(middleware.RateLimiter(rdb, 15, time.Minute))
		{
			auth.POST("/login", h.Login)
			auth.POST("/register", h.Register)
		}

		// Public Template Registry Discovery (Read-only)
		api.GET("/templates", h.ListTemplates)
		api.GET("/templates/:id", h.GetTemplate)

		// Authenticated Routes (Protected with Session/JWT & resilient 600 req/min limiter)
		protected := api.Group("")
		protected.Use(middleware.RateLimiter(rdb, 600, time.Minute))
		protected.Use(middleware.SessionOrJWTAuth(cfg, rdb))
		{
			// Session & State Persistence (Redis)
			protected.GET("/auth/me", h.Me)
			protected.POST("/auth/logout", h.Logout)
			protected.GET("/user/state", h.GetUserState)
			protected.PUT("/user/state", h.SaveUserState)

			// Containers & Multi-Site Hub
			protected.GET("/containers", h.ListContainers)
			protected.POST("/containers", h.CreateContainer)
			protected.GET("/containers/:id/stats", h.GetContainerStats)
			protected.GET("/containers/:id/logs", h.GetContainerLogs)
			protected.PUT("/containers/:id/design", h.SaveSiteDesign)
			protected.GET("/containers/:id/draft", h.GetEditorDraft)
			protected.PUT("/containers/:id/draft", h.SaveEditorDraft)
			protected.POST("/containers/:id/start", h.StartContainer)
			protected.POST("/containers/:id/stop", h.StopContainer)
			protected.POST("/containers/:id/restart", h.RestartContainer)
			protected.PUT("/containers/:id/maintenance", h.ToggleMaintenance)
			protected.POST("/containers/:id/apply-template", h.ApplyContainerTemplate)
			protected.POST("/containers/:id/rollback", h.RollbackContainerTemplate)
			protected.DELETE("/containers/:id", h.DeleteContainer)

			// Publishing Engine (Articles & Content)
			protected.GET("/articles", h.ListArticles)
			protected.POST("/articles", h.CreateArticle)
			protected.PUT("/articles/:id", h.UpdateArticle)
			protected.DELETE("/articles/:id", h.DeleteArticle)

			// Web Pages Engine (CMS Pages)
			protected.GET("/pages", h.ListPages)
			protected.POST("/pages", h.CreatePage)
			protected.PUT("/pages/:id", h.UpdatePage)
			protected.DELETE("/pages/:id", h.DeletePage)

			// Asset Storage (MinIO S3)
			protected.GET("/assets", h.ListAssets)
			protected.POST("/assets/upload", h.UploadAsset)
			protected.DELETE("/assets/:id", h.DeleteAsset)

			// Custom Domain & DNS Ingress
			protected.GET("/domains", h.ListDomains)
			protected.POST("/domains", h.CreateDomain)
			protected.DELETE("/domains/:id", h.DeleteDomain)

			// Support Tickets & Threads
			protected.GET("/tickets", h.ListTickets)
			protected.POST("/tickets", h.CreateTicket)
			protected.GET("/tickets/:id/messages", h.GetTicketMessages)
			protected.POST("/tickets/:id/messages", h.AddTicketMessage)
			protected.PUT("/tickets/:id/resolve", h.ResolveTicket)

			// Billing & Invoices
			protected.GET("/invoices", h.ListInvoices)
			protected.GET("/billing/quota", h.GetBillingQuota)
			protected.POST("/billing/checkout", h.CheckoutPlan)

			// Webhooks, Delivery Telemetry & Scoped Personal Access Tokens (PAT)
			protected.GET("/webhooks", h.ListWebhooks)
			protected.POST("/webhooks", h.CreateWebhook)
			protected.PATCH("/webhooks/:id", h.ToggleWebhook)
			protected.DELETE("/webhooks/:id", h.DeleteWebhook)
			protected.POST("/webhooks/:id/test", h.TestWebhook)
			protected.GET("/webhooks/deliveries", h.ListWebhookDeliveries)
			protected.POST("/webhooks/deliveries/:id/redeliver", h.RedeliverWebhook)
			protected.GET("/api-keys", h.ListAPIKeys)
			protected.POST("/api-keys", h.CreateAPIKey)
			protected.PATCH("/api-keys/:id/revoke", h.RevokeAPIKey)
			protected.DELETE("/api-keys/:id", h.DeleteAPIKey)

			// Real-Time Analytics & Top-Views (Traefik v3 + Redis ZSET + 08-logs Loki/Alloy)
			protected.GET("/analytics/fleet", h.GetFleetTelemetry)
			protected.GET("/analytics/pod/:id", h.GetPodAnalytics)
			protected.GET("/analytics/logs", h.GetCentralizedLogs)
			protected.GET("/analytics/logs/labels", h.GetCentralizedLogLabels)
			protected.GET("/analytics/top-views", h.GetTopViews)
			protected.POST("/analytics/hit", h.RecordHit)

			// Redis Cache Warming & Pre-fetch
			protected.POST("/cache/warm", h.WarmCache)
			protected.GET("/cache/warm", h.WarmCache)
		}

		// Headless Public API v1 (Protected by Scoped Personal Access Tokens)
		v1 := api.Group("/v1")
		{
			// Content & Pages
			v1.GET("/content/articles", middleware.RequirePATScope(h.Services, "content:read"), h.HeadlessListArticles)
			v1.GET("/content/articles/:slug", middleware.RequirePATScope(h.Services, "content:read"), h.HeadlessGetArticleBySlug)
			v1.POST("/content/articles", middleware.RequirePATScope(h.Services, "content:write"), h.CreateArticle)
			v1.PUT("/content/articles/:id", middleware.RequirePATScope(h.Services, "content:write"), h.UpdateArticle)
			v1.POST("/content/articles/:id/publish", middleware.RequirePATScope(h.Services, "content:publish"), h.PublishArticle)
			v1.DELETE("/content/articles/:id", middleware.RequirePATScope(h.Services, "content:delete"), h.DeleteArticle)
			v1.GET("/content/pages", middleware.RequirePATScope(h.Services, "pages:read"), h.ListPages)
			v1.POST("/content/pages", middleware.RequirePATScope(h.Services, "pages:write"), h.CreatePage)
			v1.PUT("/content/pages/:id", middleware.RequirePATScope(h.Services, "pages:write"), h.UpdatePage)
			v1.DELETE("/content/pages/:id", middleware.RequirePATScope(h.Services, "pages:delete"), h.DeletePage)

			// Leads CRM
			v1.GET("/leads", middleware.RequirePATScope(h.Services, "leads:read"), h.HeadlessListLeads)
			v1.POST("/leads/submit", middleware.RequirePATScope(h.Services, "leads:write"), h.HeadlessSubmitLead)
			v1.DELETE("/leads/:id", middleware.RequirePATScope(h.Services, "leads:delete"), h.HeadlessDeleteLead)

			// Media & CDN Assets
			v1.GET("/media/assets", middleware.RequirePATScope(h.Services, "media:read"), h.HeadlessListAssets)
			v1.POST("/media/assets/upload", middleware.RequirePATScope(h.Services, "media:upload"), h.UploadAsset)
			v1.DELETE("/media/assets/:id", middleware.RequirePATScope(h.Services, "media:delete"), h.DeleteAsset)

			// Telemetry, Analytics & 08-Logs
			v1.GET("/telemetry/overview", middleware.RequirePATScope(h.Services, "telemetry:read"), h.HeadlessTelemetryOverview)
			v1.POST("/telemetry/hit", middleware.RequirePATScope(h.Services, "telemetry:write"), h.RecordHit)
			v1.GET("/logs/query", middleware.RequirePATScope(h.Services, "logs:read"), h.GetCentralizedLogs)

			// Support Tickets
			v1.GET("/tickets", middleware.RequirePATScope(h.Services, "tickets:read"), h.ListTickets)
			v1.POST("/tickets", middleware.RequirePATScope(h.Services, "tickets:write"), h.CreateTicket)
			v1.POST("/tickets/:id/messages", middleware.RequirePATScope(h.Services, "tickets:write"), h.AddTicketMessage)

			// Custom Domains & SSL
			v1.GET("/domains", middleware.RequirePATScope(h.Services, "domains:read"), h.ListDomains)
			v1.POST("/domains", middleware.RequirePATScope(h.Services, "domains:write"), h.CreateDomain)
			v1.DELETE("/domains/:id", middleware.RequirePATScope(h.Services, "domains:delete"), h.DeleteDomain)

			// Webhooks & Deliveries
			v1.GET("/webhooks", middleware.RequirePATScope(h.Services, "webhooks:read"), h.ListWebhooks)
			v1.GET("/webhooks/deliveries", middleware.RequirePATScope(h.Services, "webhooks:read"), h.ListWebhookDeliveries)
			v1.POST("/webhooks", middleware.RequirePATScope(h.Services, "webhooks:manage"), h.CreateWebhook)
			v1.PATCH("/webhooks/:id", middleware.RequirePATScope(h.Services, "webhooks:manage"), h.ToggleWebhook)

			// Container Status & Safe CI/CD Deploy (No Delete / No Billing)
			v1.GET("/containers", middleware.RequirePATScope(h.Services, "containers:read"), h.ListContainers)
			v1.GET("/containers/:id/stats", middleware.RequirePATScope(h.Services, "containers:read"), h.GetContainerStats)
			v1.POST("/containers/:id/restart", middleware.RequirePATScope(h.Services, "containers:deploy"), h.RestartContainer)
			v1.POST("/containers/:id/apply-template", middleware.RequirePATScope(h.Services, "containers:deploy"), h.ApplyContainerTemplate)
		}
	}

	// Sandboxed Independent Template Preview Route (Serves templates/<slug>/dist/)
	preview := router.Group("/preview")
	{
		preview.GET("/templates/:slug", h.PreviewTemplateAsset)
		preview.GET("/templates/:slug/*filepath", h.PreviewTemplateAsset)
	}

	// Single-Binary Static Vue 3 SPA Host & HTML5 Fallback
	distDir := findDistDir(cfg.DistDir)
	if distDir != "" {
		assetsDir := filepath.Join(distDir, "assets")
		if _, err := os.Stat(assetsDir); err == nil {
			// Immutable long-term caching for hashed static assets (JS, CSS, icons)
			router.Use(func(c *gin.Context) {
				if strings.HasPrefix(c.Request.URL.Path, "/assets/") {
					c.Header("Cache-Control", "public, max-age=31536000, immutable")
				}
				c.Next()
			})
			router.Static("/assets", assetsDir)
		}

		// Fallback for HTML5 history mode (SPA)
		router.NoRoute(func(c *gin.Context) {
			path := c.Request.URL.Path
			if strings.HasPrefix(path, "/api") {
				c.JSON(http.StatusNotFound, gin.H{"error": "Endpoint tidak ditemukan"})
				return
			}

			targetFile := filepath.Join(distDir, filepath.Clean(path))
			if fi, err := os.Stat(targetFile); err == nil && !fi.IsDir() {
				if filepath.Base(targetFile) == "index.html" || filepath.Base(targetFile) == "sw.js" {
					c.Header("Cache-Control", "no-cache, no-store, must-revalidate, max-age=0")
					c.Header("Pragma", "no-cache")
					c.Header("Expires", "0")
				}
				c.File(targetFile)
				return
			}

			// SPA Fallback: Serve index.html with strict anti-cache headers
			c.Header("Cache-Control", "no-cache, no-store, must-revalidate, max-age=0")
			c.Header("Pragma", "no-cache")
			c.Header("Expires", "0")
			c.File(filepath.Join(distDir, "index.html"))
		})

		log.Printf("[STATIC HOST] Serving compiled Vue 3 SPA from %s with HTML5 fallback", distDir)
	} else {
		log.Println("[STATIC NOTICE] No dist directory found. Running in API-only mode.")
	}

	return router
}

// findDistDir resolves the dist directory location across different execution paths
func findDistDir(preferred string) string {
	candidates := []string{
		preferred,
		"./dist",
		"../../dist",
		"../dist",
	}

	for _, cand := range candidates {
		if cand == "" {
			continue
		}
		idx := filepath.Join(cand, "index.html")
		if _, err := os.Stat(idx); err == nil {
			return cand
		}
	}
	return ""
}
