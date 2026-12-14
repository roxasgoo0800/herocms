package traefik

import (
	"bufio"
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"math"
	"net/http"
	"os"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

var hostRuleRegex = regexp.MustCompile("Host\\(`([^`]+)`\\)")

// Client queries Traefik v3 REST API, Prometheus /metrics endpoint, and JSON access logs.
type Client struct {
	apiURL        string
	metricsURL    string
	accessLogPath string
	httpClient    *http.Client
}

// NewClient creates a Traefik telemetry client with a short timeout for non-blocking dashboard reads.
func NewClient(apiURL, metricsURL, accessLogPath string) *Client {
	return &Client{
		apiURL:        strings.TrimRight(strings.TrimSpace(apiURL), "/"),
		metricsURL:    strings.TrimSpace(metricsURL),
		accessLogPath: strings.TrimSpace(accessLogPath),
		httpClient: &http.Client{
			Timeout: 3 * time.Second,
		},
	}
}

// VersionInfo represents Traefik /api/version payload.
type VersionInfo struct {
	Version  string `json:"Version"`
	Codename string `json:"Codename"`
}

// OverviewSection represents counters inside /api/overview.
type OverviewSection struct {
	Routers     OverviewCounts `json:"routers"`
	Services    OverviewCounts `json:"services"`
	Middlewares OverviewCounts `json:"middlewares"`
}

// OverviewCounts holds total/warning/error counts from Traefik overview.
type OverviewCounts struct {
	Total    int `json:"total"`
	Warnings int `json:"warnings"`
	Errors   int `json:"errors"`
}

// Overview represents Traefik /api/overview payload.
type Overview struct {
	HTTP      OverviewSection `json:"http"`
	Providers []string        `json:"providers"`
}

// HTTPRouter represents a single router returned by /api/http/routers.
type HTTPRouter struct {
	Name        string                 `json:"name"`
	Provider    string                 `json:"provider"`
	Rule        string                 `json:"rule"`
	Service     string                 `json:"service"`
	Status      string                 `json:"status"`
	EntryPoints []string               `json:"entryPoints"`
	Middlewares []string               `json:"middlewares"`
	TLS         map[string]interface{} `json:"tls,omitempty"`
	Using       []string               `json:"using,omitempty"`
}

// HTTPService represents a single service returned by /api/http/services.
type HTTPService struct {
	Name         string            `json:"name"`
	Provider     string            `json:"provider"`
	Status       string            `json:"status"`
	ServerStatus map[string]string `json:"serverStatus,omitempty"`
}

// StatusCounts holds HTTP status class totals.
type StatusCounts struct {
	Total int64
	C2xx  int64
	C3xx  int64
	C4xx  int64
	C5xx  int64
	C429  int64
}

// RouterMetrics aggregates Prometheus metrics for a single Traefik router.
type RouterMetrics struct {
	Router          string
	Status          StatusCounts
	RequestBytes    float64
	ResponseBytes   float64
	DurationSumSec  float64
	DurationCount   float64
	Buckets         map[float64]float64 // le -> cumulative count
	OpenConnections float64
	Protocols       map[string]int64
	Methods         map[string]int64
}

// PrometheusStats holds parsed Traefik Prometheus metrics globally and per router.
type PrometheusStats struct {
	Available       bool
	GlobalStatus    StatusCounts
	TotalReqBytes   float64
	TotalRespBytes  float64
	GlobalDurSum    float64
	GlobalDurCount  float64
	GlobalBuckets   map[float64]float64
	OpenConnections float64
	Routers         map[string]*RouterMetrics
	EntryPoints     map[string]int64
	Protocols       map[string]int64
	TLSCertsCount   int
	MinCertDaysLeft int
}

// AccessLogEntry represents a parsed Traefik v3 JSON access log line.
type AccessLogEntry struct {
	Timestamp       time.Time
	ClientHost      string
	RequestHost     string
	RequestMethod   string
	RequestPath     string
	RequestProtocol string
	DownstreamStatus int
	DownstreamSize  int64
	DurationMs      float64
	RouterName      string
	ServiceName     string
	UserAgent       string
	Referer         string
	AcceptEncoding  string
	Origin          string
}

// Snapshot bundles live Traefik API, Prometheus, and Access Log telemetry.
type Snapshot struct {
	APIConnected        bool
	PrometheusConnected bool
	AccessLogConnected  bool
	Version             string
	Overview            *Overview
	Routers             []HTTPRouter
	Services            []HTTPService
	Metrics             *PrometheusStats
	AccessLogs          []AccessLogEntry
	CollectedAt         time.Time
}

// FetchSnapshot queries Traefik API, Prometheus metrics, and access logs concurrently.
func (c *Client) FetchSnapshot(ctx context.Context) *Snapshot {
	snap := &Snapshot{
		CollectedAt: time.Now().UTC(),
		Metrics:     newPrometheusStats(),
	}
	if c == nil {
		return snap
	}

	var wg sync.WaitGroup
	var mu sync.Mutex

	// 1. Traefik REST API
	if c.apiURL != "" {
		wg.Add(1)
		go func() {
			defer wg.Done()
			var ver VersionInfo
			if err := c.getJSON(ctx, c.apiURL+"/api/version", &ver); err == nil {
				mu.Lock()
				snap.APIConnected = true
				snap.Version = ver.Version
				mu.Unlock()
			}

			var ov Overview
			if err := c.getJSON(ctx, c.apiURL+"/api/overview", &ov); err == nil {
				mu.Lock()
				snap.APIConnected = true
				snap.Overview = &ov
				mu.Unlock()
			}

			var routers []HTTPRouter
			if err := c.getJSON(ctx, c.apiURL+"/api/http/routers?per_page=500", &routers); err == nil {
				mu.Lock()
				snap.APIConnected = true
				snap.Routers = routers
				mu.Unlock()
			}

			var services []HTTPService
			if err := c.getJSON(ctx, c.apiURL+"/api/http/services?per_page=500", &services); err == nil {
				mu.Lock()
				snap.APIConnected = true
				snap.Services = services
				mu.Unlock()
			}
		}()
	}

	// 2. Traefik Prometheus Metrics
	if c.metricsURL != "" {
		wg.Add(1)
		go func() {
			defer wg.Done()
			body, err := c.getText(ctx, c.metricsURL)
			if err == nil && body != "" {
				parsed := ParsePrometheusMetrics(body)
				mu.Lock()
				snap.PrometheusConnected = true
				snap.Metrics = parsed
				mu.Unlock()
			}
		}()
	}

	// 3. Traefik JSON Access Log
	if c.accessLogPath != "" {
		wg.Add(1)
		go func() {
			defer wg.Done()
			entries, ok := ReadRecentAccessLogs(c.accessLogPath, 2500)
			if ok {
				mu.Lock()
				snap.AccessLogConnected = true
				snap.AccessLogs = entries
				mu.Unlock()
			}
		}()
	}

	wg.Wait()
	return snap
}

func (c *Client) getJSON(ctx context.Context, targetURL string, out interface{}) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, targetURL, nil)
	if err != nil {
		return err
	}
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("traefik returned HTTP %d", resp.StatusCode)
	}
	return json.NewDecoder(io.LimitReader(resp.Body, 4*1024*1024)).Decode(out)
}

