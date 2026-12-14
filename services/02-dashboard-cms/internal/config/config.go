package config

import (
	"bufio"
	"crypto/rand"
	"fmt"
	"log"
	"os"
	"strings"
)

type Config struct {
	Port            string
	JWTSecret       []byte
	DBHost          string
	DBPort          string
	DBUser          string
	DBPass          string
	DBName          string
	RedisHost       string
	RedisPort       string
	RedisPass       string
	OrchestratorURL            string
	OrchestratorInternalSecret string
	DistDir                    string

	// Traefik v3 Telemetry (API, Prometheus Metrics & JSON Access Logs)
	TraefikAPIURL        string
	TraefikMetricsURL    string
	TraefikAccessLogPath string

	// Centralized Log Observability (Service 08: Grafana Loki + Alloy Go Gateway)
	LogsGatewayURL string

	// MinIO / S3 Configuration
	S3Endpoint  string
	S3AccessKey string
	S3SecretKey string
	S3Bucket    string
	S3UseSSL    bool
	S3PublicURL string

	// CORS Configuration
	CORSAllowedOrigins   []string
	CORSAllowCredentials bool

	// Environment & Security
	Environment        string
	AllowDevAuthBypass bool

	// CSRF Configuration
	CSRFEnabled      bool
	CSRFCookieName   string
	CSRFCookieDomain string
	CSRFCookieSecure bool
}

func loadEnvFile() {
	candidates := []string{".env", "../../.env", "../.env", "services/02-dashboard-cms/.env"}
	for _, f := range candidates {
		file, err := os.Open(f)
		if err == nil {
			defer file.Close()
			scanner := bufio.NewScanner(file)
			for scanner.Scan() {
				line := strings.TrimSpace(scanner.Text())
				if line == "" || strings.HasPrefix(line, "#") {
					continue
				}
				parts := strings.SplitN(line, "=", 2)
				if len(parts) == 2 {
					key := strings.TrimSpace(parts[0])
					val := strings.TrimSpace(parts[1])
					val = strings.Trim(val, `"'`)
					if _, exists := os.LookupEnv(key); !exists {
						os.Setenv(key, val)
					}
				}
			}
			log.Printf("[CONFIG] Loaded environment variables from %s", f)
			return
		}
	}
}

