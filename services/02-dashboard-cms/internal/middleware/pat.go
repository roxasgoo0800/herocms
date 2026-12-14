package middleware

import (
	"net/http"
	"slices"
	"strings"

	"github.com/cloudcms/dashboard-cms-backend/internal/service"
	"github.com/gin-gonic/gin"
)

// RequirePATScope authenticates Headless API requests using SHA-256 hashed Personal Access Tokens
// and enforces granular OAuth-style scopes (e.g., content:read, leads:write).
func RequirePATScope(svc *service.Services, requiredScope string) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := strings.TrimSpace(c.GetHeader("Authorization"))
		if authHeader == "" || !strings.HasPrefix(authHeader, "Bearer ") {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"error":   "Unauthorized",
				"message": "Header Authorization: Bearer <PAT> wajib disertakan.",
				"code":    "AUTH_TOKEN_MISSING",
			})
			return
		}

		rawToken := strings.TrimSpace(strings.TrimPrefix(authHeader, "Bearer "))
		identity, err := svc.AuthenticatePAT(c.Request.Context(), rawToken)
		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"error":   "Unauthorized",
				"message": "Personal Access Token tidak valid, kedaluwarsa, atau telah dicabut: " + err.Error(),
				"code":    "AUTH_TOKEN_INVALID",
			})
			return
		}

		if requiredScope != "" && !slices.Contains(identity.Scopes, requiredScope) {
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
				"error":          "Forbidden",
				"message":        "Token '" + identity.Name + "' tidak memiliki cakupan izin scope '" + requiredScope + "' yang dibutuhkan.",
				"code":           "INSUFFICIENT_SCOPES",
				"required_scope": requiredScope,
				"token_scopes":   identity.Scopes,
			})
			return
		}

		c.Set("tenant_id", identity.TenantID)
		c.Set("pat_id", identity.ID)
		c.Set("pat_name", identity.Name)
		c.Set("pat_scopes", identity.Scopes)
		c.Next()
	}
}
