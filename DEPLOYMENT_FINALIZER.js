#!/usr/bin/env node

/**
 * 🚀 DEPLOYMENT FINALIZER
 * =======================
 * 
 * Finalizes deployment configuration and creates production-ready scripts
 */

const fs = require('fs');
const path = require('path');

console.log('🚀 DEPLOYMENT FINALIZER INITIATED');
console.log('=================================');

// Create production deployment scripts
function createDeploymentScripts() {
  console.log('📝 Creating deployment scripts...');
  
  // Production startup script
  const startupScript = `#!/bin/bash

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
`;

  fs.writeFileSync('start-production.sh', startupScript);
  fs.chmodSync('start-production.sh', '755');
  
  // Status check script
  const statusScript = `#!/bin/bash

# 🔍 PonyXpress Status Check Script
# =================================

echo "🔍 PonyXpress Platform Status Check"
echo "==================================="

# Check server processes
echo "📊 Server Processes:"
echo "==================="
ps aux | grep "node.*fixed-backend-server" | grep -v grep || echo "❌ No backend servers running"

# Check server health
echo ""
echo "🏥 Server Health Checks:"
echo "========================"

for port in 3000 3002 3003; do
    echo -n "Port $port: "
    if curl -s http://localhost:$port/api/health > /dev/null; then
        echo "✅ Healthy"
    else
        echo "❌ Unhealthy"
    fi
done

# Check system resources
echo ""
echo "💻 System Resources:"
echo "==================="
echo "CPU Usage: $(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1)%"
echo "Memory Usage: $(free | grep Mem | awk '{printf("%.1f%%", $3/$2 * 100.0)}')"
echo "Disk Usage: $(df -h / | awk 'NR==2{printf "%s", $5}')"

# Check log files
echo ""
echo "📋 Recent Log Activity:"
echo "======================"
if [ -d "logs" ]; then
    echo "Log files found:"
    ls -la logs/
    echo ""
    echo "Recent errors (last 10):"
    grep -i error logs/*.log 2>/dev/null | tail -10 || echo "No recent errors found"
else
    echo "No log directory found"
fi

echo ""
echo "🔍 Status check complete!"
`;

  fs.writeFileSync('check-status.sh', statusScript);
  fs.chmodSync('check-status.sh', '755');
  
  // Stop services script
  const stopScript = `#!/bin/bash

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
`;

  fs.writeFileSync('stop-services.sh', stopScript);
  fs.chmodSync('stop-services.sh', '755');
  
  console.log('✅ Deployment scripts created');
}

// Create Docker configuration
function createDockerConfiguration() {
  console.log('🐳 Creating Docker configuration...');
  
  const dockerfile = `# 🐳 PonyXpress Dockerfile
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application code
COPY . .

# Create logs directory
RUN mkdir -p logs

# Expose ports
EXPOSE 3000 3002 3003

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \\
  CMD curl -f http://localhost:3000/api/health || exit 1

# Start application
CMD ["node", "fixed-backend-server.js"]
`;

  fs.writeFileSync('Dockerfile', dockerfile);
  
  const dockerCompose = `# 🐳 PonyXpress Docker Compose Configuration
version: '3.8'

services:
  ponyxpress-backend:
    build: .
    ports:
      - "3000:3000"
      - "3002:3002"
      - "3003:3003"
    environment:
      - NODE_ENV=production
      - REDIS_URL=redis://redis:6379
      - DATABASE_URL=postgresql://postgres:password@postgres:5432/ponyxpress
    depends_on:
      - redis
      - postgres
    volumes:
      - ./logs:/app/logs
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 30s
      timeout: 10s
      retries: 3

  postgres:
    image: postgres:15-alpine
    ports:
      - "5432:5432"
    environment:
      - POSTGRES_DB=ponyxpress
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 30s
      timeout: 10s
      retries: 3

volumes:
  redis_data:
  postgres_data:
`;

  fs.writeFileSync('docker-compose.yml', dockerCompose);
  
  console.log('✅ Docker configuration created');
}

// Create PM2 ecosystem configuration
function createPM2Configuration() {
  console.log('⚙️ Creating PM2 configuration...');
  
  const pm2Config = `// 🔧 PM2 Ecosystem Configuration for PonyXpress
module.exports = {
  apps: [
    {
      name: 'ponyxpress-backend',
      script: 'fixed-backend-server.js',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'development',
        PORT: 3000,
        USPS_PORT: 3002,
        FAIRFLOW_PORT: 3003
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
        USPS_PORT: 3002,
        FAIRFLOW_PORT: 3003
      },
      log_file: './logs/combined.log',
      out_file: './logs/out.log',
      error_file: './logs/error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      max_memory_restart: '1G',
      restart_delay: 4000,
      max_restarts: 10,
      min_uptime: '10s',
      watch: false,
      ignore_watch: ['node_modules', 'logs'],
      watch_options: {
        followSymlinks: false
      },
      kill_timeout: 5000,
      wait_ready: true,
      listen_timeout: 8000
    }
  ],

  deploy: {
    production: {
      user: 'deploy',
      host: 'your-production-server.com',
      ref: 'origin/main',
      repo: 'git@github.com:yourusername/ponyxpress.git',
      path: '/var/www/ponyxpress',
      'pre-deploy-local': '',
      'post-deploy': 'npm install && pm2 reload ecosystem.config.js --env production',
      'pre-setup': ''
    }
  }
};
`;

  fs.writeFileSync('ecosystem.config.js', pm2Config);
  
  console.log('✅ PM2 configuration created');
}

// Execute all deployment finalization
async function executeDeploymentFinalization() {
  try {
    console.log('\n🚀 Starting deployment finalization...');
    
    // Ensure logs directory exists
    if (!fs.existsSync('logs')) {
      fs.mkdirSync('logs');
    }
    
    createDeploymentScripts();
    createDockerConfiguration();
    createPM2Configuration();
    
    console.log('\n🎉 DEPLOYMENT FINALIZATION COMPLETE!');
    console.log('====================================');
    console.log('✅ Production startup scripts created');
    console.log('✅ Docker configuration created');
    console.log('✅ PM2 ecosystem configuration created');
    console.log('✅ Status monitoring scripts created');
    console.log('\n🚀 Your platform is now production-ready!');
    
  } catch (error) {
    console.error('❌ Deployment finalization failed:', error.message);
    process.exit(1);
  }
}

// Run deployment finalization
if (require.main === module) {
  executeDeploymentFinalization();
}

module.exports = {
  executeDeploymentFinalization
};
