package webhook

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"testing"
)

func TestValidateURL_BlocksSSRFTargets(t *testing.T) {
	d := NewDispatcher()
	blocked := []string{
		"http://hooks.example.com/webhook",
		"https://localhost:8443/hook",
		"https://sub.localhost/hook",
		"https://127.0.0.1/hook",
		"https://10.0.0.1/internal",
		"https://172.16.0.5/internal",
		"https://192.168.1.10/admin",
		"https://169.254.169.254/latest/meta-data/",
		"https://[::1]/hook",
		"https://user:pass@hooks.example.com/hook",
		"ftp://hooks.example.com/file",
		"",
	}

	for _, u := range blocked {
		if err := d.ValidateURL(context.Background(), u); !errors.Is(err, ErrSSRFBlocked) {
			t.Errorf("expected ErrSSRFBlocked for %q, got %v", u, err)
		}
	}

	if err := d.ValidateURL(context.Background(), "https://discord.com/api/webhooks/123/abc"); err != nil {
		t.Errorf("expected valid public HTTPS webhook to pass, got %v", err)
	}
}

func TestDispatch_RealHTTPPostWithHMACSignature(t *testing.T) {
	var receivedBody []byte
	var receivedSig string
	var receivedEvent string

	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		receivedBody, _ = io.ReadAll(r.Body)
		receivedSig = r.Header.Get("X-HeroCMS-Signature")
		receivedEvent = r.Header.Get("X-HeroCMS-Event")
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte(`{"ok":true,"received":"pong"}`))
	}))
	defer srv.Close()

	d := NewDispatcher()
	d.AllowInsecureTests = true

	secret := "whsec_test_secret_1234"
	res := d.Dispatch(context.Background(), srv.URL, secret, "del_test_1", "article.published", map[string]interface{}{
		"article_id": "art_1",
	})

	if res.Status != "success" || res.StatusCode != 200 {
		t.Fatalf("expected HTTP 200 success, got status=%s code=%d body=%s", res.Status, res.StatusCode, res.ResponseBody)
	}
	if receivedEvent != "article.published" {
		t.Fatalf("expected event header article.published, got %q", receivedEvent)
	}
	if !strings.Contains(receivedSig, "t=") || !strings.Contains(receivedSig, ",v1=") {
		t.Fatalf("unexpected signature header format: %q", receivedSig)
	}

	// Verify HMAC-SHA256 mathematically
	parts := strings.Split(receivedSig, ",")
	tsStr := strings.TrimPrefix(parts[0], "t=")
	ts, err := strconv.ParseInt(tsStr, 10, 64)
	if err != nil {
		t.Fatalf("invalid timestamp in signature: %v", err)
	}
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(strconv.FormatInt(ts, 10) + "."))
	mac.Write(receivedBody)
	expectedV1 := hex.EncodeToString(mac.Sum(nil))
	if strings.TrimPrefix(parts[1], "v1=") != expectedV1 {
		t.Fatalf("HMAC signature mismatch")
	}

	var parsed map[string]interface{}
	if err := json.Unmarshal([]byte(res.ResponseBody), &parsed); err != nil || parsed["ok"] != true {
		t.Fatalf("unexpected captured response body: %s", res.ResponseBody)
	}
}
