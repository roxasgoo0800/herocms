# Changelog — Service 08 Logs (`08-logs`)

## 08-logs-v1.0.0 — 2026-12-14
### Added
- Initial release of `services/08-logs` centralized observability stack.
- Added Grafana Loki 3.x TSDB configuration (`loki/loki-config.yml`) with 7-day retention and filesystem compaction.
- Added Grafana Alloy pipeline (`alloy/config.alloy`) collecting Docker container stdout/stderr via `/var/run/docker.sock` and Traefik v3 JSON access logs (`/var/log/traefik/access.log`) with automatic credential/token redaction.
- Added Custom Go Log Gateway (`cmd/server/main.go`) exposing `/healthz`, `/readyz`, `/api/v1/logs/query`, and `/api/v1/logs/labels` with `X-HeroCMS-Internal-Secret` guard, anti-LogQL injection validation, and graceful Traefik file fallback.
- Added unit tests (`internal/loki/client_test.go`, `internal/handler/logs_test.go`) and black-box pentest suite (`pentest/logs_pentest_test.go`).
