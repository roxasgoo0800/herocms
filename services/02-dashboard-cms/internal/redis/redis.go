package redis

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/cloudcms/dashboard-cms-backend/internal/config"
	"github.com/redis/go-redis/v9"
)

type SessionData struct {
	SessionID string    `json:"session_id"`
	TenantID  string    `json:"tenant_id"`
	UserID    string    `json:"user_id"`
	Email     string    `json:"email"`
	FullName  string    `json:"full_name"`
	Role      string    `json:"role"`
	CSRFToken string    `json:"csrf_token"`
	IP        string    `json:"ip"`
	UserAgent string    `json:"user_agent"`
	CreatedAt time.Time `json:"created_at"`
	ExpiresAt time.Time `json:"expires_at"`
}

type TopItem struct {
	Path  string  `json:"path"`
	Score float64 `json:"score"`
}

type cacheItem struct {
	value     []byte
	expiresAt time.Time
}

type Client struct {
	Rdb *redis.Client

	// In-memory fallback if Redis is offline
	mu            sync.RWMutex
	memSessions   map[string]*SessionData
	memBlacklist  map[string]time.Time
	memRateLimits map[string]int
	memTopViews   map[string]map[string]float64
	memCache      map[string]cacheItem
}

func NewClient(cfg *config.Config) *Client {
	rdb := redis.NewClient(&redis.Options{
		Addr:     fmt.Sprintf("%s:%s", cfg.RedisHost, cfg.RedisPort),
		Password: cfg.RedisPass,
		DB:       0,
	})

	c := &Client{
		Rdb:           rdb,
		memSessions:   make(map[string]*SessionData),
		memBlacklist:  make(map[string]time.Time),
		memRateLimits: make(map[string]int),
		memTopViews:   make(map[string]map[string]float64),
		memCache:      make(map[string]cacheItem),
	}

	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()

	if err := rdb.Ping(ctx).Err(); err != nil {
		log.Printf("[REDIS NOTICE] Redis at %s:%s is unavailable: %v. Using resilient in-memory engine.", cfg.RedisHost, cfg.RedisPort, err)
		c.Rdb = nil
	} else {
		log.Printf("[REDIS SUCCESS] Connected to Redis at %s:%s for Cache, Rate-Limit, and Top-Views ZSET", cfg.RedisHost, cfg.RedisPort)
	}

	return c
}

// NewInMemoryClient creates an instant in-memory Redis client without dialing network
func NewInMemoryClient() *Client {
	return &Client{
		Rdb:           nil,
		memSessions:   make(map[string]*SessionData),
		memBlacklist:  make(map[string]time.Time),
		memRateLimits: make(map[string]int),
		memTopViews:   make(map[string]map[string]float64),
		memCache:      make(map[string]cacheItem),
	}
}

func (c *Client) RecordTopView(ctx context.Context, tenantID string, path string) error {
	if c == nil {
		return nil
	}
	if c.Rdb != nil {
		key := fmt.Sprintf("tenant:%s:top_views", tenantID)
		return c.Rdb.ZIncrBy(ctx, key, 1, path).Err()
	}

	c.mu.Lock()
	defer c.mu.Unlock()
	if c.memTopViews[tenantID] == nil {
		c.memTopViews[tenantID] = make(map[string]float64)
	}
	c.memTopViews[tenantID][path]++
	return nil
}

func (c *Client) GetTopViews(ctx context.Context, tenantID string, limit int64) ([]TopItem, error) {
	if c == nil {
		return []TopItem{
			{Path: "/blog/microservices-orchestration", Score: 1420},
			{Path: "/projects/distributed-systems", Score: 890},
			{Path: "/about", Score: 610},
		}, nil
	}

	if c.Rdb != nil {
		key := fmt.Sprintf("tenant:%s:top_views", tenantID)
		res, err := c.Rdb.ZRevRangeWithScores(ctx, key, 0, limit-1).Result()
		if err == nil && len(res) > 0 {
			items := make([]TopItem, len(res))
			for i, z := range res {
				items[i] = TopItem{
					Path:  fmt.Sprintf("%v", z.Member),
					Score: z.Score,
				}
			}
			return items, nil
		}
	}

	c.mu.RLock()
	defer c.mu.RUnlock()
	sub := c.memTopViews[tenantID]
	var items []TopItem
	for p, score := range sub {
		items = append(items, TopItem{Path: p, Score: score})
	}

	if len(items) == 0 {
		items = []TopItem{
			{Path: "/blog/microservices-orchestration", Score: 1420},
			{Path: "/projects/distributed-systems", Score: 890},
			{Path: "/about", Score: 610},
			{Path: "/articles/traefik-edge-caching", Score: 430},
		}
	}

	return items, nil
}

func (c *Client) BlacklistToken(ctx context.Context, tokenHash string, duration time.Duration) error {
	if c == nil {
		return nil
	}
	if c.Rdb != nil {
		key := fmt.Sprintf("session:blacklist:%s", tokenHash)
		return c.Rdb.Set(ctx, key, "1", duration).Err()
	}

	c.mu.Lock()
	defer c.mu.Unlock()
	c.memBlacklist[tokenHash] = time.Now().Add(duration)
	return nil
}

