package loki

import (
	"bufio"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"time"
)

var (
	// ErrInvalidQueryParam signals malformed or potentially unsafe LogQL query parameters.
	ErrInvalidQueryParam = errors.New("invalid log query parameter")

	safeLabelValueRe = regexp.MustCompile(`^[a-zA-Z0-9_.\-/:*]+$`)
	sensitiveTokenRe = regexp.MustCompile(`(?i)(bearer\s+|token=|password=|secret=)[a-zA-Z0-9._\-+/=]+`)
)

// QueryParams defines safe filters for LogQL queries and fallback file inspection.
type QueryParams struct {
	TenantID  string
	SiteID    string
	Service   string
	Container string
	Source    string // "all", "container", "traefik"
	Level     string // "all", "error", "warn", "info", "debug"
	Search    string
	Since     time.Duration
	Limit     int
}

// LogEntry represents an enriched, normalized log line ready for dashboard presentation.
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

// QueryResult wraps log entries with engine status metadata.
type QueryResult struct {
	Entries       []LogEntry `json:"entries"`
	Total         int        `json:"total"`
	LokiConnected bool       `json:"lokiConnected"`
	SourceMode    string     `json:"sourceMode"` // "loki_alloy" or "traefik_file_fallback"
	QueryRange    string     `json:"queryRange"`
	LogQL         string     `json:"logql,omitempty"`
}

// LabelsSummary enumerates discovered Loki stream labels for interactive dropdowns.
type LabelsSummary struct {
	LokiConnected bool     `json:"lokiConnected"`
	Containers    []string `json:"containers"`
	Services      []string `json:"services"`
	Sources       []string `json:"sources"`
	Levels        []string `json:"levels"`
}

// Client talks to Grafana Loki HTTP API with graceful Traefik JSON access-log fallback.
type Client struct {
	baseURL              string
	traefikAccessLogPath string
	httpClient           *http.Client
}

// NewClient initializes a Loki client bound to a base URL and optional Traefik log fallback path.
func NewClient(baseURL, traefikAccessLogPath string, timeout time.Duration) *Client {
	if timeout <= 0 {
		timeout = 8 * time.Second
	}
	return &Client{
		baseURL:              strings.TrimRight(baseURL, "/"),
		traefikAccessLogPath: strings.TrimSpace(traefikAccessLogPath),
		httpClient:           &http.Client{Timeout: timeout},
	}
}

// Ready checks whether Loki responds OK on /ready.
func (c *Client) Ready(ctx context.Context) bool {
	if c.baseURL == "" {
		return false
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.baseURL+"/ready", nil)
	if err != nil {
		return false
	}
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return false
	}
	defer resp.Body.Close()
	return resp.StatusCode >= 200 && resp.StatusCode < 300
}

// ValidateAndNormalize validates QueryParams to block LogQL injection and DoS limits.
func ValidateAndNormalize(p QueryParams) (QueryParams, error) {
	if len(p.Search) > 256 {
		return p, fmt.Errorf("%w: search exceeds 256 chars", ErrInvalidQueryParam)
	}
	if strings.ContainsAny(p.Search, "\r\n") {
		return p, fmt.Errorf("%w: search contains newline", ErrInvalidQueryParam)
	}

	checks := []struct {
		name string
		val  string
	}{
		{"tenant_id", p.TenantID},
		{"site_id", p.SiteID},
		{"service", p.Service},
		{"container", p.Container},
		{"source", p.Source},
		{"level", p.Level},
	}
	for _, chk := range checks {
		v := strings.TrimSpace(chk.val)
		if v == "" || v == "all" {
			continue
		}
		if len(v) > 128 || !safeLabelValueRe.MatchString(v) {
			return p, fmt.Errorf("%w: unsafe %s", ErrInvalidQueryParam, chk.name)
		}
	}

	if p.Limit <= 0 {
		p.Limit = 100
	} else if p.Limit > 500 {
		return p, fmt.Errorf("%w: limit cannot exceed 500", ErrInvalidQueryParam)
	}
	if p.Since <= 0 {
		p.Since = 24 * time.Hour
	} else if p.Since > 7*24*time.Hour {
		p.Since = 7 * 24 * time.Hour
	}
	return p, nil
}

