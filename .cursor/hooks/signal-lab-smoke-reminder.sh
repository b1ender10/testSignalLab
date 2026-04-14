#!/usr/bin/env bash
set -euo pipefail
# Consume hook input
cat >/dev/null || true
printf '%s\n' '{
  "followup_message": "Signal Lab: docker compose up -d → http://localhost:3000 → Run system_error → /metrics → /3100/ready → /grafana (admin/admin) → Sentry if DSN set."
}'