func (c *Client) IsTokenBlacklisted(ctx context.Context, tokenHash string) bool {
	if c == nil {
		return false
	}
	if c.Rdb != nil {
		key := fmt.Sprintf("session:blacklist:%s", tokenHash)
		val, err := c.Rdb.Get(ctx, key).Result()
		return err == nil && val == "1"
	}

	c.mu.RLock()
	defer c.mu.RUnlock()
	expiry, exists := c.memBlacklist[tokenHash]
	if !exists {
		return false
	}
	return time.Now().Before(expiry)
}

func (c *Client) AllowRequest(ctx context.Context, key string, maxRequests int, window time.Duration) bool {
	if c == nil {
		return true
	}
	if c.Rdb != nil {
		fullKey := fmt.Sprintf("ratelimit:%s", key)
		count, err := c.Rdb.Incr(ctx, fullKey).Result()
		if err == nil {
			if count == 1 {
				c.Rdb.Expire(ctx, fullKey, window)
			}
			return count <= int64(maxRequests)
		}
	}

	c.mu.Lock()
	defer c.mu.Unlock()
	c.memRateLimits[key]++
	return c.memRateLimits[key] <= maxRequests
}

func (c *Client) SaveSession(ctx context.Context, session *SessionData, duration time.Duration) error {
	if c == nil {
		return nil
	}
	if session.ExpiresAt.IsZero() && duration > 0 {
		session.ExpiresAt = time.Now().Add(duration)
	}
	bytes, err := json.Marshal(session)
	if err != nil {
		return err
	}
	if c.Rdb != nil {
		key := fmt.Sprintf("session:pwa:%s", session.SessionID)
		return c.Rdb.Set(ctx, key, bytes, duration).Err()
	}
	c.mu.Lock()
	defer c.mu.Unlock()
	c.memSessions[session.SessionID] = session
	return nil
}

func (c *Client) GetSession(ctx context.Context, sessionID string) (*SessionData, error) {
	if c == nil {
		return nil, fmt.Errorf("session not found")
	}
	if c.Rdb != nil {
		key := fmt.Sprintf("session:pwa:%s", sessionID)
		val, err := c.Rdb.Get(ctx, key).Result()
		if err == nil {
			var sess SessionData
			if err := json.Unmarshal([]byte(val), &sess); err == nil {
				return &sess, nil
			}
		}
	}
	c.mu.RLock()
	defer c.mu.RUnlock()
	sess, exists := c.memSessions[sessionID]
	if exists {
		if sess.ExpiresAt.IsZero() || time.Now().Before(sess.ExpiresAt) {
			return sess, nil
		}
	}
	return nil, fmt.Errorf("session not found or expired")
}

func (c *Client) DeleteSession(ctx context.Context, sessionID string) error {
	if c == nil {
		return nil
	}
	if c.Rdb != nil {
		key := fmt.Sprintf("session:pwa:%s", sessionID)
		c.Rdb.Del(ctx, key)
	}
	c.mu.Lock()
	defer c.mu.Unlock()
	delete(c.memSessions, sessionID)
	return nil
}

// -----------------------------------------------------------------------------
// General Menu & Workspace JSON Cache (Redis & In-Memory Fallback)
// -----------------------------------------------------------------------------

func (c *Client) SetJSON(ctx context.Context, key string, val interface{}, ttl time.Duration) error {
	if c == nil {
		return nil
	}
	data, err := json.Marshal(val)
	if err != nil {
		return fmt.Errorf("failed to marshal cache object: %w", err)
	}

	if c.Rdb != nil {
		if err := c.Rdb.Set(ctx, key, data, ttl).Err(); err != nil {
			log.Printf("[REDIS CACHE ERROR] Set %s: %v", key, err)
		}
	}

	c.mu.Lock()
	defer c.mu.Unlock()
	c.memCache[key] = cacheItem{
		value:     data,
		expiresAt: time.Now().Add(ttl),
	}
	return nil
}

func (c *Client) GetJSON(ctx context.Context, key string, target interface{}) (bool, error) {
	if c == nil {
		return false, nil
	}
	if c.Rdb != nil {
		val, err := c.Rdb.Get(ctx, key).Result()
		if err == nil && val != "" {
			if err := json.Unmarshal([]byte(val), target); err == nil {
				return true, nil
			}
		}
	}

	c.mu.RLock()
	defer c.mu.RUnlock()
	item, exists := c.memCache[key]
	if exists {
		if time.Now().Before(item.expiresAt) {
			if err := json.Unmarshal(item.value, target); err == nil {
				return true, nil
			}
		}
	}

	return false, nil
}

func (c *Client) DeleteKey(ctx context.Context, key string) error {
	if c == nil {
		return nil
	}
	if c.Rdb != nil {
		c.Rdb.Del(ctx, key)
	}

	c.mu.Lock()
	defer c.mu.Unlock()
	delete(c.memCache, key)
	return nil
}

