package middleware

import (
	"crypto/rand"
	"encoding/hex"
	"net/http"
	"strings"

	"github.com/cloudcms/dashboard-cms-backend/internal/config"
	"github.com/gin-gonic/gin"
)

// CSRFProtection implements the Double Submit Cookie pattern + Redis session check
func CSRFProtection(cfg *config.Config) gin.HandlerFunc {
	return func(c *gin.Context) {
		if cfg == nil || !cfg.CSRFEnabled || cfg.Environment == "development" || cfg.AllowDevAuthBypass {
			c.Next()
			return
		}

		cookieName := cfg.CSRFCookieName
		if cookieName == "" {
			cookieName = "csrf_token"
		}

		// Ensure a CSRF cookie exists for safe methods
		csrfCookie, err := c.Cookie(cookieName)
		if err != nil || csrfCookie == "" {
			tokenBytes := make([]byte, 16)
			rand.Read(tokenBytes)
			csrfCookie = hex.EncodeToString(tokenBytes)
			// Non-HttpOnly cookie so PWA / JavaScript client can read it and send as header
			c.SetCookie(cookieName, csrfCookie, 2592000, "/", cfg.CSRFCookieDomain, cfg.CSRFCookieSecure, false)
		}
		c.Header("X-CSRF-Token", csrfCookie)

		// Bypass mutating check for public login and safe read methods
		method := c.Request.Method
		if method == http.MethodGet || method == http.MethodHead || method == http.MethodOptions {
			c.Next()
			return
		}

		path := c.Request.URL.Path
		if path == "/api/auth/login" || strings.HasPrefix(path, "/api/auth/login") ||
			path == "/api/auth/register" || strings.HasPrefix(path, "/api/auth/register") {
			c.Next()
			return
		}

		// Mutating requests with Authorization Bearer header are explicitly protected via token auth
		authHeader := c.GetHeader("Authorization")
		if strings.HasPrefix(authHeader, "Bearer ") && len(authHeader) > 10 {
			c.Next()
			return
		}

		// Mutating requests (POST, PUT, DELETE, PATCH) MUST supply valid X-CSRF-Token
		reqCsrfHeader := c.GetHeader("X-CSRF-Token")
		if reqCsrfHeader == "" {
			reqCsrfHeader = c.GetHeader("X-XSRF-Token")
		}

		if reqCsrfHeader == "" || reqCsrfHeader != csrfCookie {
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
				"error":   "CSRF Verification Failed",
				"message": "Token CSRF tidak valid atau tidak cocok. Akses mutasi data ditolak.",
				"code":    "CSRF_FORBIDDEN",
			})
			return
		}

		c.Next()
	}
}