func (c *Client) getText(ctx context.Context, targetURL string) (string, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, targetURL, nil)
	if err != nil {
		return "", err
	}
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return "", fmt.Errorf("traefik metrics returned HTTP %d", resp.StatusCode)
	}
	b, err := io.ReadAll(io.LimitReader(resp.Body, 8*1024*1024))
	if err != nil {
		return "", err
	}
	return string(b), nil
}

func newPrometheusStats() *PrometheusStats {
	return &PrometheusStats{
		GlobalBuckets:   make(map[float64]float64),
		Routers:         make(map[string]*RouterMetrics),
		EntryPoints:     make(map[string]int64),
		Protocols:       make(map[string]int64),
		MinCertDaysLeft: -1,
	}
}

func getOrCreateRouter(s *PrometheusStats, name string) *RouterMetrics {
	rm, ok := s.Routers[name]
	if !ok {
		rm = &RouterMetrics{
			Router:    name,
			Buckets:   make(map[float64]float64),
			Protocols: make(map[string]int64),
			Methods:   make(map[string]int64),
		}
		s.Routers[name] = rm
	}
	return rm
}

// ParsePrometheusMetrics parses Traefik v3 Prometheus exposition text into structured stats.
func ParsePrometheusMetrics(raw string) *PrometheusStats {
	stats := newPrometheusStats()
	stats.Available = true

	var serviceStatus StatusCounts
	var serviceReqBytes, serviceRespBytes float64
	var serviceDurSum, serviceDurCount float64
	serviceBuckets := make(map[float64]float64)

	var epStatus StatusCounts
	nowSec := float64(time.Now().Unix())

	scanner := bufio.NewScanner(strings.NewReader(raw))
	scanner.Buffer(make([]byte, 64*1024), 1024*1024)

	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}

		name, labels, val, ok := parsePrometheusSample(line)
		if !ok {
			continue
		}

		routerName := labels["router"]
		codeStr := labels["code"]
		proto := labels["protocol"]
		method := labels["method"]
		entrypoint := labels["entrypoint"]

		switch name {
		case "traefik_router_requests_total":
			count := int64(math.Round(val))
			addStatusCount(&stats.GlobalStatus, codeStr, count)
			if proto != "" {
				stats.Protocols[proto] += count
			}
			if routerName != "" {
				rm := getOrCreateRouter(stats, routerName)
				addStatusCount(&rm.Status, codeStr, count)
				if proto != "" {
					rm.Protocols[proto] += count
				}
				if method != "" {
					rm.Methods[method] += count
				}
			}

		case "traefik_service_requests_total":
			addStatusCount(&serviceStatus, codeStr, int64(math.Round(val)))

		case "traefik_entrypoint_requests_total":
			count := int64(math.Round(val))
			addStatusCount(&epStatus, codeStr, count)
			if entrypoint != "" {
				stats.EntryPoints[entrypoint] += count
			}

		case "traefik_router_requests_bytes_total":
			stats.TotalReqBytes += val
			if routerName != "" {
				getOrCreateRouter(stats, routerName).RequestBytes += val
			}

		case "traefik_router_responses_bytes_total":
			stats.TotalRespBytes += val
			if routerName != "" {
				getOrCreateRouter(stats, routerName).ResponseBytes += val
			}

		case "traefik_service_requests_bytes_total":
			serviceReqBytes += val

		case "traefik_service_responses_bytes_total":
			serviceRespBytes += val

		case "traefik_router_request_duration_seconds_sum":
			stats.GlobalDurSum += val
			if routerName != "" {
				getOrCreateRouter(stats, routerName).DurationSumSec += val
			}

		case "traefik_router_request_duration_seconds_count":
			stats.GlobalDurCount += val
			if routerName != "" {
				getOrCreateRouter(stats, routerName).DurationCount += val
			}

		case "traefik_router_request_duration_seconds_bucket":
			leStr := labels["le"]
			if leStr != "" && leStr != "+Inf" {
				if le, err := strconv.ParseFloat(leStr, 64); err == nil {
					stats.GlobalBuckets[le] += val
					if routerName != "" {
						getOrCreateRouter(stats, routerName).Buckets[le] += val
					}
				}
			}

		case "traefik_service_request_duration_seconds_sum":
			serviceDurSum += val

		case "traefik_service_request_duration_seconds_count":
			serviceDurCount += val

		case "traefik_service_request_duration_seconds_bucket":
			leStr := labels["le"]
			if leStr != "" && leStr != "+Inf" {
				if le, err := strconv.ParseFloat(leStr, 64); err == nil {
					serviceBuckets[le] += val
				}
			}

		case "traefik_router_open_connections":
			stats.OpenConnections += val
			if routerName != "" {
				getOrCreateRouter(stats, routerName).OpenConnections += val
			}

		case "traefik_tls_certs_not_after":
			stats.TLSCertsCount++
			if val > nowSec {
				days := int((val - nowSec) / 86400)
				if stats.MinCertDaysLeft == -1 || days < stats.MinCertDaysLeft {
					stats.MinCertDaysLeft = days
				}
			}
		}
	}

	// Fallback if router labels weren't emitted by Traefik
	if stats.GlobalStatus.Total == 0 {
		if serviceStatus.Total > 0 {
			stats.GlobalStatus = serviceStatus
		} else if epStatus.Total > 0 {
			stats.GlobalStatus = epStatus
		}
	}
	if stats.TotalReqBytes == 0 && serviceReqBytes > 0 {
		stats.TotalReqBytes = serviceReqBytes
	}
	if stats.TotalRespBytes == 0 && serviceRespBytes > 0 {
		stats.TotalRespBytes = serviceRespBytes
	}
	if stats.GlobalDurCount == 0 && serviceDurCount > 0 {
		stats.GlobalDurSum = serviceDurSum
		stats.GlobalDurCount = serviceDurCount
		stats.GlobalBuckets = serviceBuckets
	}

	return stats
}

