package loki

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func TestValidateAndNormalize_BlocksInjectionAndDoS(t *testing.T) {
	badCases := []QueryParams{
		{TenantID: `t1"} | line_format "{{.}}"`},
		{Service: "svc;drop"},
		{Container: "pod with spaces"},
		{Level: "error\ninfo"},
		{Search: strings.Repeat("a", 300)},
		{Search: "line1\nline2"},
		{Limit: 1000},
	}

	for i, tc := range badCases {
		if _, err := ValidateAndNormalize(tc); err == nil {
			t.Errorf("case %d: expected validation error, got nil", i)
		}
	}

	ok, err := ValidateAndNormalize(QueryParams{
		TenantID: "t_01-prod",
		Service:  "02-dashboard-cms",
		Search:   `status="500"`,
		Limit:    50,
	})
	if err != nil {
		t.Fatalf("unexpected validation error: %v", err)
	}
	logql := BuildLogQL(ok)
	if !strings.Contains(logql, `tenant_id="t_01-prod"`) || !strings.Contains(logql, `|= "status=\"500\""`) {
		t.Fatalf("unexpected LogQL expression: %s", logql)
	}
}

func TestClient_QueryLogs_LokiAndRedaction(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/ready":
			w.WriteHeader(http.StatusOK)
			_, _ = w.Write([]byte("ready"))
		case "/loki/api/v1/query_range":
			resp := map[string]interface{}{
				"status": "success",
				"data": map[string]interface{}{
					"resultType": "streams",
					"result": []map[string]interface{}{
						{
							"stream": map[string]string{
								"cluster":   "herocms-prod",
								"source":    "container",
								"service":   "02-dashboard-cms",
								"container": "herocms-dashboard-cms",
								"level":     "error",
								"tenant_id": "tenant-alpha",
							},
							"values": [][2]string{
								{
									"1734150000000000000",
									"upstream failed with Bearer supersecrettoken123",
								},
							},
						},
					},
				},
			}
			_ = json.NewEncoder(w).Encode(resp)
		default:
			w.WriteHeader(http.StatusNotFound)
		}
	}))
	defer srv.Close()

	client := NewClient(srv.URL, "", 2*time.Second)
	res, err := client.QueryLogs(context.Background(), QueryParams{
		TenantID: "tenant-alpha",
		Level:    "error",
		Limit:    20,
	})
	if err != nil {
		t.Fatalf("QueryLogs failed: %v", err)
	}
	if !res.LokiConnected || res.SourceMode != "loki_alloy" {
		t.Fatalf("expected loki_alloy connected mode, got %+v", res)
	}
	if len(res.Entries) != 1 {
		t.Fatalf("expected 1 entry, got %d", len(res.Entries))
	}
	if strings.Contains(res.Entries[0].Message, "supersecrettoken123") {
		t.Fatalf("expected bearer token redacted, got: %s", res.Entries[0].Message)
	}
	if !strings.Contains(res.Entries[0].Message, "[REDACTED]") {
		t.Fatalf("expected [REDACTED] marker, got: %s", res.Entries[0].Message)
	}
}

func TestClient_QueryLogs_TraefikFallbackWhenLokiOffline(t *testing.T) {
	tmpDir := t.TempDir()
	logPath := filepath.Join(tmpDir, "access.log")

	now := time.Now().UTC().Format(time.RFC3339Nano)
	sample := `{"StartUTC":"` + now + `","RequestHost":"toko.stackbyte.id","RequestMethod":"GET","RequestPath":"/artikel/promo?token=abc123","DownstreamStatus":502,"Duration":18500000,"RouterName":"tenant-toko@file","ServiceName":"tenant-toko@docker"}` + "\n"
	if err := os.WriteFile(logPath, []byte(sample), 0600); err != nil {
		t.Fatalf("write temp log failed: %v", err)
	}

	// Empty Loki URL forces immediate fallback to Traefik file without waiting on dial
	client := NewClient("", logPath, time.Second)
	res, err := client.QueryLogs(context.Background(), QueryParams{
		Level: "error",
		Limit: 10,
	})
	if err != nil {
		t.Fatalf("fallback QueryLogs failed: %v", err)
	}
	if res.LokiConnected || res.SourceMode != "traefik_file_fallback" {
		t.Fatalf("expected traefik_file_fallback, got %+v", res)
	}
	if len(res.Entries) != 1 || res.Entries[0].StatusCode != 502 {
		t.Fatalf("expected 1 502 fallback entry, got %+v", res.Entries)
	}
	if strings.Contains(res.Entries[0].Message, "abc123") {
		t.Fatalf("expected token query redacted in fallback message: %s", res.Entries[0].Message)
	}
}
