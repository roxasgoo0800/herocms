# ==============================================================================
# Stage 1: Build Native Go Log Gateway (08-logs)
# ==============================================================================
FROM golang:alpine AS builder
WORKDIR /app

ENV GOTOOLCHAIN=local \
    CGO_ENABLED=0

RUN apk add --no-cache git ca-certificates

COPY go.mod ./
COPY cmd/ ./cmd/
COPY internal/ ./internal/

RUN GOOS=linux go build -ldflags="-s -w" -o logs-gateway ./cmd/server/main.go

# ==============================================================================
# Stage 2: Minimal Runtime Container (Zero Shell Overhead)
# ==============================================================================
FROM alpine:3.20
WORKDIR /app

RUN apk --no-cache add ca-certificates tzdata

COPY --from=builder /app/logs-gateway /app/logs-gateway

ENV PORT=8088 \
    LOKI_URL=http://loki:3100 \
    TRAEFIK_ACCESS_LOG_PATH=/var/log/traefik/access.log

EXPOSE 8088

CMD ["/app/logs-gateway"]
