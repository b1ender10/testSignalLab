# smoke-observability

Quick manual smoke aligned with the assignment:

1. `docker compose up -d`
2. Open http://localhost:3000 — run **system_error**
3. http://localhost:3001/metrics — `signal_lab_scenarios_total` increased
4. http://localhost:3100/ready — Loki healthy
5. http://localhost:3000/grafana — Signal Lab dashboard (login `admin` / `admin`)
6. Sentry — error appears if `SENTRY_DSN` is set for `api`