// BuildLogQL builds a safe LogQL selector + literal line filter expression.
func BuildLogQL(p QueryParams) string {
	selectors := []string{`cluster="herocms-prod"`}

	if v := strings.TrimSpace(p.TenantID); v != "" && v != "all" {
		selectors = append(selectors, fmt.Sprintf(`tenant_id=%q`, v))
	}
	if v := strings.TrimSpace(p.SiteID); v != "" && v != "all" {
		selectors = append(selectors, fmt.Sprintf(`site_id=%q`, v))
	}
	if v := strings.TrimSpace(p.Service); v != "" && v != "all" {
		selectors = append(selectors, fmt.Sprintf(`service=%q`, v))
	}
	if v := strings.TrimSpace(p.Container); v != "" && v != "all" {
		selectors = append(selectors, fmt.Sprintf(`container=%q`, v))
	}
	if v := strings.TrimSpace(p.Source); v != "" && v != "all" {
		selectors = append(selectors, fmt.Sprintf(`source=%q`, v))
	}
	if v := strings.TrimSpace(p.Level); v != "" && v != "all" {
		selectors = append(selectors, fmt.Sprintf(`level=%q`, strings.ToLower(v)))
	}

	expr := "{" + strings.Join(selectors, ",") + "}"
	if search := strings.TrimSpace(p.Search); search != "" {
		// Using %q safely escapes quotes and backslashes for LogQL line filter |=
		expr += " |= " + fmt.Sprintf("%q", search)
	}
	return expr
}

// QueryLogs fetches logs from Loki /loki/api/v1/query_range, falling back cleanly if Loki is offline.
func (c *Client) QueryLogs(ctx context.Context, raw QueryParams) (*QueryResult, error) {
	p, err := ValidateAndNormalize(raw)
	if err != nil {
		return nil, err
	}

	logql := BuildLogQL(p)
	now := time.Now().UTC()
	start := now.Add(-p.Since)

	if c.baseURL != "" {
		entries, lokiErr := c.queryLokiRange(ctx, logql, start, now, p.Limit)
		if lokiErr == nil {
			return &QueryResult{
				Entries:       entries,
				Total:         len(entries),
				LokiConnected: true,
				SourceMode:    "loki_alloy",
				QueryRange:    p.Since.String(),
				LogQL:         logql,
			}, nil
		}
	}

	fallbackEntries := c.readTraefikFallback(p, start)
	return &QueryResult{
		Entries:       fallbackEntries,
		Total:         len(fallbackEntries),
		LokiConnected: false,
		SourceMode:    "traefik_file_fallback",
		QueryRange:    p.Since.String(),
		LogQL:         logql,
	}, nil
}

// Labels returns available label values from Loki for interactive UI filtering.
func (c *Client) Labels(ctx context.Context) *LabelsSummary {
	summary := &LabelsSummary{
		LokiConnected: false,
		Containers:    []string{},
		Services:      []string{},
		Sources:       []string{"container", "traefik"},
		Levels:        []string{"error", "warn", "info", "debug"},
	}
	if c.baseURL == "" || !c.Ready(ctx) {
		return summary
	}

	summary.LokiConnected = true
	if vals, err := c.fetchLabelValues(ctx, "container"); err == nil && len(vals) > 0 {
		summary.Containers = vals
	}
	if vals, err := c.fetchLabelValues(ctx, "service"); err == nil && len(vals) > 0 {
		summary.Services = vals
	}
	if vals, err := c.fetchLabelValues(ctx, "source"); err == nil && len(vals) > 0 {
		summary.Sources = vals
	}
	if vals, err := c.fetchLabelValues(ctx, "level"); err == nil && len(vals) > 0 {
		summary.Levels = vals
	}
	return summary
}

type lokiQueryRangeResponse struct {
	Status string `json:"status"`
	Data   struct {
		ResultType string `json:"resultType"`
		Result     []struct {
			Stream map[string]string `json:"stream"`
			Values [][2]string       `json:"values"`
		} `json:"result"`
	} `json:"data"`
}

