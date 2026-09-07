# Preparation Logs (DSA) Module

## Overview
Previously called "DSA Logs". Tracks three types of preparation:
- **DSA Problems** (type=DSA): LeetCode-style problems
- **System Design** (type=SystemDesign): architecture study sessions
- **Learning Log** (type=Learning): articles, videos, books, courses

## Key Files
| File | Role |
|---|---|
| `server/routes/dsa.js` | All backend routes |
| `client/src/store/useDSAStore.js` | Zustand store (entries, stats, analytics) |
| `client/src/pages/DSALog.jsx` | Main page with tabs, stats, table |
| `client/src/components/dsa/DSAForm.jsx` | Create/Edit modal |
| `client/src/components/dsa/DSAEntryModal.jsx` | Read-only detail view modal |
| `client/src/components/dsa/DSATable.jsx` | Filterable entry list |
| `client/src/components/dsa/ActivityHeatmap.jsx` | GitHub-style solve heatmap |

## API Routes (`/api/dsa`)
- `GET /` — list all (filters: `type`, `operation_id`, `difficulty`, `status`)
- `GET /stats` — aggregate stats (streak, this_week, total, activity heatmap)
- `GET /analytics` — comprehensive analytics for the Analytics page
- `POST /` — create entry (multipart/form-data with optional `solution_pic`)
- `PUT /:id` — update entry
- `DELETE /:id` — delete entry

## time_taken Field
- Stored as **INTEGER seconds** in `dsa_entries.time_taken`
- Added via migration: `server/scripts/migrate_time_taken.js`
- UI: `TimePicker` component in `DSAForm.jsx` (HH:MM:SS inputs, auto-focus on fill)
- Display: `formatTime(secs)` helper in `DSAEntryModal.jsx` (shown in Details panel)
- Analytics: drives all timing charts in `/analytics` → DSA tab

## Plan Linking
- Logs are linked to Study Plans via `study_plan_dsa` join table
- `plan_ids` array sent in FormData as JSON string, parsed by `parseFormData()`
- On edit: old links deleted, new links inserted (transactionally)
- Stats in study plans JOIN this table — they do NOT use date overlap

## Markdown Rendering
- Uses `react-markdown` + `remark-gfm` + `react-syntax-highlighter` (vscDarkPlus theme)
- `pre` component is overridden to `<>{children}</>` to prevent double-box wrapping
- Code block detection: `match || String(children).includes('\n')`
- Inline code: `bg-black/40 text-emerald-300` badge style
