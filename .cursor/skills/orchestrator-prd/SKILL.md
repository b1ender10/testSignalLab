---
name: orchestrator-prd
description: Small-context orchestrator for breaking PRDs into atomic agent tasks (multi-step execution).
---

# Orchestrator (PRD executor)

Use in a **fresh chat** when you have a large feature or a PRD file. Goal: **minimize context** and let smaller models handle bite-sized steps.

## Workflow

1. **Ingest**: Read only the PRD section titles + acceptance criteria list; ignore prose until a task needs it.
2. **Decompose**: Write a numbered backlog of **atomic tasks** (each ≤ 15 minutes, one file or one vertical slice). Mark dependencies (`2 → 1`).
3. **Budget**: Keep the active task description under ~40 lines in the prompt; paste **only** the snippet of PRD relevant to that task.
4. **Execute**: For each task, output:
   - **Goal** (one sentence)
   - **Files** (explicit paths)
   - **Done when** (testable)
5. **Delegate rule**: If using a sub-agent or a smaller model, give it **one task**, the **file list**, and **forbidden scope** (what not to touch).
6. **Verify**: After each task, run the smallest check (unit script, `curl`, or lint) before moving on.
7. **Stop**: When acceptance criteria are met, output a **summary diff map** (file → what changed) and **manual smoke steps** only.

## Anti-patterns

- Dumping the full PRD into every sub-call.
- Multi-file refactors in a single step without tests.
- Changing the locked stack (see `signal-lab-stack` rule) without explicit approval.

## Output template

```text
Task N/M: <title>
Inputs: <paths>
Steps: 1) … 2) …
Verify: <command or checklist>
Rollback: <what to revert>
```
