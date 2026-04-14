---
name: signal-lab-ui
description: Frontend conventions for Signal Lab (Next app, TanStack Query, RHF).
---

# Signal Lab UI skill

## Stack

- `apps/web/src/app` — App Router pages; keep client components marked `"use client"` when using hooks.
- Data: TanStack Query in `Providers`; API base from `apiBase()` → `NEXT_PUBLIC_API_URL`.
- Forms: React Hook Form + Zod (`@hookform/resolvers/zod`).

## Adding UI

- Scenario select must stay in sync with `SCENARIOS` / DTO enum on the API.
- After mutations, `invalidateQueries` for `["runs"]`.
- External observability links use `NEXT_PUBLIC_*` env vars so Docker and localhost both work.
