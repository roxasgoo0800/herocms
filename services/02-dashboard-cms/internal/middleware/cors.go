package middleware

import (
	"net/http"
	"strings"

	"github.com/cloudcms/dashboard-cms-backend/internal/config"
	"github.com/gin-gonic/gin"
)

func CORS(cfg *config.Config) gin.HandlerFunc {
	return func(c *gin.Context) {
		if cfg == nil {
			cfg = &config.Config{
				CORSAllowedOrigins:   []string{"*"},
				CORSAllowCredentials: true,
			}
		}

		origin := c.Request.Header.Get("Origin")
		allowed := false

		if origin != "" {
			for _, o := range cfg.CORSAllowedOrigins {
				if o == "*" || o == origin || strings.HasSuffix(origin, o) || (strings.HasPrefix(o, "*.") && strings.HasSuffix(origin, o[1:])) {
					allowed = true
					break
				}
			}
			if !allowed && (strings.HasSuffix(origin, ".stackbyte.id") || strings.HasSuffix(origin, ".cloudcms.app")) {
				allowed = true
			}
		}

		if allowed {
			c.Header("Access-Control-Allow-Origin", origin)
			if cfg.CORSAllowCredentials {
				c.Header("Access-Control-Allow-Credentials", "true")
			}
			c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH")
			c.Header("Access-Control-Allow-Headers", "Authorization, Content-Type, Accept, X-Requested-With, X-CSRF-Token, X-XSRF-Token")
			c.Header("Access-Control-Expose-Headers", "X-CSRF-Token")
		}

		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}

		c.Next()
	}
}
