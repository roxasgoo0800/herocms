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

func TestHeadlessAPI_PATAuthScopesAndWebhookSSRF(t *testing.T) {
	cfg := &config.Config{
		Port:               "8085",
		JWTSecret:          []byte("test-secret-key-32-bytes-minimum"),
		Environment:        "development",
		AllowDevAuthBypass: true,
	}
	repo := repository.NewInMemoryRepository()
	svc := service.NewServices(cfg, repo, nil, nil)
	router := SetupRouter(cfg, repo, nil, nil, handler.NewHandler(svc))

	// 1. SSRF webhook URL blocked with 400
	ssrfReq := httptest.NewRequest(http.MethodPost, "/api/webhooks", strings.NewReader(`{"name":"Evil","url":"https://127.0.0.1/steal","events":["site.deployed"]}`))
	ssrfReq.Header.Set("Content-Type", "application/json")
	ssrfW := httptest.NewRecorder()
	router.ServeHTTP(ssrfW, ssrfReq)
	if ssrfW.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 Bad Request for SSRF webhook URL, got %d (%s)", ssrfW.Code, ssrfW.Body.String())
	}

	// 2. Unauthenticated /api/v1/content/articles blocked with 401
	unauthReq := httptest.NewRequest(http.MethodGet, "/api/v1/content/articles", nil)
	unauthW := httptest.NewRecorder()
	router.ServeHTTP(unauthW, unauthReq)
	if unauthW.Code != http.StatusUnauthorized {
		t.Fatalf("expected 401 for missing PAT Bearer token, got %d", unauthW.Code)
	}

	// 3. Create scoped PAT (content:read only) via /api/api-keys
	createPatReq := httptest.NewRequest(http.MethodPost, "/api/api-keys", strings.NewReader(`{"name":"Reader PAT","scopes":["content:read"],"expiresOption":"90 Hari"}`))
	createPatReq.Header.Set("Content-Type", "application/json")
	createPatW := httptest.NewRecorder()
	router.ServeHTTP(createPatW, createPatReq)
	if createPatW.Code != http.StatusCreated {
		t.Fatalf("expected 201 creating PAT, got %d (%s)", createPatW.Code, createPatW.Body.String())
	}

	var patResp struct {
		Token    map[string]interface{} `json:"token"`
		RawToken string                 `json:"rawToken"`
	}
	if err := json.Unmarshal(createPatW.Body.Bytes(), &patResp); err != nil || patResp.RawToken == "" {
		t.Fatalf("invalid createPat response: %v %s", err, createPatW.Body.String())
	}

	// 4. Read articles succeeds with content:read (200)
	artReq := httptest.NewRequest(http.MethodGet, "/api/v1/content/articles", nil)
	artReq.Header.Set("Authorization", "Bearer "+patResp.RawToken)
	artW := httptest.NewRecorder()
	router.ServeHTTP(artW, artReq)
	if artW.Code != http.StatusOK {
		t.Fatalf("expected 200 reading articles with content:read PAT, got %d (%s)", artW.Code, artW.Body.String())
	}

	// 5. Submit lead fails with 403 Forbidden (insufficient scope leads:write)
	leadReq := httptest.NewRequest(http.MethodPost, "/api/v1/leads/submit", strings.NewReader(`{"name":"Test","email":"a@b.com"}`))
	leadReq.Header.Set("Authorization", "Bearer "+patResp.RawToken)
	leadReq.Header.Set("Content-Type", "application/json")
	leadW := httptest.NewRecorder()
	router.ServeHTTP(leadW, leadReq)
	if leadW.Code != http.StatusForbidden {
		t.Fatalf("expected 403 for missing leads:write scope, got %d (%s)", leadW.Code, leadW.Body.String())
	}

	// 6. Revoke PAT -> /api/v1/content/articles returns 401
	patID := patResp.Token["id"].(string)
	revReq := httptest.NewRequest(http.MethodPatch, "/api/api-keys/"+patID+"/revoke", nil)
	revW := httptest.NewRecorder()
	router.ServeHTTP(revW, revReq)
	if revW.Code != http.StatusOK {
		t.Fatalf("expected 200 revoking PAT, got %d", revW.Code)
	}

	revArtReq := httptest.NewRequest(http.MethodGet, "/api/v1/content/articles", nil)
	revArtReq.Header.Set("Authorization", "Bearer "+patResp.RawToken)
	revArtW := httptest.NewRecorder()
	router.ServeHTTP(revArtW, revArtReq)
	if revArtW.Code != http.StatusUnauthorized {
		t.Fatalf("expected 401 after PAT revoke, got %d", revArtW.Code)
	}

	// 7. Expanded CI/CD & Observability scopes (containers:read, domains:read, logs:read, pages:read, webhooks:read)
	_, cicdRawToken, err := svc.CreateAPIKey(
		artReq.Context(),
		"99420000-0000-0000-0000-000000009942",
		"CI/CD & Observability",
		[]string{"containers:read", "domains:read", "logs:read", "pages:read", "webhooks:read"},
		"90 Hari",
	)
	if err != nil {
		t.Fatalf("expected expanded CI/CD scopes to be accepted, got %v", err)
	}

	for _, ep := range []string{"/api/v1/containers", "/api/v1/domains", "/api/v1/logs/query", "/api/v1/content/pages", "/api/v1/webhooks"} {
		r := httptest.NewRequest(http.MethodGet, ep, nil)
		r.Header.Set("Authorization", "Bearer "+cicdRawToken)
		w := httptest.NewRecorder()
		router.ServeHTTP(w, r)
		if w.Code != http.StatusOK {
			t.Fatalf("expected 200 on %s with expanded scope, got %d (%s)", ep, w.Code, w.Body.String())
		}
	}

	// Verify containers:deploy is still denied (403) when token only has containers:read
	deployReq := httptest.NewRequest(http.MethodPost, "/api/v1/containers/site_1/restart", nil)
	deployReq.Header.Set("Authorization", "Bearer "+cicdRawToken)
	deployW := httptest.NewRecorder()
	router.ServeHTTP(deployW, deployReq)
	if deployW.Code != http.StatusForbidden {
		t.Fatalf("expected 403 on containers:deploy without deploy scope, got %d", deployW.Code)
	}
}
