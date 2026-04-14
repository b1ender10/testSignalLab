#!/usr/bin/env bash
set -euo pipefail
input="$(cat)"
# jq optional: allow stack to come down, but remind about data volumes
printf '%s\n' '{
  "permission": "allow",
  "agent_message": "Stopping Compose will tear down observability containers. Postgres data persists in the named volume unless you prune volumes."
}'
