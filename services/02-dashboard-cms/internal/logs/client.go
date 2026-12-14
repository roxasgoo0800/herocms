package logs

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"
)

// QueryParams represents interactive log filter options forwarded from the Dashboard UI.
type QueryParams struct {
	TenantID  string
	Service   string
	Container string
	Source    string
	Level     string
	Search    string
	Timeframe string
	Limit     int
}

// LogEntry mirrors a normalized log event returned by services/08-logs.
type LogEntry struct {
	ID         string            `json:"id"`
	Timestamp  string            `json:"timestamp"`
	Source     string            `json:"source"`
	Level      string            `json:"level"`
	Service    string            `json:"service"`
	Container  string            `json:"container,omitempty"`
	TenantID   string            `json:"tenantId,omitempty"`
	SiteID     string            `json:"siteId,omitempty"`
	Host       string            `json:"host,omitempty"`
	Method     string            `json:"method,omitempty"`
	Path       string            `json:"path,omitempty"`
	StatusCode int               `json:"statusCode,omitempty"`
	LatencyMs  float64           `json:"latencyMs,omitempty"`
	Message    string            `json:"message"`
	Labels     map[string]string `json:"labels,omitempty"`
}

// QueryResponse wraps 08-logs results plus gateway connectivity state.
type QueryResponse struct {
	Entries          []LogEntry `json:"entries"`
	Total            int        `json:"total"`
	LokiConnected    bool       `json:"lokiConnected"`
	GatewayConnected bool       `json:"gatewayConnected"`
	SourceMode       string     `json:"sourceMode"`
	QueryRange       string     `json:"queryRange"`
	LogQL            string     `json:"logql,omitempty"`
}

// LabelsSummary enumerates available filter facets discovered in Loki/Alloy.
type LabelsSummary struct {
	GatewayConnected bool     `json:"gatewayConnected"`
	LokiConnected    bool     `json:"lokiConnected"`
	Containers       []string `json:"containers"`
	Services         []string `json:"services"`
	Sources          []string `json:"sources"`
	Levels           []string `json:"levels"`
}

// Client queries the 08-logs Go Log Gateway over internal HTTP.
type Client struct {
	baseURL        string
	internalSecret string
	httpClient     *http.Client
}

// NewClient initializes a 08-logs gateway client.
func NewClient(baseURL, internalSecret string) *Client {
	return &Client{
		baseURL:        strings.TrimRight(strings.TrimSpace(baseURL), "/"),
		internalSecret: strings.TrimSpace(internalSecret),
		httpClient:     &http.Client{Timeout: 6 * time.Second},
	}
}

// Query calls GET /api/v1/logs/query on 08-logs and degrades gracefully if offline.
func (c *Client) Query(ctx context.Context, p QueryParams) (*QueryResponse, int, error) {
	if p.Limit <= 0 || p.Limit > 500 {
		p.Limit = 100
	}
	if strings.TrimSpace(p.Timeframe) == "" {
		p.Timeframe = "24h"
	}

	if c.baseURL == "" {
		return offlineQueryResponse(p.Timeframe), http.StatusOK, nil
	}

	u, err := url.Parse(c.baseURL + "/api/v1/logs/query")
	if err != nil {
		return nil, http.StatusInternalServerError, err
	}
	q := u.Query()
	setIfNotEmpty(q, "tenant_id", p.TenantID)
	setIfNotEmpty(q, "service", p.Service)
	setIfNotEmpty(q, "container", p.Container)
	setIfNotEmpty(q, "source", p.Source)
	setIfNotEmpty(q, "level", p.Level)
	setIfNotEmpty(q, "search", p.Search)
	setIfNotEmpty(q, "timeframe", p.Timeframe)
	q.Set("limit", strconv.Itoa(p.Limit))
	u.RawQuery = q.Encode()

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, u.String(), nil)
	if err != nil {
		return nil, http.StatusInternalServerError, err
	}
	if c.internalSecret != "" {
		req.Header.Set("X-HeroCMS-Internal-Secret", c.internalSecret)
	}

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return offlineQueryResponse(p.Timeframe), http.StatusOK, nil
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(io.LimitReader(resp.Body, 4<<20))
	if err != nil {
		return offlineQueryResponse(p.Timeframe), http.StatusOK, nil
	}

	if resp.StatusCode == http.StatusBadRequest {
		var errBody map[string]string
		_ = json.Unmarshal(body, &errBody)
		return nil, http.StatusBadRequest, fmt.Errorf("%s", errBody["error"])
	}
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return offlineQueryResponse(p.Timeframe), http.StatusOK, nil
	}

	var parsed QueryResponse
	if err := json.Unmarshal(body, &parsed); err != nil {
		return offlineQueryResponse(p.Timeframe), http.StatusOK, nil
	}
	parsed.GatewayConnected = true
	if parsed.Entries == nil {
		parsed.Entries = []LogEntry{}
	}
	return &parsed, http.StatusOK, nil
}

// Labels calls GET /api/v1/logs/labels on 08-logs.
func (c *Client) Labels(ctx context.Context) *LabelsSummary {
	fallback := &LabelsSummary{
		GatewayConnected: false,
		LokiConnected:    false,
		Containers:       []string{},
		Services:         []string{},
		Sources:          []string{"container", "traefik"},
		Levels:           []string{"error", "warn", "info", "debug"},
	}
	if c.baseURL == "" {
		return fallback
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.baseURL+"/api/v1/logs/labels", nil)
	if err != nil {
		return fallback
	}
	if c.internalSecret != "" {
		req.Header.Set("X-HeroCMS-Internal-Secret", c.internalSecret)
	}

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return fallback
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return fallback
	}

	var parsed LabelsSummary
	if err := json.NewDecoder(io.LimitReader(resp.Body, 1<<20)).Decode(&parsed); err != nil {
		return fallback
	}
	parsed.GatewayConnected = true
	return &parsed
}

func offlineQueryResponse(tf string) *QueryResponse {
	return &QueryResponse{
		Entries:          []LogEntry{},
		Total:            0,
		LokiConnected:    false,
		GatewayConnected: false,
		SourceMode:       "offline_degraded",
		QueryRange:       tf,
	}
}

func setIfNotEmpty(q url.Values, key, val string) {
	if trimmed := strings.TrimSpace(val); trimmed != "" {
		q.Set(key, trimmed)
	}
}
