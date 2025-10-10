#!/bin/bash

# 🛑 PonyXpress Stop Services Script
# ==================================

echo "🛑 Stopping PonyXpress Platform Services..."
echo "============================================"

# Find and stop Node.js processes
echo "🔍 Finding PonyXpress processes..."
PIDS=$(ps aux | grep "node.*fixed-backend-server" | grep -v grep | awk '{print $2}')

if [ -z "$PIDS" ]; then
    echo "ℹ️ No PonyXpress processes found running"
else
    echo "🛑 Stopping processes: $PIDS"
    for PID in $PIDS; do
        echo "Stopping process $PID..."
        kill $PID
        sleep 1
        
        # Force kill if still running
        if kill -0 $PID 2>/dev/null; then
            echo "Force killing process $PID..."
            kill -9 $PID
        fi
    done
fi

# Wait a moment
sleep 2

# Verify all processes stopped
echo "🔍 Verifying processes stopped..."
REMAINING=$(ps aux | grep "node.*fixed-backend-server" | grep -v grep)
if [ -z "$REMAINING" ]; then
    echo "✅ All PonyXpress processes stopped successfully"
else
    echo "⚠️ Some processes may still be running:"
    echo "$REMAINING"
fi

echo ""
echo "🛑 PonyXpress Platform stopped!"