func addStatusCount(sc *StatusCounts, codeStr string, count int64) {
	if count <= 0 {
		return
	}
	sc.Total += count
	if codeStr == "429" {
		sc.C429 += count
	}
	if len(codeStr) == 0 {
		return
	}
	switch codeStr[0] {
	case '2':
		sc.C2xx += count
	case '3':
		sc.C3xx += count
	case '4':
		sc.C4xx += count
	case '5':
		sc.C5xx += count
	}
}

func parsePrometheusSample(line string) (string, map[string]string, float64, bool) {
	labels := make(map[string]string)

	braceStart := strings.IndexByte(line, '{')
	var metricName string
	var rest string

	if braceStart == -1 {
		fields := strings.Fields(line)
		if len(fields) < 2 {
			return "", nil, 0, false
		}
		metricName = fields[0]
		rest = fields[1]
	} else {
		metricName = strings.TrimSpace(line[:braceStart])
		braceEnd := findClosingBrace(line, braceStart+1)
		if braceEnd == -1 {
			return "", nil, 0, false
		}
		labelStr := line[braceStart+1 : braceEnd]
		parsePrometheusLabels(labelStr, labels)
		fields := strings.Fields(line[braceEnd+1:])
		if len(fields) < 1 {
			return "", nil, 0, false
		}
		rest = fields[0]
	}

	val, err := strconv.ParseFloat(rest, 64)
	if err != nil || math.IsNaN(val) || math.IsInf(val, 0) {
		return "", nil, 0, false
	}

	return metricName, labels, val, true
}