func (c *Client) queryLokiRange(ctx context.Context, logql string, start, end time.Time, limit int) ([]LogEntry, error) {
	u, err := url.Parse(c.baseURL + "/loki/api/v1/query_range")
	if err != nil {
		return nil, err
	}
	q := u.Query()
	q.Set("query", logql)
	q.Set("start", strconv.FormatInt(start.UnixNano(), 10))
	q.Set("end", strconv.FormatInt(end.UnixNano(), 10))
	q.Set("limit", strconv.Itoa(limit))
	q.Set("direction", "BACKWARD")
	u.RawQuery = q.Encode()

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, u.String(), nil)
	if err != nil {
		return nil, err
	}
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return nil, fmt.Errorf("loki status %d", resp.StatusCode)
	}

	body, err := io.ReadAll(io.LimitReader(resp.Body, 4<<20))
	if err != nil {
		return nil, err
	}

	var parsed lokiQueryRangeResponse
	if err := json.Unmarshal(body, &parsed); err != nil {
		return nil, err
	}

	entries := make([]LogEntry, 0, limit)
	idx := 0
	for _, stream := range parsed.Data.Result {
		labels := stream.Stream
		for _, pair := range stream.Values {
			idx++
			ns, _ := strconv.ParseInt(pair[0], 10, 64)
			ts := time.Unix(0, ns).UTC().Format(time.RFC3339Nano)
			entry := normalizeLokiLine(idx, ts, pair[1], labels)
			entries = append(entries, entry)
		}
	}

	sort.Slice(entries, func(i, j int) bool {
		return entries[i].Timestamp > entries[j].Timestamp
	})
	if len(entries) > limit {
		entries = entries[:limit]
	}
	return entries, nil
}

func normalizeLokiLine(seq int, ts, rawLine string, labels map[string]string) LogEntry {
	entry := LogEntry{
		ID:        fmt.Sprintf("loki_%s_%d", ts, seq),
		Timestamp: ts,
		Source:    firstNonEmpty(labels["source"], "container"),
		Level:     firstNonEmpty(strings.ToLower(labels["level"]), "info"),
		Service:   firstNonEmpty(labels["service"], labels["job"], "herocms"),
		Container: labels["container"],
		TenantID:  labels["tenant_id"],
		SiteID:    labels["site_id"],
		Host:      labels["host"],
		Method:    labels["method"],
		Path:      labels["path"],
		Message:   redactSensitive(strings.TrimSpace(rawLine)),
		Labels:    labels,
	}

	if s := labels["status"]; s != "" {
		if code, err := strconv.Atoi(s); err == nil {
			entry.StatusCode = code
		}
	}
	if d := labels["duration_ns"]; d != "" {
		if ns, err := strconv.ParseFloat(d, 64); err == nil {
			entry.LatencyMs = float64(int((ns/1e6)*100)) / 100
		}
	}

	// If line is Traefik JSON access log, enrich structured fields nicely
	if strings.HasPrefix(entry.Message, "{") {
		var tj traefikAccessRecord
		if err := json.Unmarshal([]byte(entry.Message), &tj); err == nil && (tj.RequestMethod != "" || tj.DownstreamStatus > 0) {
			if entry.Host == "" {
				entry.Host = tj.RequestHost
			}
			if entry.Method == "" {
				entry.Method = tj.RequestMethod
			}
			if entry.Path == "" {
				entry.Path = tj.RequestPath
			}
			if entry.StatusCode == 0 {
				entry.StatusCode = tj.DownstreamStatus
			}
			if entry.LatencyMs == 0 && tj.Duration > 0 {
				entry.LatencyMs = float64(int((float64(tj.Duration)/1e6)*100)) / 100
			}
			entry.Message = fmt.Sprintf("[%d] %s %s%s (%.2fms)",
				tj.DownstreamStatus, tj.RequestMethod, tj.RequestHost, redactSensitive(tj.RequestPath), entry.LatencyMs)
		}
	}

	return entry
}

type lokiLabelValuesResponse struct {
	Status string   `json:"status"`
	Data   []string `json:"data"`
}

