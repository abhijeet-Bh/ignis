# Data Model

## Tables

### `dsa_entries` — Preparation Logs
| Column | Type | Notes |
|---|---|---|
| id | INTEGER PK | Auto-increment |
| title | TEXT | Problem/resource title |
| type | TEXT | DSA \| SystemDesign \| Learning |
| platform | TEXT | LeetCode, HackerRank, etc. |
| difficulty | TEXT | Easy \| Medium \| Hard (DSA only) |
| category | TEXT | JSON array of tag strings: `["Arrays","DP"]` |
| status | TEXT | Solved \| Attempted \| Revisit \| Studied \| InProgress \| ToReview \| Completed \| To Read |
| approach | TEXT | Markdown — approach notes (DSA/SD) |
| time_complexity | TEXT | e.g. O(n log n) |
| space_complexity | TEXT | e.g. O(n) |
| url | TEXT | Problem URL |
| rating | INTEGER | 1–5 confidence/usefulness |
| resource_type | TEXT | Article \| Video \| Course \| Book \| Podcast (Learning only) |
| notes | TEXT | Markdown — general notes (SD/Learning) |
| key_learnings | TEXT | Markdown — key takeaways |
| video_url | TEXT | YouTube or other video |
| problem_description | TEXT | Markdown — problem statement |
| test_cases | TEXT | Markdown — test cases |
| solution_pic | TEXT | Path: `/uploads/dsa-<timestamp>.jpg` |
| solved_at | TEXT | ISO date string |
| time_taken | INTEGER | **Time in seconds** (e.g. 1530 = 25m30s). DSA only. |
| operation_id | INTEGER | FK → operations.id |
| created_at | TEXT | datetime('now') default |

**Important**: `category` is stored as JSON string. Always `JSON.parse()` on read, `JSON.stringify()` on write.

### `study_plan_dsa` — Join table (M:N)
| Column | Notes |
|---|---|
| plan_id | FK → study_plans.id ON DELETE CASCADE |
| dsa_id | FK → dsa_entries.id ON DELETE CASCADE |

This is how logs are explicitly linked to study plans (not date-based).

### `study_plans`
Key fields: `status` (ACTIVE|PAUSED|COMPLETED|ABANDONED), `pause_count` (max 3), `start_date_changes`/`end_date_changes` (max 3 each), `current_pause_start`.

### `jobs`, `operations`, `user_settings`
See schema.sql for full column lists.

## Relationship Diagram
```
operations (1) ──< dsa_entries (M)
operations (1) ──< jobs (M)
operations (1) ──< study_plans (M)
study_plans (M) >──< dsa_entries (M)   via study_plan_dsa
```
