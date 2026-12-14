package middleware

import (
	"crypto/subtle"
	"encoding/json"
	"net/http"
)

// SecurityHeaders applies baseline HTTP hardening headers on every response.
func SecurityHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("X-Frame-Options", "DENY")
		w.Header().Set("X-XSS-Protection", "1; mode=block")
		w.Header().Set("Referrer-Policy", "no-referrer")
		w.Header().Set("Cache-Control", "no-store")
		next.ServeHTTP(w, r)
	})
}

// InternalSecretGuard enforces service-to-service authentication via X-HeroCMS-Internal-Secret.
func InternalSecretGuard(expectedSecret string, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		provided := r.Header.Get("X-HeroCMS-Internal-Secret")
		if expectedSecret == "" || subtle.ConstantTimeCompare([]byte(provided), []byte(expectedSecret)) != 1 {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusForbidden)
			_ = json.NewEncoder(w).Encode(map[string]string{
				"error": "Forbidden: invalid or missing X-HeroCMS-Internal-Secret",
			})
			return
		}
		next.ServeHTTP(w, r)
	})
}
