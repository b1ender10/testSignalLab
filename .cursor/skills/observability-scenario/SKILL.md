---
name: observability-scenario
description: Add or change a Signal Lab scenario with metrics, logs, Sentry, and Grafana visibility.
---

# Observability scenario skill

Use when adding a scenario under `apps/api/src/scenario` or wiring new signals to Grafana/Loki/Prometheus.

## Checklist

1. **Prisma**: If you need new fields, edit `apps/api/prisma/schema.prisma`, run `npm run prisma:migrate:dev -w api` locally, commit migration SQL.
2. **DTO**: Extend `SCENARIOS` in `create-scenario.dto.ts` and mirror options in `apps/web` form.
3. **Service**: In `ScenarioService.executeScenario`, implement behavior. Always log `{ msg, runId, scenario, service: "signal-lab-api" }`.
4. **Metrics**: Call `MetricsService.recordScenario` for success/error paths; add new counters/histograms in `MetricsService` if needed and scrape stays on `/metrics`.
5. **Sentry**: Use `Sentry.captureException` for real errors; keep intentional demo errors explicit in the message.
6. **Grafana**: Update `infra/grafana/provisioning/dashboards/json/signal-lab.json` or add a new panel; reload Compose or re-provision.
7. **Promtail**: Ensure API container keeps JSON logs to stdout (no file-only logging).

## Verify

- `curl -s localhost:3001/metrics | grep signal_lab`
- Grafana Explore: `{service="signal-lab-api"}` in Loki
- Run once from UI and confirm DB row + dashboard movement
