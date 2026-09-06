#!/bin/bash
# start.sh - Launch script for Ignis

# Check for -dev argument
ENV_MODE="production"
if [ "$1" = "-dev" ]; then
  ENV_MODE="development"
  echo "🛠️  Running in DEVELOPMENT mode (SQL logs enabled)..."
else
  echo "🚀 Running in PRODUCTION mode (SQL logs disabled by default)..."
  echo "💡 Tip: Run './start.sh -dev' to enable verbose SQL logs."
fi

# Function to handle exit
cleanup() {
  echo ""
  echo "🛑 Shutting down Ignis..."
  kill $(jobs -p) 2>/dev/null
  exit
}

# Trap SIGINT (Ctrl+C)
trap cleanup SIGINT

# 1. Install Backend Dependencies (if missing or package.json updated)
if [ ! -d "server/node_modules" ] || [ "server/package.json" -nt "server/node_modules" ]; then
  echo "📦 Installing backend dependencies (new/missing packages detected)..."
  cd server
  npm install
  touch node_modules # Updates the directory timestamp to match/exceed package.json
  cd ..
else
  echo "⚡ Backend dependencies up to date, skipping..."
fi

# 2. Install Frontend Dependencies (if missing or package.json updated)
if [ ! -d "client/node_modules" ] || [ "client/package.json" -nt "client/node_modules" ]; then
  echo "📦 Installing frontend dependencies (new/missing packages detected)..."
  cd client
  npm install
  touch node_modules # Updates the directory timestamp to match/exceed package.json
  cd ..
else
  echo "⚡ Frontend dependencies up to date, skipping..."
fi

# 3. Start Backend Server
echo "⚙️ Starting Backend server on port 3001..."
cd server
NODE_ENV=$ENV_MODE npm run dev &
BACKEND_PID=$!
cd ..

# 4. Start Frontend Server
echo "🎨 Starting Frontend server on port 5173..."
cd client
npm run dev -- --host &
FRONTEND_PID=$!
cd ..

# Wait a moment for Vite to start up
sleep 3

# 5. Open Browser (macOS)
echo "🌐 Opening browser..."
URL="http://localhost:5173"

# if ! open -a "Google Chrome" "$URL" 2>/dev/null; then
#   open "$URL"
# fi

open "$URL"

echo "✅ Ignis is running!"
echo "Press Ctrl+C to stop both servers."

# Wait for background processes
wait $BACKEND_PID $FRONTEND_PID