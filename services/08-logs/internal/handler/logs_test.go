package handler_test

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/cloudcms/herocms-logs/internal/config"
	"github.com/cloudcms/herocms-logs/internal/handler"
	"github.com/cloudcms/herocms-logs/internal/loki"
	"github.com/cloudcms/herocms-logs/internal/middleware"
)

func setupTestRouter() http.Handler {
	cfg := &config.Config{
		Port:           "8088",
		InternalSecret: "test-internal-secret",
		RequestTimeout: 2 * time.Second,
	}
	client := loki.NewClient("", "", 2*time.Second)
	h := handler.NewLogsHandler(client)

	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", h.Healthz)
	mux.HandleFunc("GET /readyz", h.Readyz)

	protected := http.NewServeMux()
	protected.HandleFunc("GET /api/v1/logs/query", h.QueryLogs)
	protected.HandleFunc("GET /api/v1/logs/labels", h.GetLabels)

	mux.Handle("/api/", middleware.InternalSecretGuard(cfg.InternalSecret, protected))
	return middleware.SecurityHeaders(mux)
}

func TestLogsHandler_AuthAndValidation(t *testing.T) {
	r := setupTestRouter()

	// 1. Public /healthz passes without secret and includes security headers
	req := httptest.NewRequest(http.MethodGet, "/healthz", nil)
	rec := httptest.NewRecorder()
	r.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200 on /healthz, got %d", rec.Code)
	}
	if rec.Header().Get("X-Content-Type-Options") != "nosniff" {
		t.Fatalf("missing X-Content-Type-Options header")
	}

	// 2. Protected route rejects missing internal secret
	reqUnauth := httptest.NewRequest(http.MethodGet, "/api/v1/logs/query", nil)
	recUnauth := httptest.NewRecorder()
	r.ServeHTTP(recUnauth, reqUnauth)
	if recUnauth.Code != http.StatusForbidden {
		t.Fatalf("expected 403 without secret, got %d", recUnauth.Code)
	}

	// 3. LogQL injection in query parameter returns 400 Bad Request
	reqInject := httptest.NewRequest(http.MethodGet, "/api/v1/logs/query?container=bad%7D", nil)
	reqInject.Header.Set("X-HeroCMS-Internal-Secret", "test-internal-secret")
	recInject := httptest.NewRecorder()
	r.ServeHTTP(recInject, reqInject)
	if recInject.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 for unsafe container param, got %d", recInject.Code)
	}

	// 4. Valid query returns 200 OK JSON
	reqValid := httptest.NewRequest(http.MethodGet, "/api/v1/logs/query?timeframe=1h&limit=25", nil)
	reqValid.Header.Set("X-HeroCMS-Internal-Secret", "test-internal-secret")
	recValid := httptest.NewRecorder()
	r.ServeHTTP(recValid, reqValid)
	if recValid.Code != http.StatusOK {
		t.Fatalf("expected 200 for valid query, got %d", recValid.Code)
	}

	var payload map[string]interface{}
	if err := json.Unmarshal(recValid.Body.Bytes(), &payload); err != nil {
		t.Fatalf("invalid JSON response: %v", err)
	}
	if payload["sourceMode"] != "traefik_file_fallback" {
		t.Fatalf("expected traefik_file_fallback, got %v", payload["sourceMode"])
	}
}
