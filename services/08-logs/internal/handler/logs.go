package handler

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/cloudcms/herocms-logs/internal/loki"
)

// LogsHandler handles HTTP API requests for centralized log queries and labels.
type LogsHandler struct {
	lokiClient *loki.Client
}

// NewLogsHandler instantiates LogsHandler with a Loki client.
func NewLogsHandler(client *loki.Client) *LogsHandler {
	return &LogsHandler{lokiClient: client}
}

// Healthz reports gateway process liveness.
func (h *LogsHandler) Healthz(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]interface{}{
		"status":  "ok",
		"service": "herocms-logs-gateway",
	})
}

// Readyz reports both gateway liveness and upstream Loki connectivity.
func (h *LogsHandler) Readyz(w http.ResponseWriter, r *http.Request) {
	lokiUp := h.lokiClient.Ready(r.Context())
	writeJSON(w, http.StatusOK, map[string]interface{}{
		"status":         "ready",
		"service":        "herocms-logs-gateway",
		"loki_connected": lokiUp,
	})
}

// QueryLogs handles GET /api/v1/logs/query with validated LogQL parameters.
func (h *LogsHandler) QueryLogs(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	limit := 100
	if rawLimit := strings.TrimSpace(q.Get("limit")); rawLimit != "" {
		parsed, err := strconv.Atoi(rawLimit)
		if err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{
				"error": "invalid limit parameter",
			})
			return
		}
		limit = parsed
	}

	since := parseSinceWindow(q.Get("timeframe"))

	params := loki.QueryParams{
		TenantID:  q.Get("tenant_id"),
		SiteID:    q.Get("site_id"),
		Service:   q.Get("service"),
		Container: q.Get("container"),
		Source:    q.Get("source"),
		Level:     q.Get("level"),
		Search:    q.Get("search"),
		Since:     since,
		Limit:     limit,
	}

	result, err := h.lokiClient.QueryLogs(r.Context(), params)
	if err != nil {
		if errors.Is(err, loki.ErrInvalidQueryParam) {
			writeJSON(w, http.StatusBadRequest, map[string]string{
				"error": err.Error(),
			})
			return
		}
		writeJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "failed to query centralized logs",
		})
		return
	}

	writeJSON(w, http.StatusOK, result)
}

// GetLabels handles GET /api/v1/logs/labels for UI dropdown filters.
func (h *LogsHandler) GetLabels(w http.ResponseWriter, r *http.Request) {
	summary := h.lokiClient.Labels(r.Context())
	writeJSON(w, http.StatusOK, summary)
}

func parseSinceWindow(tf string) time.Duration {
	switch strings.ToLower(strings.TrimSpace(tf)) {
	case "15m":
		return 15 * time.Minute
	case "1h":
		return time.Hour
	case "6h":
		return 6 * time.Hour
	case "7d":
		return 7 * 24 * time.Hour
	case "24h", "":
		return 24 * time.Hour
	default:
		if d, err := time.ParseDuration(tf); err == nil && d > 0 {
			return d
		}
		return 24 * time.Hour
	}
}

func writeJSON(w http.ResponseWriter, status int, payload interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}
