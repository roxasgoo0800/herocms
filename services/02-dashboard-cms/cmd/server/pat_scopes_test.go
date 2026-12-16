package main

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/cloudcms/dashboard-cms-backend/internal/config"
	"github.com/cloudcms/dashboard-cms-backend/internal/handler"
	"github.com/cloudcms/dashboard-cms-backend/internal/repository"
	"github.com/cloudcms/dashboard-cms-backend/internal/service"
	"github.com/gin-gonic/gin"
)

// patTestEnv wires an in-memory backend so Headless PAT endpoints can be exercised.
type patTestEnv struct {
	router   *gin.Engine
	services *service.Services
	repo     *repository.Repository
	tenantID string
}

func newPatTestEnv(t *testing.T) *patTestEnv {
	t.Helper()
	cfg := &config.Config{
		Port:                 "8085",
		JWTSecret:            []byte("test-secret-key-32-bytes-minimum"),
		Environment:          "development",
		AllowDevAuthBypass:   true,
		CORSAllowedOrigins:   []string{"http://localhost:5173"},
		CORSAllowCredentials: true,
	}
	repo := repository.NewInMemoryRepository()
	svc := service.NewServices(cfg, repo, nil, nil)
	h := handler.NewHandler(svc)
	return &patTestEnv{
		router:   SetupRouter(cfg, repo, nil, nil, h),
		services: svc,
		repo:     repo,
		tenantID: "99420000-0000-0000-0000-000000009942",
	}
}

// mintToken creates a PAT with the given scopes and returns the raw bearer token.
func (e *patTestEnv) mintToken(t *testing.T, name string, scopes []string) string {
	t.Helper()
	_, raw, err := e.services.CreateAPIKey(context.Background(), e.tenantID, name, scopes, "90 Hari")
	if err != nil {
		t.Fatalf("CreateAPIKey(%v) failed: %v", scopes, err)
	}
	if raw == "" {
		t.Fatalf("expected non-empty raw token")
	}
	return raw
}

func (e *patTestEnv) do(t *testing.T, method, path, token string) *httptest.ResponseRecorder {
	t.Helper()
	req := httptest.NewRequest(method, path, nil)
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	w := httptest.NewRecorder()
	e.router.ServeHTTP(w, req)
	return w
}

func TestHeadlessPAT_ContentPublish(t *testing.T) {
	env := newPatTestEnv(t)

	// Seed a draft article for the tenant.
	art, err := env.repo.InsertArticle(context.Background(), env.tenantID, gin.H{
		"title": "PAT Publish Test", "slug": "pat-publish-test", "status": "draft", "content": "body",
	})
	if err != nil {
		t.Fatalf("InsertArticle failed: %v", err)
	}
	artID := art["id"].(string)
	path := "/api/v1/content/articles/" + artID + "/publish"

	// 1. No token -> 401
	if w := env.do(t, http.MethodPost, path, ""); w.Code != http.StatusUnauthorized {
		t.Fatalf("no token: expected 401, got %d (%s)", w.Code, w.Body.String())
	}

	// 2. Token without content:publish -> 403
	noScope := env.mintToken(t, "read-only", []string{"content:read"})
	if w := env.do(t, http.MethodPost, path, noScope); w.Code != http.StatusForbidden {
		t.Fatalf("wrong scope: expected 403, got %d (%s)", w.Code, w.Body.String())
	}

	// 3. Token with content:publish -> 200
	ok := env.mintToken(t, "publisher", []string{"content:publish"})
	if w := env.do(t, http.MethodPost, path, ok); w.Code != http.StatusOK {
		t.Fatalf("correct scope: expected 200, got %d (%s)", w.Code, w.Body.String())
	}

	// 4. Verify status actually flipped to published.
	arts, _ := env.repo.GetArticles(context.Background(), env.tenantID)
	for _, a := range arts {
		if a["id"] == artID {
			if a["status"] != "published" {
				t.Fatalf("expected status=published after publish, got %v", a["status"])
			}
			return
		}
	}
	t.Fatalf("article %s not found after publish", artID)
}