func findClosingBrace(s string, start int) int {
	inQuotes := false
	escaped := false
	for i := start; i < len(s); i++ {
		ch := s[i]
		if escaped {
			escaped = false
			continue
		}
		if ch == '\\' && inQuotes {
			escaped = true
			continue
		}
		if ch == '"' {
			inQuotes = !inQuotes
			continue
		}
		if ch == '}' && !inQuotes {
			return i
		}
	}
	return -1
}

func parsePrometheusLabels(s string, out map[string]string) {
	i := 0
	n := len(s)
	for i < n {
		for i < n && (s[i] == ',' || s[i] == ' ' || s[i] == '\t') {
			i++
		}
		if i >= n {
			break
		}
		eq := strings.IndexByte(s[i:], '=')
		if eq == -1 {
			break
		}
		key := strings.TrimSpace(s[i : i+eq])
		i += eq + 1
		for i < n && s[i] != '"' {
			i++
		}
		if i >= n {
			break
		}
		i++ // skip opening quote
		var valBuf bytes.Buffer
		escaped := false
		for i < n {
			ch := s[i]
			i++
			if escaped {
				valBuf.WriteByte(ch)
				escaped = false
				continue
			}
			if ch == '\\' {
				escaped = true
				continue
			}
			if ch == '"' {
				break
			}
			valBuf.WriteByte(ch)
		}
		out[key] = valBuf.String()
	}
}

