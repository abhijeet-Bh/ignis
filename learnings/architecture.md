# Architecture

## Stack
- **Frontend**: React 19 + Vite, Zustand (state), Axios (API), Tailwind CSS + `@tailwindcss/typography`, Framer Motion, Recharts, react-markdown + react-syntax-highlighter
- **Backend**: Node.js + Express (routes in `server/routes/`)
- **Database**: SQLite via `better-sqlite3` (synchronous, no async/await)
- **File uploads**: `multer` middleware, files saved to `server/uploads/`

## Folder Structure
```
ignis/
  client/
    src/
      pages/         — Top-level page components (Dashboard, DSALog, Analytics, etc.)
      components/    — Sub-components grouped by feature (dsa/, jobs/, analytics/, layout/, etc.)
      store/         — Zustand stores (one per feature domain)
      services/      — api.js: axios abstraction for all API calls
  server/
    routes/          — Express route files (dsa.js, jobs.js, studyPlan.js, etc.)
    db/
      database.js    — better-sqlite3 singleton
      schema.sql     — Schema reference (run manually or on init)
    uploads/         — Uploaded files (solution pics, logos)
    scripts/         — One-off migration scripts
  learnings/         — This folder: living documentation
  start.sh           — Starts both client (port 5173) and server (port 3001)
```

## Key Conventions
- All API calls go through `http://<hostname>:3001/api/<resource>`
- Files uploaded through multer are served statically from `/uploads/`
- SQLite is synchronous — no `await` in server-side DB calls
- All JSON column values (like `category` in dsa_entries) are stored as JSON strings and parsed on read
- FormData is used whenever there's a file upload possibility (even if no file is being sent that time)
