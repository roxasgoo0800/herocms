package service

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"
	"time"

	"github.com/cloudcms/dashboard-cms-backend/internal/config"
	"github.com/cloudcms/dashboard-cms-backend/internal/repository"
	"github.com/cloudcms/dashboard-cms-backend/internal/traefik"
	"github.com/gin-gonic/gin"
)

func TestGetFleetTelemetry_UsesLiveTraefikData(t *testing.T) {
	repo := repository.NewInMemoryRepository()
	tenantID := "99420000-0000-0000-0000-000000009942"
	repo.Containers = []gin.H{
		{
			"id":             "site-toko-1",
			"name":           "Etalase Toko Digital",
			"subdomain":      "toko.stackbyte.id",
			"status":         "running",
			"uptime":         "Up 2 hours",
			"cpuUsage":       14,
			"ramUsage":       64,
			"ramLimit":       256,
			"visitsThisWeek": 5,
			"ssl":            true,
			"lastDeployed":   "9 Dec 2026",
		},
	}

	tmpDir := t.TempDir()
	logPath := filepath.Join(tmpDir, "access.log")
	nowUTC := time.Now().UTC().Format(time.RFC3339Nano)
	logLines := fmt.Sprintf(`{"ClientHost":"203.0.113.5","DownstreamContentSize":4096,"DownstreamStatus":200,"Duration":2400000,"RequestHost":"toko.stackbyte.id","RequestMethod":"GET","RequestPath":"/katalog","RequestProtocol":"HTTP/2.0","RouterName":"tenant-toko@file","StartUTC":"%s","request_Accept-Encoding":"gzip, br","request_User-Agent":"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/130.0.0.0 Safari/537.36"}
{"ClientHost":"203.0.113.6","DownstreamContentSize":4096,"DownstreamStatus":200,"Duration":1800000,"RequestHost":"toko.stackbyte.id","RequestMethod":"GET","RequestPath":"/katalog","RequestProtocol":"HTTP/2.0","RouterName":"tenant-toko@file","StartUTC":"%s","request_Accept-Encoding":"gzip, br","request_User-Agent":"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/130.0.0.0 Safari/537.36"}
{"ClientHost":"198.51.100.2","DownstreamContentSize":256,"DownstreamStatus":429,"Duration":500000,"RequestHost":"toko.stackbyte.id","RequestMethod":"POST","RequestPath":"/api/submit","RequestProtocol":"HTTP/1.1","RouterName":"tenant-toko@file","StartUTC":"%s","request_Accept-Encoding":"gzip","request_User-Agent":"curl/8.5.0"}
`, nowUTC, nowUTC, nowUTC)
	if err := os.WriteFile(logPath, []byte(logLines), 0644); err != nil {
		t.Fatalf("failed to write access log: %v", err)
	}

	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/api/version":
			_, _ = w.Write([]byte(`{"Version":"3.3.2"}`))
		case "/api/overview":
			_, _ = w.Write([]byte(`{"http":{"routers":{"total":3},"services":{"total":3},"middlewares":{"total":2}}}`))
		case "/api/http/routers":
			_, _ = w.Write([]byte("[{\"name\":\"tenant-toko@file\",\"rule\":\"Host(`toko.stackbyte.id`)\",\"service\":\"tenant-toko-svc\",\"status\":\"enabled\"}]"))
		case "/api/http/services":
			_, _ = w.Write([]byte(`[{"name":"tenant-toko-svc@file","status":"enabled"}]`))
		case "/metrics":
			_, _ = w.Write([]byte(`
traefik_router_requests_total{code="200",method="GET",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file"} 420
traefik_router_requests_total{code="304",method="GET",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file"} 60
traefik_router_requests_total{code="429",method="POST",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file"} 20
traefik_router_responses_bytes_total{code="200",method="GET",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file"} 2097152
traefik_router_request_duration_seconds_bucket{code="200",method="GET",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file",le="0.005"} 450
traefik_router_request_duration_seconds_bucket{code="200",method="GET",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file",le="0.01"} 500
traefik_router_request_duration_seconds_count{code="200",method="GET",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file"} 500
traefik_router_request_duration_seconds_sum{code="200",method="GET",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file"} 1.5
`))
		default:
			http.NotFound(w, r)
		}
	}))
	defer srv.Close()

	cfg := &config.Config{
		TraefikAPIURL:        srv.URL,
		TraefikMetricsURL:    srv.URL + "/metrics",
		TraefikAccessLogPath: logPath,
	}
	svc := NewServices(cfg, repo, nil, nil)
	svc.Traefik = traefik.NewClient(cfg.TraefikAPIURL, cfg.TraefikMetricsURL, cfg.TraefikAccessLogPath)

	report, err := svc.GetFleetTelemetry(context.Background(), tenantID, "all", "24h")
	if err != nil {
		t.Fatalf("GetFleetTelemetry returned error: %v", err)
	}

	if report.DataSource.Mode != "production" {
		t.Fatalf("expected mode=production, got %s", report.DataSource.Mode)
	}
	if report.SLA.TotalRequests != 500 {
		t.Fatalf("expected 500 total requests from Traefik Prometheus, got %d", report.SLA.TotalRequests)
	}
	if report.Security.RateLimited429Count != 20 {
		t.Fatalf("expected 20 rateLimited429Count from Traefik, got %d", report.Security.RateLimited429Count)
	}
	if report.HTTPStatus.Code2xx.Count != 420 || report.HTTPStatus.Code3xx.Count != 60 || report.HTTPStatus.Code4xx.Count != 20 {
		t.Fatalf("unexpected HTTPStatus breakdown: %+v", report.HTTPStatus)
	}
	if len(report.Benchmarks) != 1 || report.Benchmarks[0].Visits != 500 {
		t.Fatalf("expected benchmark matched to tenant-toko@file with 500 visits, got %+v", report.Benchmarks)
	}
	if len(report.TopPages) == 0 || report.TopPages[0].Path != "/katalog" {
		t.Fatalf("expected /katalog top page from Traefik access log, got %+v", report.TopPages)
	}
}
