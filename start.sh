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

# 1. Install Backend Dependencies
echo "📦 Installing backend dependencies..."
cd server
npm install
cd ..

# 2. Install Frontend Dependencies
echo "📦 Installing frontend dependencies..."
cd client
npm install
cd ..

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
open http://localhost:5173

echo "✅ Ignis is running!"
echo "Press Ctrl+C to stop both servers."

# Wait for background processes
wait $BACKEND_PID $FRONTEND_PID