// ComputeHistogramQuantileMs computes the q-th quantile (e.g. 0.50, 0.95, 0.99) in milliseconds.
func ComputeHistogramQuantileMs(buckets map[float64]float64, totalCount float64, q float64) float64 {
	if totalCount <= 0 || len(buckets) == 0 {
		return 0
	}

	les := make([]float64, 0, len(buckets))
	for le := range buckets {
		les = append(les, le)
	}
	sort.Float64s(les)

	rank := q * totalCount
	var prevLe, prevCount float64

	for _, le := range les {
		count := buckets[le]
		if count >= rank {
			bucketWidth := le - prevLe
			bucketCount := count - prevCount
			if bucketCount <= 0 {
				return round1(le * 1000)
			}
			fraction := (rank - prevCount) / bucketCount
			estSec := prevLe + fraction*bucketWidth
			return round1(estSec * 1000)
		}
		prevLe = le
		prevCount = count
	}

	return round1(les[len(les)-1] * 1000)
}

func round1(v float64) float64 {
	return math.Round(v*10) / 10
}

// ReadRecentAccessLogs reads up to maxLines from the tail of Traefik's JSON access log file.
func ReadRecentAccessLogs(path string, maxLines int) ([]AccessLogEntry, bool) {
	f, err := os.Open(path)
	if err != nil {
		return nil, false
	}
	defer f.Close()

	fi, err := f.Stat()
	if err != nil {
		return nil, false
	}

	// Cap read to last 2 MB so large production log files stay fast and bounded
	const maxReadBytes int64 = 2 * 1024 * 1024
	size := fi.Size()
	offset := int64(0)
	if size > maxReadBytes {
		offset = size - maxReadBytes
	}
	if _, err := f.Seek(offset, io.SeekStart); err != nil {
		return nil, false
	}

	data, err := io.ReadAll(f)
	if err != nil {
		return nil, false
	}

	lines := strings.Split(string(data), "\n")
	// If we seeked mid-line, drop the partial first line
	if offset > 0 && len(lines) > 1 {
		lines = lines[1:]
	}

	if maxLines > 0 && len(lines) > maxLines {
		lines = lines[len(lines)-maxLines:]
	}

	entries := make([]AccessLogEntry, 0, len(lines))
	for _, rawLine := range lines {
		rawLine = strings.TrimSpace(rawLine)
		if rawLine == "" || !strings.HasPrefix(rawLine, "{") {
			continue
		}
		if entry, ok := ParseAccessLogLine(rawLine); ok {
			entries = append(entries, entry)
		}
	}

	return entries, true
}

// ParseAccessLogLine parses one Traefik JSON access log record.
func ParseAccessLogLine(rawLine string) (AccessLogEntry, bool) {
	var m map[string]interface{}
	if err := json.Unmarshal([]byte(rawLine), &m); err != nil {
		return AccessLogEntry{}, false
	}

	entry := AccessLogEntry{
		ClientHost:      strField(m, "ClientHost"),
		RequestHost:     strings.ToLower(strField(m, "RequestHost")),
		RequestMethod:   strField(m, "RequestMethod"),
		RequestPath:     strField(m, "RequestPath"),
		RequestProtocol: strField(m, "RequestProtocol"),
		DownstreamStatus: int(numField(m, "DownstreamStatus")),
		DownstreamSize:  int64(numField(m, "DownstreamContentSize")),
		DurationMs:      round1(numField(m, "Duration") / 1e6), // Traefik Duration is nanoseconds
		RouterName:      strField(m, "RouterName"),
		ServiceName:     strField(m, "ServiceName"),
		UserAgent:       strField(m, "request_User-Agent"),
		Referer:         strField(m, "request_Referer"),
		AcceptEncoding:  strField(m, "request_Accept-Encoding"),
		Origin:          strField(m, "OriginStatus"),
	}

	if entry.RequestPath == "" {
		entry.RequestPath = "/"
	}
	// Strip port from RequestHost if present
	if idx := strings.IndexByte(entry.RequestHost, ':'); idx != -1 {
		entry.RequestHost = entry.RequestHost[:idx]
	}

	tsStr := strField(m, "StartUTC")
	if tsStr == "" {
		tsStr = strField(m, "time")
	}
	if tsStr != "" {
		if t, err := time.Parse(time.RFC3339Nano, tsStr); err == nil {
			entry.Timestamp = t
		} else if t, err := time.Parse(time.RFC3339, tsStr); err == nil {
			entry.Timestamp = t
		}
	}
	if entry.Timestamp.IsZero() {
		entry.Timestamp = time.Now().UTC()
	}

	return entry, true
}