func LoadConfig() *Config {
	loadEnvFile()

	port := os.Getenv("PORT")
	if port == "" {
		port = "8085"
	}

	dbHost := os.Getenv("DB_HOST")
	if dbHost == "" {
		dbHost = "127.0.0.1"
	}
	dbPort := os.Getenv("DB_PORT")
	if dbPort == "" {
		dbPort = "5432"
	}
	dbUser := os.Getenv("DB_USERNAME")
	if dbUser == "" {
		dbUser = "cloudcms_user"
	}
	dbPass := os.Getenv("DB_PASSWORD")
	if dbPass == "" {
		dbPass = "secret_postgres_password"
	}
	dbName := os.Getenv("DB_DATABASE")
	if dbName == "" {
		dbName = "cloudcms_db"
	}

	redisHost := os.Getenv("REDIS_HOST")
	if redisHost == "" {
		redisHost = "127.0.0.1"
	}
	redisPort := os.Getenv("REDIS_PORT")
	if redisPort == "" {
		redisPort = "6379"
	}
	redisPass := os.Getenv("REDIS_PASSWORD")
	if redisPass == "" {
		redisPass = "secret_redis_password"
	}

	orchURL := os.Getenv("ORCHESTRATOR_URL")
	if orchURL == "" {
		orchURL = "http://127.0.0.1:8083"
	}

	orchSecret := os.Getenv("INTERNAL_SECRET_TOKEN")
	if orchSecret == "" {
		orchSecret = os.Getenv("ORCHESTRATOR_INTERNAL_SECRET")
	}
	if orchSecret == "" {
		orchSecret = "herocms_internal_secret_key_v1"
	}

	distDir := os.Getenv("DIST_DIR")
	if distDir == "" {
		distDir = "./dist"
	}

	traefikAPIURL := strings.TrimRight(os.Getenv("TRAEFIK_API_URL"), "/")
	if traefikAPIURL == "" {
		traefikAPIURL = "http://127.0.0.1:8080"
	}
	traefikMetricsURL := strings.TrimSpace(os.Getenv("TRAEFIK_METRICS_URL"))
	if traefikMetricsURL == "" {
		traefikMetricsURL = "http://127.0.0.1:8082/metrics"
	}
	traefikAccessLogPath := strings.TrimSpace(os.Getenv("TRAEFIK_ACCESS_LOG_PATH"))
	if traefikAccessLogPath == "" {
		traefikAccessLogPath = "/var/log/traefik/access.log"
	}
	logsGatewayURL := strings.TrimSpace(os.Getenv("LOGS_GATEWAY_URL"))
	if logsGatewayURL == "" {
		logsGatewayURL = "http://127.0.0.1:8088"
	}

	jwtSecretStr := os.Getenv("JWT_SECRET")
	var jwtSecret []byte
	if jwtSecretStr != "" {
		jwtSecret = []byte(jwtSecretStr)
	} else {
		jwtSecret = make([]byte, 32)
		if _, err := rand.Read(jwtSecret); err != nil {
			log.Fatalf("Failed to generate secure random JWT secret: %v", err)
		}
		log.Println("[CONFIG NOTICE] JWT_SECRET not found in env. Generated ephemeral crypto/rand secret.")
	}

	// CORS Environment Parsing
	corsOriginsStr := os.Getenv("CORS_ALLOWED_ORIGINS")
	var corsOrigins []string
	if corsOriginsStr != "" {
		for _, o := range strings.Split(corsOriginsStr, ",") {
			trimmed := strings.TrimSpace(o)
			if trimmed != "" {
				corsOrigins = append(corsOrigins, trimmed)
			}
		}
	}
	if len(corsOrigins) == 0 {
		corsOrigins = []string{
			"http://localhost:5173",
			"http://127.0.0.1:5173",
			"http://localhost:3000",
			"http://127.0.0.1:3000",
			"http://localhost:8080",
			"http://localhost:8081",
			"http://localhost:8085",
			"http://127.0.0.1:8085",
			"https://stackbyte.id",
			"https://*.stackbyte.id",
			"https://cloudcms.app",
		}
	}

	corsCreds := strings.ToLower(os.Getenv("CORS_ALLOW_CREDENTIALS")) != "false"

	// CSRF Environment Parsing
	csrfEnabled := strings.ToLower(os.Getenv("CSRF_ENABLED")) != "false"
	csrfCookieName := os.Getenv("CSRF_COOKIE_NAME")
	if csrfCookieName == "" {
		csrfCookieName = "csrf_token"
	}
	csrfCookieDomain := os.Getenv("CSRF_COOKIE_DOMAIN")
	csrfCookieSecure := strings.ToLower(os.Getenv("CSRF_COOKIE_SECURE")) == "true"

	// MinIO / S3 Environment Parsing
	s3Endpoint := os.Getenv("S3_ENDPOINT")
	if s3Endpoint == "" {
		s3Endpoint = "127.0.0.1:9000"
	}
	s3AccessKey := os.Getenv("S3_ACCESS_KEY")
	if s3AccessKey == "" {
		s3AccessKey = "minioadmin"
	}
	s3SecretKey := os.Getenv("S3_SECRET_KEY")
	if s3SecretKey == "" {
		s3SecretKey = "secret_minio_password"
	}
	s3Bucket := os.Getenv("S3_BUCKET")
	if s3Bucket == "" {
		s3Bucket = "herocms-media"
	}
	s3UseSSL := strings.ToLower(os.Getenv("S3_USE_SSL")) == "true"
	s3PublicURL := os.Getenv("S3_PUBLIC_URL")
	if s3PublicURL == "" {
		proto := "http"
		if s3UseSSL {
			proto = "https"
		}
		s3PublicURL = fmt.Sprintf("%s://%s/%s", proto, s3Endpoint, s3Bucket)
	}

	envMode := strings.ToLower(os.Getenv("APP_ENV"))
	if envMode == "" {
		envMode = strings.ToLower(os.Getenv("ENV"))
	}
	if envMode == "" {
		envMode = "development"
	}

	allowDevBypass := false
	if envMode != "production" {
		allowDevBypass = strings.ToLower(os.Getenv("ALLOW_DEV_AUTH_BYPASS")) != "false"
	}

	return &Config{
		Port:                 port,
		JWTSecret:            jwtSecret,
		DBHost:               dbHost,
		DBPort:               dbPort,
		DBUser:               dbUser,
		DBPass:               dbPass,
		DBName:               dbName,
		RedisHost:            redisHost,
		RedisPort:            redisPort,
		RedisPass:            redisPass,
		OrchestratorURL:            orchURL,
		OrchestratorInternalSecret: orchSecret,
		DistDir:                    distDir,
		TraefikAPIURL:              traefikAPIURL,
		TraefikMetricsURL:          traefikMetricsURL,
		TraefikAccessLogPath:       traefikAccessLogPath,
		LogsGatewayURL:             logsGatewayURL,
		S3Endpoint:           s3Endpoint,
		S3AccessKey:          s3AccessKey,
		S3SecretKey:          s3SecretKey,
		S3Bucket:             s3Bucket,
		S3UseSSL:             s3UseSSL,
		S3PublicURL:          s3PublicURL,
		CORSAllowedOrigins:   corsOrigins,
		CORSAllowCredentials: corsCreds,
		Environment:          envMode,
		AllowDevAuthBypass:   allowDevBypass,
		CSRFEnabled:          csrfEnabled,
		CSRFCookieName:       csrfCookieName,
		CSRFCookieDomain:     csrfCookieDomain,
		CSRFCookieSecure:     csrfCookieSecure,
	}
}
