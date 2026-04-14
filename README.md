# Signal Lab

Observability playground: Next.js UI → NestJS API → PostgreSQL, with **Prometheus**, **Grafana**, **Loki** (+ **Promtail**), and optional **Sentry**.

## Prerequisites

- Docker / Docker Compose
- Node 20+ (for local dev without Docker)

Install JS dependencies from the repo root:

```bash
npm install
```

## Run everything (recommended)

```bash
docker compose up -d --build
```

Stop:

```bash
docker compose down
```

### URLs (host)

| What | URL |
|------|-----|
| UI | http://localhost:3000 |
| API | http://localhost:3001 |
| Prometheus metrics | http://localhost:3001/metrics |
| Prometheus UI | http://localhost:9090 |
| Loki API | http://localhost:3100 |
| Loki ready | http://localhost:3100/ready |
| Grafana (direct) | http://localhost:3002 — login `admin` / `admin` |
| Grafana (via Next proxy) | http://localhost:3000/grafana |

Set `SENTRY_DSN` in `.env` (see `.env.example`) and pass it to the `api` service if you want Sentry events. Optionally set `NEXT_PUBLIC_SENTRY_URL` before building `web` so the UI links to your project.

## Demo script (≈15 minutes)

1. `docker compose up -d --build`
2. Open http://localhost:3000 — run **system_error** (and optionally **metric_spike** / **success_log**).
3. Open http://localhost:3001/metrics — search for `signal_lab_scenarios_total` / `signal_lab_scenario_duration_seconds`.
4. Open http://localhost:3100/ready — expect `ready`.
5. Open http://localhost:3000/grafana — **Dashboards → Signal Lab** (or browse provisioned dashboard).
6. Open your Sentry project — confirm an error for `system_error` when `SENTRY_DSN` is set.
7. Inspect `.cursor/` — rules, skills, commands, hooks.

## Local dev (without Docker)

Terminal 1 — Postgres:

```bash
docker compose up -d postgres
```

Terminal 2 — API:

```bash
export DATABASE_URL=postgresql://signal:signal@localhost:5432/signal?schema=public
npm run prisma:migrate:dev -w api   # first time
npm run start:dev -w api
```

Terminal 3 — Web:

```bash
export NEXT_PUBLIC_API_URL=http://localhost:3001
export GRAFANA_INTERNAL_URL=http://127.0.0.1:3002
npm run dev -w web
```

## Cursor AI layer

| Path | Purpose |
|------|---------|
| `.cursor/rules/` | Stack lock (`signal-lab-stack.mdc`) + Nest API conventions (`nest-api.mdc`) |
| `.cursor/skills/` | `observability-scenario`, `compose-dev`, `signal-lab-ui`, `orchestrator-prd` |
| `.cursor/commands/` | `compose-up`, `prisma-migrate`, `smoke-observability` |
| `.cursor/hooks.json` | Stop → smoke reminder; `docker compose down` → volume note |

**Orchestrator:** use skill `orchestrator-prd` in a fresh chat to split PRDs into atomic tasks with a tight context budget.

### Marketplace skills (enable in Cursor Settings → Marketplace)

These are commonly added from the Cursor marketplace for day-to-day work on this repo:

1. **create-rule** — keep project rules aligned with the locked stack.
2. **create-skill** — add new `.cursor/skills` without hand-writing YAML.
3. **create-hook** — evolve `.cursor/hooks.json` safely.
4. **update-cursor-settings** — tweak editor settings for TS/TSX monorepos.
5. **babysit** — PR/CI loop when the project grows tests.
6. **statusline** — surface git branch / workspace in the terminal.

## Project layout

```
apps/web/          # Next.js (App Router), shadcn-style UI, TanStack Query, RHF+Zod
apps/api/          # NestJS + Prisma + metrics + Sentry init
infra/             # Prometheus, Grafana provisioning, Promtail
```

## Scenarios

| Name | Behavior |
|------|----------|
| `system_error` | Throws after metrics; persists `error`, sends **Sentry** |
| `metric_spike` | Emits extra Prometheus samples |
| `success_log` | JSON log line only |
