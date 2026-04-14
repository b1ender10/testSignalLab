---
name: compose-dev
description: Run and debug Signal Lab with Docker Compose (ports, env, rebuild order).
---

# Compose development skill

## One-shot

```bash
docker compose up -d --build
```

## Ports (host)

- `3000` — Next.js UI
- `3001` — Nest API + `/metrics`
- `3100` — Loki HTTP
- `3002` — Grafana direct (also proxied at `http://localhost:3000/grafana`)
- `9090` — Prometheus
- `5432` — Postgres

## Env

Copy `.env.example` to `.env` at repo root if you add secrets (`SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_URL`).

## Rebuild one service

```bash
docker compose build api web && docker compose up -d api web
```

## Logs

```bash
docker compose logs -f api
docker compose logs -f promtail
```
