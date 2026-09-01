# Operation Dualis

A full-stack Job Switch Preparation Tracker web application built with React.js, TailwindCSS, Framer Motion, and SQLite.

## Features (Phase 1: Job Tracker)
- **Job Applications Management**: Track company, role, status, salary, and priority.
- **Interactive UI**: Animated components with Framer Motion, beautiful layouts with TailwindCSS.
- **Analytics**: Funnel charts, status donuts, and priority breakdowns using Recharts.
- **Local Database**: Embedded SQLite database (`better-sqlite3`) for zero-configuration local persistence.

## Tech Stack
- **Frontend**: React 18, Vite, TailwindCSS v3, Framer Motion, Zustand, React Router v6
- **Backend**: Node.js, Express
- **Database**: SQLite

## Getting Started

A one-click launch script is provided for macOS/Linux environments.

1. Clone or navigate to the project directory.
2. Ensure you have [Node.js](https://nodejs.org/) installed.
3. Make the start script executable (if it isn't already):
   ```bash
   chmod +x start.sh
   ```
4. Run the script:
   ```bash
   ./start.sh
   ```

The script will automatically install all dependencies for both the client and server, start the backend on port `3001`, start the frontend on port `5173`, and open the application in your default browser.
