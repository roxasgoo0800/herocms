package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/cloudcms/herocms-logs/internal/config"
	"github.com/cloudcms/herocms-logs/internal/handler"
	"github.com/cloudcms/herocms-logs/internal/loki"
	"github.com/cloudcms/herocms-logs/internal/middleware"
)

// NewRouter builds the complete HTTP router for 08-logs with auth and security headers.
func NewRouter(cfg *config.Config, lokiClient *loki.Client) http.Handler {
	h := handler.NewLogsHandler(lokiClient)

	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", h.Healthz)
	mux.HandleFunc("GET /readyz", h.Readyz)

	protectedMux := http.NewServeMux()
	protectedMux.HandleFunc("GET /api/v1/logs/query", h.QueryLogs)
	protectedMux.HandleFunc("GET /api/v1/logs/labels", h.GetLabels)

	mux.Handle("/api/", middleware.InternalSecretGuard(cfg.InternalSecret, protectedMux))
	return middleware.SecurityHeaders(mux)
}

func main() {
	cfg := config.Load()
	lokiClient := loki.NewClient(cfg.LokiURL, cfg.TraefikAccessLogPath, cfg.RequestTimeout)
	router := NewRouter(cfg, lokiClient)

	srv := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           router,
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      15 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	go func() {
		log.Printf("[08-LOGS GATEWAY] Listening on :%s (Loki: %s, Traefik Fallback: %s)",
			cfg.Port, cfg.LokiURL, cfg.TraefikAccessLogPath)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("[08-LOGS GATEWAY] Server failed: %v", err)
		}
	}()

	<-ctx.Done()
	log.Println("[08-LOGS GATEWAY] Shutdown signal received, draining connections...")

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		log.Printf("[08-LOGS GATEWAY] Forced shutdown: %v", err)
	}
	log.Println("[08-LOGS GATEWAY] Clean shutdown completed")
}
