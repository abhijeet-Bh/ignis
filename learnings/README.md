# Ignis — Learnings & Context

A living knowledge base for the Ignis codebase. Every time a new feature is built, a bug is fixed, or an important design decision is made, it gets documented here so the next session doesn't need to re-scan all the code.

## Contents

| File | Description |
|---|---|
| [architecture.md](./architecture.md) | High-level system overview (client/server/DB split) |
| [data-model.md](./data-model.md) | Full schema docs with all tables, columns, constraints |
| [api-reference.md](./api-reference.md) | All backend routes with params and responses |
| [frontend-patterns.md](./frontend-patterns.md) | Store patterns, naming conventions, component style |
| [dsa-module.md](./dsa-module.md) | Preparation Logs module — data, routes, UI |
| [study-plan.md](./study-plan.md) | Study Plan module — complex logic, pausing, credits |
| [jobs-module.md](./jobs-module.md) | Job Tracker module |
| [changelog.md](./changelog.md) | History of notable changes |

## How to use this
When starting work on a feature, read the relevant file(s) first to get context without scanning the code. After completing work, **update the relevant file** or add entries to `changelog.md`.
