#!/bin/bash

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
