package middleware

import (
	"fmt"
	"net/http"
	"time"

	"github.com/cloudcms/dashboard-cms-backend/internal/redis"
	"github.com/gin-gonic/gin"
)

func RateLimiter(rdb *redis.Client, maxRequests int, window time.Duration) gin.HandlerFunc {
	return func(c *gin.Context) {
		if rdb == nil {
			c.Next()
			return
		}

		clientIP := c.ClientIP()
		// Allow unlimited local development traffic on loopback to prevent 429 during active studio polling
		if clientIP == "127.0.0.1" || clientIP == "::1" || clientIP == "localhost" {
			c.Next()
			return
		}

		key := fmt.Sprintf("%s:%s", clientIP, c.FullPath())

		if !rdb.AllowRequest(c.Request.Context(), key, maxRequests, window) {
			c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{
				"error":   "Too Many Requests",
				"message": "Batas frekuensi request terlampaui. Silakan coba sesaat lagi.",
			})
			return
		}

		c.Next()
	}
}