func strField(m map[string]interface{}, key string) string {
	if v, ok := m[key]; ok && v != nil {
		if s, ok := v.(string); ok {
			return s
		}
	}
	return ""
}

func numField(m map[string]interface{}, key string) float64 {
	if v, ok := m[key]; ok && v != nil {
		switch t := v.(type) {
		case float64:
			return t
		case int64:
			return float64(t)
		case int:
			return float64(t)
		}
	}
	return 0
}

// ExtractHostsFromRule extracts Host(`...`) domains from a Traefik router rule.
func ExtractHostsFromRule(rule string) []string {
	matches := hostRuleRegex.FindAllStringSubmatch(rule, -1)
	hosts := make([]string, 0, len(matches))
	for _, m := range matches {
		if len(m) >= 2 {
			hosts = append(hosts, strings.ToLower(strings.TrimSpace(m[1])))
		}
	}
	return hosts
}

// UserAgentClassification summarizes client fingerprint from a User-Agent header.
type UserAgentClassification struct {
	DeviceType      string
	Browser         string
	OS              string
	IsBot           bool
	IsSuspiciousBot bool
}

// ClassifyUserAgent classifies User-Agent into privacy-friendly device/browser/OS/bot buckets.
func ClassifyUserAgent(ua string) UserAgentClassification {
	lower := strings.ToLower(ua)
	res := UserAgentClassification{
		DeviceType: "Desktop Workstation",
		Browser:    "Lainnya",
		OS:         "Linux / Lainnya",
	}

	if lower == "" {
		return res
	}

	// Bot detection
	goodBots := []string{"googlebot", "bingbot", "yandexbot", "duckduckbot", "slurp", "applebot", "uptime", "healthcheck"}
	for _, gb := range goodBots {
		if strings.Contains(lower, gb) {
			res.IsBot = true
			return res
		}
	}
	suspicious := []string{"sqlmap", "nikto", "masscan", "nmap", "zgrab", "python-requests", "curl/", "wget/", "scrapy", "gobuster", "nuclei"}
	for _, sb := range suspicious {
		if strings.Contains(lower, sb) {
			res.IsBot = true
			res.IsSuspiciousBot = true
			return res
		}
	}
	if strings.Contains(lower, "bot") || strings.Contains(lower, "crawler") || strings.Contains(lower, "spider") {
		res.IsBot = true
	}

	// Device
	if strings.Contains(lower, "ipad") || strings.Contains(lower, "tablet") {
		res.DeviceType = "Tablet"
	} else if strings.Contains(lower, "mobile") || strings.Contains(lower, "iphone") || strings.Contains(lower, "android") {
		res.DeviceType = "Mobile Smartphone"
	}

	// Browser
	switch {
	case strings.Contains(lower, "edg/"):
		res.Browser = "Microsoft Edge"
	case strings.Contains(lower, "firefox/"):
		res.Browser = "Mozilla Firefox"
	case strings.Contains(lower, "chrome/") || strings.Contains(lower, "chromium/") || strings.Contains(lower, "crios/"):
		res.Browser = "Google Chrome / Chromium"
	case strings.Contains(lower, "safari/"):
		res.Browser = "Apple Safari"
	}

	// OS
	switch {
	case strings.Contains(lower, "android") || strings.Contains(lower, "iphone") || strings.Contains(lower, "ipad"):
		res.OS = "Android / iOS"
	case strings.Contains(lower, "mac os") || strings.Contains(lower, "macintosh") || strings.Contains(lower, "windows") || strings.Contains(lower, "linux"):
		res.OS = "macOS / Windows / Linux"
	}

	return res
}