func (c *Client) fetchLabelValues(ctx context.Context, label string) ([]string, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.baseURL+"/loki/api/v1/label/"+url.PathEscape(label)+"/values", nil)
	if err != nil {
		return nil, err
	}
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return nil, fmt.Errorf("status %d", resp.StatusCode)
	}
	var parsed lokiLabelValuesResponse
	if err := json.NewDecoder(io.LimitReader(resp.Body, 1<<20)).Decode(&parsed); err != nil {
		return nil, err
	}
	return parsed.Data, nil
}

type traefikAccessRecord struct {
	StartUTC         string `json:"StartUTC"`
	RequestHost      string `json:"RequestHost"`
	RequestMethod    string `json:"RequestMethod"`
	RequestPath      string `json:"RequestPath"`
	DownstreamStatus int    `json:"DownstreamStatus"`
	Duration         int64  `json:"Duration"`
	RouterName       string `json:"RouterName"`
	ServiceName      string `json:"ServiceName"`
}

func (c *Client) readTraefikFallback(p QueryParams, sinceTime time.Time) []LogEntry {
	if c.traefikAccessLogPath == "" {
		return []LogEntry{}
	}
	if p.Source != "" && p.Source != "all" && p.Source != "traefik" {
		return []LogEntry{}
	}

	f, err := os.Open(c.traefikAccessLogPath)
	if err != nil {
		return []LogEntry{}
	}
	defer f.Close()

	scanner := bufio.NewScanner(f)
	scanner.Buffer(make([]byte, 0, 64*1024), 1024*1024)

	var matched []LogEntry
	seq := 0
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" {
			continue
		}
		var rec traefikAccessRecord
		if err := json.Unmarshal([]byte(line), &rec); err != nil {
			continue
		}
		ts := time.Now().UTC()
		if rec.StartUTC != "" {
			if parsed, err := time.Parse(time.RFC3339Nano, rec.StartUTC); err == nil {
				ts = parsed.UTC()
			}
		}
		if ts.Before(sinceTime) {
			continue
		}

		level := "info"
		if rec.DownstreamStatus >= 500 || rec.DownstreamStatus == 0 {
			level = "error"
		} else if rec.DownstreamStatus >= 400 {
			level = "warn"
		}

		if p.Level != "" && p.Level != "all" && !strings.EqualFold(p.Level, level) {
			continue
		}
		if p.Service != "" && p.Service != "all" && !strings.Contains(strings.ToLower(rec.ServiceName), strings.ToLower(p.Service)) {
			continue
		}

		latencyMs := float64(int((float64(rec.Duration)/1e6)*100)) / 100
		msg := fmt.Sprintf("[%d] %s %s%s (%.2fms)",
			rec.DownstreamStatus, rec.RequestMethod, rec.RequestHost, redactSensitive(rec.RequestPath), latencyMs)

		if p.Search != "" {
			needle := strings.ToLower(p.Search)
			if !strings.Contains(strings.ToLower(msg), needle) &&
				!strings.Contains(strings.ToLower(rec.RouterName), needle) &&
				!strings.Contains(strings.ToLower(rec.ServiceName), needle) {
				continue
			}
		}

		seq++
		matched = append(matched, LogEntry{
			ID:         fmt.Sprintf("traefik_fb_%d", seq),
			Timestamp:  ts.Format(time.RFC3339),
			Source:     "traefik",
			Level:      level,
			Service:    firstNonEmpty(rec.ServiceName, "traefik"),
			Host:       rec.RequestHost,
			Method:     rec.RequestMethod,
			Path:       redactSensitive(rec.RequestPath),
			StatusCode: rec.DownstreamStatus,
			LatencyMs:  latencyMs,
			Message:    msg,
		})
	}

	// Reverse chronological order and apply limit
	for i, j := 0, len(matched)-1; i < j; i, j = i+1, j-1 {
		matched[i], matched[j] = matched[j], matched[i]
	}
	if len(matched) > p.Limit {
		matched = matched[:p.Limit]
	}
	return matched
}

func redactSensitive(s string) string {
	return sensitiveTokenRe.ReplaceAllString(s, "${1}[REDACTED]")
}

func firstNonEmpty(vals ...string) string {
	for _, v := range vals {
		if strings.TrimSpace(v) != "" {
			return v
		}
	}
	return ""
}