func TestHeadlessPAT_PagesDelete(t *testing.T) {
	env := newPatTestEnv(t)

	pg, err := env.repo.InsertPage(context.Background(), env.tenantID, gin.H{
		"title": "Delete Me", "path": "/delete-me",
	})
	if err != nil {
		t.Fatalf("InsertPage failed: %v", err)
	}
	pageID := pg["id"].(string)
	path := "/api/v1/content/pages/" + pageID

	if w := env.do(t, http.MethodDelete, path, ""); w.Code != http.StatusUnauthorized {
		t.Fatalf("no token: expected 401, got %d", w.Code)
	}
	noScope := env.mintToken(t, "writer", []string{"pages:write"})
	if w := env.do(t, http.MethodDelete, path, noScope); w.Code != http.StatusForbidden {
		t.Fatalf("wrong scope: expected 403, got %d", w.Code)
	}
	ok := env.mintToken(t, "page-admin", []string{"pages:delete"})
	if w := env.do(t, http.MethodDelete, path, ok); w.Code != http.StatusOK {
		t.Fatalf("correct scope: expected 200, got %d (%s)", w.Code, w.Body.String())
	}

	pages, _ := env.repo.GetPages(context.Background(), env.tenantID)
	for _, p := range pages {
		if p["id"] == pageID {
			t.Fatalf("page %s still present after delete", pageID)
		}
	}
}

func TestHeadlessPAT_LeadsDelete(t *testing.T) {
	env := newPatTestEnv(t)

	lead, err := env.repo.CreateLead(context.Background(), env.tenantID, "Budi", "budi@example.com", "GDPR cleanup", "headless_api")
	if err != nil {
		t.Fatalf("CreateLead failed: %v", err)
	}
	leadID := lead["id"].(string)
	path := "/api/v1/leads/" + leadID

	if w := env.do(t, http.MethodDelete, path, ""); w.Code != http.StatusUnauthorized {
		t.Fatalf("no token: expected 401, got %d", w.Code)
	}
	noScope := env.mintToken(t, "lead-reader", []string{"leads:read"})
	if w := env.do(t, http.MethodDelete, path, noScope); w.Code != http.StatusForbidden {
		t.Fatalf("wrong scope: expected 403, got %d", w.Code)
	}
	ok := env.mintToken(t, "gdpr", []string{"leads:delete"})
	if w := env.do(t, http.MethodDelete, path, ok); w.Code != http.StatusOK {
		t.Fatalf("correct scope: expected 200, got %d (%s)", w.Code, w.Body.String())
	}

	leads, _ := env.repo.GetLeads(context.Background(), env.tenantID, 50)
	for _, l := range leads {
		if l["id"] == leadID {
			t.Fatalf("lead %s still present after delete", leadID)
		}
	}
}

func TestHeadlessPAT_DomainsDelete(t *testing.T) {
	env := newPatTestEnv(t)

	dm, err := env.repo.CreateDomain(context.Background(), env.tenantID, "site_1", "old.example.com")
	if err != nil {
		t.Fatalf("CreateDomain failed: %v", err)
	}
	domainID := dm["id"].(string)
	path := "/api/v1/domains/" + domainID

	if w := env.do(t, http.MethodDelete, path, ""); w.Code != http.StatusUnauthorized {
		t.Fatalf("no token: expected 401, got %d", w.Code)
	}
	noScope := env.mintToken(t, "domain-reader", []string{"domains:read"})
	if w := env.do(t, http.MethodDelete, path, noScope); w.Code != http.StatusForbidden {
		t.Fatalf("wrong scope: expected 403, got %d", w.Code)
	}
	ok := env.mintToken(t, "domain-admin", []string{"domains:delete"})
	if w := env.do(t, http.MethodDelete, path, ok); w.Code != http.StatusOK {
		t.Fatalf("correct scope: expected 200, got %d (%s)", w.Code, w.Body.String())
	}

}
