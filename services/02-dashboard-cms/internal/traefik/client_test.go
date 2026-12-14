package traefik

import (
	"context"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"
)

func TestParsePrometheusMetrics_RouterAndHistogram(t *testing.T) {
	sample := `
# HELP traefik_router_requests_total How many HTTP requests processed on a router
# TYPE traefik_router_requests_total counter
traefik_router_requests_total{code="200",method="GET",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file"} 950
traefik_router_requests_total{code="304",method="GET",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file"} 30
traefik_router_requests_total{code="429",method="POST",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file"} 12
traefik_router_requests_total{code="502",method="GET",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file"} 8
traefik_router_requests_bytes_total{code="200",method="GET",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file"} 1048576
traefik_router_responses_bytes_total{code="200",method="GET",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file"} 5242880
traefik_router_request_duration_seconds_bucket{code="200",method="GET",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file",le="0.005"} 500
traefik_router_request_duration_seconds_bucket{code="200",method="GET",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file",le="0.01"} 900
traefik_router_request_duration_seconds_bucket{code="200",method="GET",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file",le="0.05"} 1000
traefik_router_request_duration_seconds_bucket{code="200",method="GET",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file",le="+Inf"} 1000
traefik_router_request_duration_seconds_sum{code="200",method="GET",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file"} 4.5
traefik_router_request_duration_seconds_count{code="200",method="GET",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file"} 1000
traefik_router_open_connections{method="GET",protocol="http",router="tenant-toko@file",service="tenant-toko-svc@file"} 7
traefik_tls_certs_not_after{cn="*.stackbyte.id",sans="*.stackbyte.id"} 1999999999
`

	stats := ParsePrometheusMetrics(sample)
	if !stats.Available {
		t.Fatal("expected Available=true")
	}
	if stats.GlobalStatus.Total != 1000 {
		t.Fatalf("expected total 1000, got %d", stats.GlobalStatus.Total)
	}
	if stats.GlobalStatus.C2xx != 950 || stats.GlobalStatus.C3xx != 30 || stats.GlobalStatus.C4xx != 12 || stats.GlobalStatus.C5xx != 8 || stats.GlobalStatus.C429 != 12 {
		t.Fatalf("unexpected status breakdown: %+v", stats.GlobalStatus)
	}
	if stats.TLSCertsCount != 1 {
		t.Fatalf("expected 1 TLS cert, got %d", stats.TLSCertsCount)
	}

	rm, ok := stats.Routers["tenant-toko@file"]
	if !ok {
		t.Fatal("expected tenant-toko@file router metrics")
	}
	p50 := ComputeHistogramQuantileMs(rm.Buckets, rm.DurationCount, 0.50)
	p95 := ComputeHistogramQuantileMs(rm.Buckets, rm.DurationCount, 0.95)
	if p50 != 5.0 {
		t.Fatalf("expected p50=5.0ms, got %.1fms", p50)
	}
	if p95 != 30.0 {
		t.Fatalf("expected p95=30.0ms, got %.1fms", p95)
	}
}

func TestReadRecentAccessLogs_AndFetchSnapshot(t *testing.T) {
	tmpDir := t.TempDir()
	logPath := filepath.Join(tmpDir, "access.log")
	logContent := `{"ClientHost":"203.0.113.10","DownstreamContentSize":2048,"DownstreamStatus":200,"Duration":1500000,"RequestHost":"toko.stackbyte.id","RequestMethod":"GET","RequestPath":"/produk","RequestProtocol":"HTTP/2.0","RouterName":"tenant-toko@file","StartUTC":"2026-12-14T03:00:00Z","request_Accept-Encoding":"gzip, br","request_User-Agent":"Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1"}
{"ClientHost":"198.51.100.77","DownstreamContentSize":512,"DownstreamStatus":429,"Duration":400000,"RequestHost":"toko.stackbyte.id","RequestMethod":"POST","RequestPath":"/login","RequestProtocol":"HTTP/1.1","RouterName":"tenant-toko@file","StartUTC":"2026-12-14T03:05:00Z","request_Accept-Encoding":"gzip","request_User-Agent":"curl/8.5.0"}
`
	if err := os.WriteFile(logPath, []byte(logContent), 0644); err != nil {
		t.Fatalf("failed to write test access log: %v", err)
	}

	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/api/version":
			_, _ = w.Write([]byte(`{"Version":"3.3.2","Codename":"chevreuse"}`))
		case "/api/overview":
			_, _ = w.Write([]byte(`{"http":{"routers":{"total":4,"warnings":0,"errors":0},"services":{"total":4,"warnings":0,"errors":0},"middlewares":{"total":2,"warnings":0,"errors":0}}}`))
		case "/api/http/routers":
			_, _ = w.Write([]byte("[{\"name\":\"tenant-toko@file\",\"provider\":\"file\",\"rule\":\"Host(`toko.stackbyte.id`)\",\"service\":\"tenant-toko-svc\",\"status\":\"enabled\",\"entryPoints\":[\"web\",\"websecure\"]}]"))
		case "/api/http/services":
			_, _ = w.Write([]byte(`[{"name":"tenant-toko-svc@file","provider":"file","status":"enabled","serverStatus":{"http://tenant_toko:80":"UP"}}]`))
		case "/metrics":
			_, _ = w.Write([]byte(`traefik_router_requests_total{code="200",method="GET",protocol="http",router="tenant-toko@file",service="tenant-toko-svc"} 120`))
		default:
			http.NotFound(w, r)
		}
	}))
	defer srv.Close()

	client := NewClient(srv.URL, srv.URL+"/metrics", logPath)
	snap := client.FetchSnapshot(context.Background())

	if !snap.APIConnected || !snap.PrometheusConnected || !snap.AccessLogConnected {
		t.Fatalf("expected all Traefik sources connected, got API=%v Prom=%v Log=%v", snap.APIConnected, snap.PrometheusConnected, snap.AccessLogConnected)
	}
	if snap.Version != "3.3.2" {
		t.Fatalf("expected version 3.3.2, got %s", snap.Version)
	}
	if len(snap.AccessLogs) != 2 {
		t.Fatalf("expected 2 access log entries, got %d", len(snap.AccessLogs))
	}
	if snap.AccessLogs[0].DurationMs != 1.5 {
		t.Fatalf("expected 1.5ms duration, got %.1f", snap.AccessLogs[0].DurationMs)
	}

	ua := ClassifyUserAgent(snap.AccessLogs[0].UserAgent)
	if ua.DeviceType != "Mobile Smartphone" || ua.Browser != "Apple Safari" {
		t.Fatalf("unexpected UA classification: %+v", ua)
	}
	botUA := ClassifyUserAgent(snap.AccessLogs[1].UserAgent)
	if !botUA.IsSuspiciousBot {
		t.Fatalf("expected curl UA flagged as suspicious bot")
	}
}
