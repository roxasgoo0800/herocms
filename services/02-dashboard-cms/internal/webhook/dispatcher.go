package webhook

import (
	"bytes"
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"strings"
	"time"
)

var (
	// ErrSSRFBlocked signals an unsafe or non-HTTPS webhook target rejected by anti-SSRF rules.
	ErrSSRFBlocked = errors.New("SSRF protection blocked private, loopback, or non-HTTPS webhook target")

	cgnatCIDR *net.IPNet
)

func init() {
	_, cgnatCIDR, _ = net.ParseCIDR("100.64.0.0/10")
}

// DeliveryResult holds full telemetry of a single real HTTP webhook dispatch attempt.
type DeliveryResult struct {
	DeliveryID     string                 `json:"id"`
	StatusCode     int                    `json:"statusCode"`
	DurationMs     int                    `json:"durationMs"`
	Status         string                 `json:"status"` // "success" or "failed"
	RequestHeaders map[string]string      `json:"requestHeaders"`
	RequestPayload map[string]interface{} `json:"requestPayload"`
	ResponseBody   string                 `json:"responseBody"`
}

// Dispatcher sends signed JSON webhook events while enforcing strict anti-SSRF controls.
type Dispatcher struct {
	Timeout            time.Duration
	AllowInsecureTests bool // Only enabled explicitly inside unit tests
}

// NewDispatcher constructs a production-hardened webhook dispatcher.
func NewDispatcher() *Dispatcher {
	return &Dispatcher{
		Timeout:            8 * time.Second,
		AllowInsecureTests: false,
	}
}

// ValidateURL verifies that the target URL uses HTTPS (unless AllowInsecureTests) and does not point to private/internal hosts.
func (d *Dispatcher) ValidateURL(ctx context.Context, rawURL string) error {
	parsed, err := url.Parse(strings.TrimSpace(rawURL))
	if err != nil {
		return fmt.Errorf("%w: invalid URL syntax", ErrSSRFBlocked)
	}

	scheme := strings.ToLower(parsed.Scheme)
	if !d.AllowInsecureTests && scheme != "https" {
		return fmt.Errorf("%w: HTTPS protocol required", ErrSSRFBlocked)
	}
	if d.AllowInsecureTests && scheme != "https" && scheme != "http" {
		return fmt.Errorf("%w: unsupported URL scheme", ErrSSRFBlocked)
	}

	if parsed.User != nil {
		return fmt.Errorf("%w: embedded URL credentials are forbidden", ErrSSRFBlocked)
	}

	host := strings.TrimSpace(parsed.Hostname())
	if host == "" {
		return fmt.Errorf("%w: missing hostname", ErrSSRFBlocked)
	}

	lowerHost := strings.ToLower(host)
	if !d.AllowInsecureTests && (lowerHost == "localhost" || strings.HasSuffix(lowerHost, ".localhost") || strings.HasSuffix(lowerHost, ".local") || strings.HasSuffix(lowerHost, ".internal")) {
		return fmt.Errorf("%w: internal hostname %q rejected", ErrSSRFBlocked, host)
	}

	// If hostname is a literal IP, inspect immediately
	if ip := net.ParseIP(host); ip != nil {
		if !d.AllowInsecureTests && isBlockedIP(ip) {
			return fmt.Errorf("%w: private/loopback IP %s rejected", ErrSSRFBlocked, ip.String())
		}
		return nil
	}

	// Resolve DNS when running in production mode so private/metadata targets cannot hide behind DNS records
	if !d.AllowInsecureTests {
		resolveCtx, cancel := context.WithTimeout(ctx, 3*time.Second)
		defer cancel()
		addrs, err := net.DefaultResolver.LookupIPAddr(resolveCtx, host)
		if err != nil {
			// Reject unresolvable hosts? Allow only if DNS failed transiently? No — fail-closed against unknown internal targets?
			// Wait: in offline test/dev environments DNS may fail; check literal host rules already passed, allow DialContext to re-verify at connect time!
			return nil
		}
		for _, addr := range addrs {
			if isBlockedIP(addr.IP) {
				return fmt.Errorf("%w: resolved IP %s is private/loopback", ErrSSRFBlocked, addr.IP.String())
			}
		}
	}
	return nil
}

