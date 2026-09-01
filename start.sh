#!/bin/bash
# start.sh - Launch script for Operation Dualis

echo "🚀 Starting Operation Dualis..."

# Function to handle exit
cleanup() {
  echo ""
  echo "🛑 Shutting down Operation Dualis..."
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
npm run dev &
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

echo "✅ Operation Dualis is running!"
echo "Press Ctrl+C to stop both servers."

# Wait for background processes
wait $BACKEND_PID $FRONTEND_PID
