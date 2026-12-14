package config

import (
	"os"
	"strconv"
	"time"
)

// Config holds runtime settings for the 08-logs Go Log Gateway.
type Config struct {
	Port                 string
	LokiURL              string
	InternalSecret       string
	TraefikAccessLogPath string
	RequestTimeout       time.Duration
}

// Load reads environment configuration with safe development defaults.
func Load() *Config {
	timeoutSec := 8
	if raw := os.Getenv("REQUEST_TIMEOUT_SECONDS"); raw != "" {
		if parsed, err := strconv.Atoi(raw); err == nil && parsed > 0 && parsed <= 60 {
			timeoutSec = parsed
		}
	}

	return &Config{
		Port:                 getEnv("PORT", "8088"),
		LokiURL:              getEnv("LOKI_URL", "http://127.0.0.1:3100"),
		InternalSecret:       getEnv("INTERNAL_SECRET", "herocms-dev-internal-secret"),
		TraefikAccessLogPath: getEnv("TRAEFIK_ACCESS_LOG_PATH", "/var/log/traefik/access.log"),
		RequestTimeout:       time.Duration(timeoutSec) * time.Second,
	}
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
