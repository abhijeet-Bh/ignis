# Changelog

## 2025-09 (Current session)

### Multi-plan support
- Added `study_plans` table with ACTIVE/PAUSED/COMPLETED/ABANDONED statuses
- Plan list page with pill-shaped status tabs
- Date change credits (max 3 per field), pause credits (max 3)
- Restart option on completed plans

### Explicit log–plan linking
- Added `study_plan_dsa` join table
- Migration script: `server/scripts/migrate_plans.js` (backfilled historical data)
- `DSAForm.jsx`: PlanPicker component for manual plan association
- Study plan stats now JOIN `study_plan_dsa` instead of date arithmetic

### DSA Time Tracking
- Added `time_taken INTEGER` column to `dsa_entries` (seconds)
- Migration: `server/scripts/migrate_time_taken.js`
- `DSAForm.jsx`: TimePicker component (HH:MM:SS with auto-focus)
- `DSAEntryModal.jsx`: displays formatted time in Details panel
- Backend: `GET /api/dsa/analytics` endpoint with comprehensive queries

### Analytics Page
- New `/analytics` route and `Analytics.jsx` page
- `DSAAnalytics.jsx`: 7 chart sections (KPIs, timing by difficulty, solve volume, trend, categories, fastest/slowest, distributions)
- Uses `recharts` (already in deps)
- Operation filter dropdown (null = all operations)

### Preparation Logs rename
- "DSA Log" renamed to "Preparation Logs" throughout UI
- Sidebar, page header, stat labels updated

### Markdown code block fix
- Replaced `prose-code`/`prose-pre` Tailwind classes with custom `code` component
- Uses `react-syntax-highlighter` (Prism, vscDarkPlus) for block code
- `pre` overridden to fragment to prevent double-box wrapping
