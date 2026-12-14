package middleware

import (
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"net/http"
	"strings"

	"github.com/cloudcms/dashboard-cms-backend/internal/config"
	"github.com/cloudcms/dashboard-cms-backend/internal/redis"
	"github.com/cloudcms/dashboard-cms-backend/internal/service"
	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

// SessionOrJWTAuth verifies authentication via Redis Stateful Session Cookie (PWA) or JWT Bearer Token
func SessionOrJWTAuth(cfg *config.Config, rdb *redis.Client) gin.HandlerFunc {
	return func(c *gin.Context) {
		if cfg == nil {
			cfg = &config.Config{AllowDevAuthBypass: false}
		}

		// 1. Check Authorization: Bearer <token> (Explicit client token takes precedence)
		authHeader := c.GetHeader("Authorization")
		if authHeader != "" {
			parts := strings.Split(authHeader, " ")
			if len(parts) == 2 && parts[0] == "Bearer" {
				tokenString := parts[1]
				hash := sha256.Sum256([]byte(tokenString))
				tokenHash := hex.EncodeToString(hash[:])

				if !rdb.IsTokenBlacklisted(c.Request.Context(), tokenHash) {
					token, err := jwt.ParseWithClaims(tokenString, &service.JWTClaims{}, func(t *jwt.Token) (interface{}, error) {
						if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
							return nil, fmt.Errorf("metode signing tidak diizinkan: %v", t.Header["alg"])
						}
						return cfg.JWTSecret, nil
					})

					if err == nil && token.Valid {
						if claims, ok := token.Claims.(*service.JWTClaims); ok {
							c.Set("tenant_id", claims.TenantID)
							c.Set("user_id", claims.UserID)
							c.Set("email", claims.Email)
							c.Set("role", claims.Role)
							c.Set("token_hash", tokenHash)
							c.Next()
							return
						}
					}
				}
			}
		}

		// 2. Check HTTP-Only Session Cookie (PWA / Browser First-Class Support)
		sessionCookie, err := c.Cookie("herocms_session")
		if err == nil && sessionCookie != "" {
			sess, err := rdb.GetSession(c.Request.Context(), sessionCookie)
			if err == nil && sess != nil {
				c.Set("session_id", sess.SessionID)
				c.Set("tenant_id", sess.TenantID)
				c.Set("user_id", sess.UserID)
				c.Set("email", sess.Email)
				c.Set("full_name", sess.FullName)
				c.Set("role", sess.Role)
				c.Next()
				return
			}
		}

		// 3. Fallback for Local Dev / Seed Session (Enforced by 20 Security Pillars: Disabled in Production)
		if cfg.AllowDevAuthBypass {
			c.Set("tenant_id", "99420000-0000-0000-0000-000000009942")
			c.Set("user_id", "00000000-0000-0000-0000-000000000001")
			c.Set("email", "admin")
			c.Set("full_name", "Admin Developer")
			c.Set("role", "customer")
			c.Next()
			return
		}

		// Reject unauthenticated requests in production environments
		c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
			"error":   "Unauthorized",
			"message": "Autentikasi diperlukan untuk mengakses resource ini. Silakan sertakan token atau login.",
			"code":    "AUTH_REQUIRED",
		})
	}
}
