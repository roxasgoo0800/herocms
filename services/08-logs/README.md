# Service 08 — Centralized Log Observability (`08-logs`)

Stack observabilitas log standar industri berbasis **Grafana Loki + Grafana Alloy + Go Log Gateway (`08-logs`)** untuk HeroCMS Platform.

## Komponen
1. **Grafana Loki (`loki/loki-config.yml`)**: Log storage engine TSDB v13 dengan retensi 7 hari (`168h`), kompaksi otomatis, dan port HTTP `3100`.
2. **Grafana Alloy (`alloy/config.alloy`)**: Telemetry collector terpadu yang memanen:
   - **Docker Container Stdout/Stderr** via `/var/run/docker.sock` (`discovery.docker` + relabeling `container`, `service`, `herocms_tenant_id`, `herocms_site_id`).
   - **Traefik v3 JSON Access Logs** via `/var/log/traefik/access.log` dengan ekstraksi status HTTP, latensi (`Duration`), router, dan path.
   - **Security Scrubbing Stage**: Redaksi otomatis `Bearer`, `token=`, `password=`, dan `secret=` sebelum masuk ke Loki.
3. **Custom Go Log Gateway (`cmd/server/main.go`, port `8088`)**:
   - Guard keamanan `X-HeroCMS-Internal-Secret` (constant-time compare).
   - Validasi parameter anti **LogQL Injection** & **DoS limit** (`limit <= 500`, `search <= 256` karakter).
   - Fallback otomatis membaca `/var/log/traefik/access.log` jika Loki belum menyala di lingkungan dev lokal.

## Endpoint API
- `GET /healthz` — Liveness probe publik
- `GET /readyz` — Readiness probe + status koneksi Loki
- `GET /api/v1/logs/query` — Query terpusat (`timeframe`, `source`, `level`, `service`, `container`, `tenant_id`, `search`, `limit`)
- `GET /api/v1/logs/labels` — Daftar label aktif (`containers`, `services`, `sources`, `levels`)