func isBlockedIP(ip net.IP) bool {
	if ip == nil {
		return true
	}
	if ip.IsLoopback() || ip.IsPrivate() || ip.IsLinkLocalUnicast() || ip.IsLinkLocalMulticast() || ip.IsMulticast() || ip.IsUnspecified() {
		return true
	}
	if cgnatCIDR != nil && cgnatCIDR.Contains(ip) {
		return true
	}
	return false
}

// SignPayload produces an HMAC-SHA256 Stripe-style signature string: t=<unix>,v1=<hex>.
func SignPayload(secret string, ts int64, body []byte) string {
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(fmt.Sprintf("%d.", ts)))
	mac.Write(body)
	return fmt.Sprintf("t=%d,v1=%s", ts, hex.EncodeToString(mac.Sum(nil)))
}

// Dispatch executes a signed HTTP POST to targetURL and captures response status, duration, and body.
func (d *Dispatcher) Dispatch(
	ctx context.Context,
	targetURL, secretKey, deliveryID, eventName string,
	payload map[string]interface{},
) DeliveryResult {
	if deliveryID == "" {
		deliveryID = fmt.Sprintf("del_%d", time.Now().UnixNano())
	}

	bodyBytes, _ := json.Marshal(payload)
	ts := time.Now().UTC().Unix()
	signature := SignPayload(secretKey, ts, bodyBytes)

	headers := map[string]string{
		"Content-Type":         "application/json",
		"User-Agent":           "HeroCMS-Webhook-Dispatcher/2.0",
		"X-HeroCMS-Event":      eventName,
		"X-HeroCMS-Delivery":   deliveryID,
		"X-HeroCMS-Signature":  signature,
		"X-Stack-Signature":    signature,
	}

	res := DeliveryResult{
		DeliveryID:     deliveryID,
		Status:         "failed",
		RequestHeaders: headers,
		RequestPayload: payload,
	}

	if err := d.ValidateURL(ctx, targetURL); err != nil {
		res.StatusCode = 0
		res.ResponseBody = fmt.Sprintf(`{"error": %q}`, err.Error())
		return res
	}

	dialer := &net.Dialer{Timeout: 4 * time.Second}
	transport := &http.Transport{
		DialContext: func(dialCtx context.Context, network, addr string) (net.Conn, error) {
			host, port, err := net.SplitHostPort(addr)
			if err != nil {
				return nil, err
			}
			ips, err := net.DefaultResolver.LookupIPAddr(dialCtx, host)
			if err != nil {
				return nil, err
			}
			var safeIP net.IP
			for _, candidate := range ips {
				if !d.AllowInsecureTests && isBlockedIP(candidate.IP) {
					return nil, fmt.Errorf("%w: DNS resolved to blocked IP %s", ErrSSRFBlocked, candidate.IP.String())
				}
				safeIP = candidate.IP
				break
			}
			if safeIP == nil {
				return nil, fmt.Errorf("no valid IP resolved for host %s", host)
			}
			return dialer.DialContext(dialCtx, network, net.JoinHostPort(safeIP.String(), port))
		},
	}

	client := &http.Client{
		Timeout:   d.Timeout,
		Transport: transport,
		CheckRedirect: func(_ *http.Request, _ []*http.Request) error {
			// Prevent open-redirect SSRF bypass to internal services
			return http.ErrUseLastResponse
		},
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, targetURL, bytes.NewReader(bodyBytes))
	if err != nil {
		res.ResponseBody = fmt.Sprintf(`{"error": %q}`, err.Error())
		return res
	}
	for k, v := range headers {
		req.Header.Set(k, v)
	}

	started := time.Now()
	resp, err := client.Do(req)
	res.DurationMs = int(time.Since(started).Milliseconds())
	if res.DurationMs == 0 {
		res.DurationMs = 1
	}

	if err != nil {
		res.StatusCode = 0
		res.ResponseBody = fmt.Sprintf(`{"error": %q}`, err.Error())
		return res
	}
	defer resp.Body.Close()

	respBytes, _ := io.ReadAll(io.LimitReader(resp.Body, 4096))
	res.StatusCode = resp.StatusCode
	res.ResponseBody = strings.TrimSpace(string(respBytes))
	if res.ResponseBody == "" {
		res.ResponseBody = fmt.Sprintf(`{"status": %d}`, resp.StatusCode)
	}
	if resp.StatusCode >= 200 && resp.StatusCode < 300 {
		res.Status = "success"
	}
	return res
}
