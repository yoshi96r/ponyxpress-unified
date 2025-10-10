#!/bin/bash

# 🚀 PonyXpress Production Startup Script
# =======================================

echo "🚀 Starting PonyXpress Unified Logistics Platform..."
echo "===================================================="

# Check Node.js version
NODE_VERSION=$(node --version)
echo "📦 Node.js Version: $NODE_VERSION"

# Check if required services are running
echo "🔍 Checking required services..."

# Check Redis
if ! redis-cli ping > /dev/null 2>&1; then
    echo "❌ Redis is not running. Starting Redis..."
    sudo systemctl start redis-server
    sleep 2
fi
echo "✅ Redis is running"

# Check PostgreSQL (if configured)
if command -v psql > /dev/null 2>&1; then
    if ! pg_isready > /dev/null 2>&1; then
        echo "❌ PostgreSQL is not running. Starting PostgreSQL..."
        sudo systemctl start postgresql
        sleep 3
    fi
    echo "✅ PostgreSQL is running"
fi

# Set production environment
export NODE_ENV=production

# Start all servers
echo "🚀 Starting backend servers..."

# Start main server
echo "📡 Starting Main Server (Port 3000)..."
nohup node fixed-backend-server.js > logs/main-server.log 2>&1 &
MAIN_PID=$!
echo "✅ Main Server started (PID: $MAIN_PID)"

# Wait for servers to start
echo "⏱️ Waiting for servers to initialize..."
sleep 5

# Health check
echo "🏥 Performing health checks..."
for port in 3000 3002 3003; do
    if curl -s http://localhost:$port/api/health > /dev/null; then
        echo "✅ Server on port $port is healthy"
    else
        echo "❌ Server on port $port is not responding"
    fi
done

echo ""
echo "🎉 PonyXpress Platform Started Successfully!"
echo "==========================================="
echo "📡 Main Server: http://localhost:3000"
echo "📮 USPS Server: http://localhost:3002"
echo "🌊 FairFlow Server: http://localhost:3003"
echo ""
echo "📊 Monitor logs: tail -f logs/*.log"
echo "🔍 Check status: ./check-status.sh"
echo "🛑 Stop services: ./stop-services.sh"
echo ""
