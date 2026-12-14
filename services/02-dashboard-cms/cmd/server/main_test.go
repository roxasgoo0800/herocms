package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/cloudcms/dashboard-cms-backend/internal/config"
	"github.com/cloudcms/dashboard-cms-backend/internal/handler"
	"github.com/cloudcms/dashboard-cms-backend/internal/repository"
	"github.com/cloudcms/dashboard-cms-backend/internal/service"
)

func setupTestRouter() http.Handler {
	cfg := &config.Config{
		Port:                 "8085",
		JWTSecret:            []byte("test-secret-key-32-bytes-minimum"),
		Environment:          "development",
		AllowDevAuthBypass:   true,
		CORSAllowedOrigins:   []string{"http://localhost:5173"},
		CORSAllowCredentials: true,
	}
	repo := repository.NewInMemoryRepository()
	services := service.NewServices(cfg, repo, nil, nil)
	h := handler.NewHandler(services)
	return SetupRouter(cfg, repo, nil, nil, h)
}

func TestTemplatesAPI_ListAndPreview(t *testing.T) {
	router := setupTestRouter()

	// 1. GET /api/templates
	req := httptest.NewRequest(http.MethodGet, "/api/templates", nil)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 from /api/templates, got %d", w.Code)
	}
	var body struct {
		Templates []map[string]interface{} `json:"templates"`
		Metrics   map[string]interface{}   `json:"metrics"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &body); err != nil {
		t.Fatalf("invalid json from /api/templates: %v", err)
	}
	if len(body.Templates) < 8 {
		t.Fatalf("expected at least 8 registered templates, got %d", len(body.Templates))
	}

	// 2. GET /preview/templates/enterprise/
	prevReq := httptest.NewRequest(http.MethodGet, "/preview/templates/enterprise/", nil)
	prevW := httptest.NewRecorder()
	router.ServeHTTP(prevW, prevReq)

	if prevW.Code != http.StatusOK {
		t.Fatalf("expected 200 from /preview/templates/enterprise/, got %d", prevW.Code)
	}
	if prevW.Header().Get("X-Frame-Options") != "SAMEORIGIN" {
		t.Errorf("expected X-Frame-Options SAMEORIGIN on preview route, got %q", prevW.Header().Get("X-Frame-Options"))
	}
	if !strings.Contains(prevW.Body.String(), "Nusantara Cloud Systems") {
		t.Errorf("expected enterprise HTML content in preview response")
	}

	// 3. Nested page preview /preview/templates/toko/catalog/
	nestedReq := httptest.NewRequest(http.MethodGet, "/preview/templates/toko/catalog/", nil)
	nestedW := httptest.NewRecorder()
	router.ServeHTTP(nestedW, nestedReq)
	if nestedW.Code != http.StatusOK {
		t.Fatalf("expected 200 from /preview/templates/toko/catalog/, got %d", nestedW.Code)
	}

	// 4. Reject unknown/traversal preview
	badReq := httptest.NewRequest(http.MethodGet, "/preview/templates/enterprise/..%2F..%2Fetc%2Fpasswd", nil)
	badW := httptest.NewRecorder()
	router.ServeHTTP(badW, badReq)
	if badW.Code == http.StatusOK {
		t.Fatalf("[SECURITY] expected traversal attempt to be blocked, got 200")
	}
}

func TestApplyTemplateAPI_RejectsUnknownTemplate(t *testing.T) {
	router := setupTestRouter()

	req := httptest.NewRequest(
		http.MethodPost,
		"/api/containers/site_1/apply-template",
		strings.NewReader(`{"templateId":"../malicious","confirmed":true}`),
	)
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 for invalid templateId, got %d (%s)", w.Code, w.Body.String())
	}
}

func TestAnalyticsFleetAndPodRoutes_AuthAndResponse(t *testing.T) {
	// 1. Strict mode (AllowDevAuthBypass: false) must reject unauthenticated requests
	strictCfg := &config.Config{
		Port:               "8085",
		JWTSecret:          []byte("test-secret-key-32-bytes-minimum"),
		Environment:        "production",
		AllowDevAuthBypass: false,
	}
	repo := repository.NewInMemoryRepository()
	strictSvc := service.NewServices(strictCfg, repo, nil, nil)
	strictRouter := SetupRouter(strictCfg, repo, nil, nil, handler.NewHandler(strictSvc))

	for _, path := range []string{"/api/analytics/fleet", "/api/analytics/pod/site-1"} {
		req := httptest.NewRequest(http.MethodGet, path, nil)
		w := httptest.NewRecorder()
		strictRouter.ServeHTTP(w, req)
		if w.Code != http.StatusUnauthorized {
			t.Fatalf("expected 401 for unauthenticated %s, got %d", path, w.Code)
		}
	}

	// 2. Authorized request returns structured FleetTelemetryReport JSON
	router := setupTestRouter()
	req := httptest.NewRequest(http.MethodGet, "/api/analytics/fleet?scope=all&timeframe=24h", nil)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 from /api/analytics/fleet, got %d (%s)", w.Code, w.Body.String())
	}

	var payload map[string]interface{}
	if err := json.Unmarshal(w.Body.Bytes(), &payload); err != nil {
		t.Fatalf("invalid JSON from /api/analytics/fleet: %v", err)
	}
	for _, key := range []string{"dataSource", "sla", "httpStatus", "security", "benchmarks", "hourlyTraffic", "infraHealth"} {
		if _, ok := payload[key]; !ok {
			t.Errorf("missing expected key %q in /api/analytics/fleet response", key)
		}
	}

	// 3. Unknown pod ID returns 404
	podReq := httptest.NewRequest(http.MethodGet, "/api/analytics/pod/nonexistent-pod", nil)
	podW := httptest.NewRecorder()
	router.ServeHTTP(podW, podReq)
	if podW.Code != http.StatusNotFound {
		t.Fatalf("expected 404 for unknown pod, got %d", podW.Code)
	}
}
