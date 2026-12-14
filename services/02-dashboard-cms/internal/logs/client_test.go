package logs

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestLogsClient_QueryAndLabels(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("X-HeroCMS-Internal-Secret") != "secret-key" {
			w.WriteHeader(http.StatusForbidden)
			return
		}
		switch r.URL.Path {
		case "/api/v1/logs/query":
			_ = json.NewEncoder(w).Encode(map[string]interface{}{
				"entries": []map[string]interface{}{
					{
						"id":        "1",
						"timestamp": "2026-12-14T07:00:00Z",
						"source":    "container",
						"level":     "info",
						"service":   "02-dashboard-cms",
						"container": "herocms_dashboard_cms",
						"message":   "Server listening on :8085",
					},
				},
				"total":         1,
				"lokiConnected": true,
				"sourceMode":    "loki_alloy",
				"logql":         `{cluster="herocms-prod"}`,
			})
		case "/api/v1/logs/labels":
			_ = json.NewEncoder(w).Encode(map[string]interface{}{
				"lokiConnected": true,
				"containers":    []string{"herocms_dashboard_cms", "herocms_traefik"},
				"services":      []string{"dashboard-cms", "traefik"},
				"sources":       []string{"container", "traefik"},
				"levels":        []string{"info", "warn", "error"},
			})
		default:
			w.WriteHeader(http.StatusNotFound)
		}
	}))
	defer srv.Close()

	client := NewClient(srv.URL, "secret-key")
	res, status, err := client.Query(context.Background(), QueryParams{
		Source:    "container",
		Timeframe: "1h",
		Limit:     50,
	})
	if err != nil || status != http.StatusOK {
		t.Fatalf("expected 200 OK, got status=%d err=%v", status, err)
	}
	if !res.GatewayConnected || !res.LokiConnected || len(res.Entries) != 1 {
		t.Fatalf("unexpected query response: %+v", res)
	}

	labels := client.Labels(context.Background())
	if !labels.GatewayConnected || len(labels.Containers) != 2 {
		t.Fatalf("unexpected labels summary: %+v", labels)
	}
}

func TestLogsClient_OfflineDegradesGracefully(t *testing.T) {
	client := NewClient("", "")
	res, status, err := client.Query(context.Background(), QueryParams{Timeframe: "24h"})
	if err != nil || status != http.StatusOK {
		t.Fatalf("expected graceful offline response, got status=%d err=%v", status, err)
	}
	if res.GatewayConnected || res.SourceMode != "offline_degraded" {
		t.Fatalf("expected offline_degraded mode, got %+v", res)
	}
}