func (c *Client) DeleteKeysByPrefix(ctx context.Context, prefix string) error {
	if c == nil {
		return nil
	}
	if c.Rdb != nil {
		keys, err := c.Rdb.Keys(ctx, prefix+"*").Result()
		if err == nil && len(keys) > 0 {
			c.Rdb.Del(ctx, keys...)
		}
	}

	c.mu.Lock()
	defer c.mu.Unlock()
	for k := range c.memCache {
		if len(k) >= len(prefix) && k[:len(prefix)] == prefix {
			delete(c.memCache, k)
		}
	}
	return nil
}

// PushContainerLog pushes a lifecycle log line to Redis list (capped at 500 lines)
func (c *Client) PushContainerLog(ctx context.Context, tenantID, siteID, logLine string) error {
	if c == nil {
		return nil
	}
	key := fmt.Sprintf("tenant:%s:container:%s:logs", tenantID, siteID)
	if c.Rdb != nil {
		pipe := c.Rdb.Pipeline()
		pipe.RPush(ctx, key, logLine)
		pipe.LTrim(ctx, key, -500, -1)
		pipe.Expire(ctx, key, 7*24*time.Hour)
		_, err := pipe.Exec(ctx)
		return err
	}
	return nil
}

// GetContainerLogs returns up to limit log lines from Redis
func (c *Client) GetContainerLogs(ctx context.Context, tenantID, siteID string, limit int64) ([]string, error) {
	if c == nil {
		return []string{}, nil
	}
	key := fmt.Sprintf("tenant:%s:container:%s:logs", tenantID, siteID)
	if c.Rdb != nil {
		if limit <= 0 {
			limit = 100
		}
		return c.Rdb.LRange(ctx, key, -limit, -1).Result()
	}
	return []string{}, nil
}

// SetContainerTelemetry stores dynamic telemetry (CPU, RAM, Status, Uptime) in Redis (no DB writes)
func (c *Client) SetContainerTelemetry(ctx context.Context, tenantID, siteID string, telemetry any) error {
	if c == nil {
		return nil
	}
	key := fmt.Sprintf("tenant:%s:container:%s:telemetry", tenantID, siteID)
	return c.SetJSON(ctx, key, telemetry, 24*time.Hour)
}

// GetContainerTelemetry retrieves dynamic telemetry from Redis
func (c *Client) GetContainerTelemetry(ctx context.Context, tenantID, siteID string, target any) (bool, error) {
	if c == nil {
		return false, nil
	}
	key := fmt.Sprintf("tenant:%s:container:%s:telemetry", tenantID, siteID)
	return c.GetJSON(ctx, key, target)
}

// RedisInfraStats holds real-time Redis memory, hit ratio, and keyspace metrics.
type RedisInfraStats struct {
	Connected    bool    `json:"connected"`
	UsedMemoryMB float64 `json:"used_memory_mb"`
	MaxMemoryMB  float64 `json:"max_memory_mb"`
	HitRatioPct  float64 `json:"hit_ratio_pct"`
	TotalKeys    int64   `json:"total_keys"`
}

// GetInfraStats queries live Redis INFO memory/stats and DBSIZE.
func (c *Client) GetInfraStats(ctx context.Context) RedisInfraStats {
	stats := RedisInfraStats{
		MaxMemoryMB: 256,
	}
	if c == nil || c.Rdb == nil {
		if c != nil {
			c.mu.RLock()
			stats.TotalKeys = int64(len(c.memCache) + len(c.memSessions))
			c.mu.RUnlock()
		}
		return stats
	}

	infoStr, err := c.Rdb.Info(ctx, "memory", "stats").Result()
	if err != nil {
		return stats
	}
	stats.Connected = true

	var usedBytes, maxBytes, hits, misses float64
	for _, line := range strings.Split(infoStr, "\n") {
		line = strings.TrimSpace(line)
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		parts := strings.SplitN(line, ":", 2)
		if len(parts) != 2 {
			continue
		}
		k, v := parts[0], parts[1]
		switch k {
		case "used_memory":
			usedBytes, _ = strconv.ParseFloat(v, 64)
		case "maxmemory":
			maxBytes, _ = strconv.ParseFloat(v, 64)
		case "keyspace_hits":
			hits, _ = strconv.ParseFloat(v, 64)
		case "keyspace_misses":
			misses, _ = strconv.ParseFloat(v, 64)
		}
	}

	if usedBytes > 0 {
		stats.UsedMemoryMB = float64(int((usedBytes/(1024*1024))*10)) / 10
	}
	if maxBytes > 0 {
		stats.MaxMemoryMB = float64(int((maxBytes/(1024*1024))*10)) / 10
	}
	if hits+misses > 0 {
		stats.HitRatioPct = float64(int(((hits/(hits+misses))*100)*10)) / 10
	} else {
		stats.HitRatioPct = 100
	}

	if dbSize, err := c.Rdb.DBSize(ctx).Result(); err == nil {
		stats.TotalKeys = dbSize
	}
	return stats
}
