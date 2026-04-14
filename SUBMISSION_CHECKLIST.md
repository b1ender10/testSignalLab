# Submission checklist

- [ ] `docker compose up -d` succeeds on a clean machine
- [ ] UI: http://localhost:3000 loads and scenarios run
- [ ] Metrics: http://localhost:3001/metrics shows `signal_lab_*`
- [ ] Loki: http://localhost:3100/ready returns `ready`
- [ ] Grafana: http://localhost:3000/grafana (or http://localhost:3002) — Signal Lab dashboard
- [ ] Sentry: error visible for `system_error` when `SENTRY_DSN` is set
- [ ] `.cursor/rules`, `.cursor/skills` (incl. observability + orchestrator), `.cursor/commands`, `.cursor/hooks.json`
- [ ] README demo path matches actual ports
