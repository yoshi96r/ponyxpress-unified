#!/bin/bash

# 🧪 Automated Test Runner
# ========================

echo "🧪 AUTOMATED TESTING SUITE EXECUTION"
echo "===================================="

# Set test environment
export NODE_ENV=test
export PORT=3001

# Start test servers
echo "🚀 Starting test servers..."
node fixed-backend-server.js &
SERVER_PID=$!

# Wait for servers to start
sleep 5

# Run unit tests
echo "🧪 Running unit tests..."
npm test -- --coverage

# Run integration tests
echo "🔗 Running integration tests..."
npm run test:integration

# Run API tests
echo "🌐 Running API tests..."
npm run test:api

# Run performance tests
echo "⚡ Running performance tests..."
npm run test:performance

# Run load tests (if artillery is installed)
if command -v artillery &> /dev/null; then
  echo "📈 Running load tests..."
  artillery run tests/load/load-test.yml
fi

# Cleanup
echo "🧹 Cleaning up..."
kill $SERVER_PID

echo "✅ All tests completed!"
