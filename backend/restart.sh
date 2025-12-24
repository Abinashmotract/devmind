#!/bin/bash

# DevMind Backend Restart Script
# This script restarts the backend server to pick up new environment variables

echo "🔄 Restarting DevMind backend server..."
echo ""

# Kill existing node processes on port 5000 (if any)
echo "Stopping existing server..."
lsof -ti:5000 | xargs kill -9 2>/dev/null || echo "No existing server found"

# Wait a moment
sleep 2

# Start the server
echo "Starting backend server..."
cd "$(dirname "$0")"
npm run dev

