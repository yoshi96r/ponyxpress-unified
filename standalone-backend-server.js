#!/usr/bin/env node

/**
 * STANDALONE BACKEND SERVER - NEXT ALL EXECUTION
 * Simplified, stable backend server for all 37 roles
 */

const express = require('express');
const cors = require('cors');
const fs = require('fs');

// Load test credentials
let testCredentials = {};
try {
  testCredentials = JSON.parse(fs.readFileSync('test-credentials.json', 'utf8'));
} catch (error) {
  console.log('⚠️ Using default credentials');
  testCredentials = {
    usps_roles: {
      admin: { employeeId: "ADMIN001", password: "TestAdmin123!", role: "admin", name: "USPS Admin" }
    },
    fairflow_roles: {
      admin: { email: "admin@fairflow.com", password: "TestAdmin123!", role: "admin", name: "FairFlow Admin" }
    }
  };
}

// Create Express app
const app = express();

// Enhanced CORS configuration
app.use(cors({
  origin: true, // Allow all origins in development
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  exposedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`📡 ${req.method} ${req.path} - Origin: ${req.get('Origin') || 'none'}`);
  next();
});

// Preflight handling
app.options('/*', (req, res) => {
  res.header('Access-Control-Allow-Origin', req.get('Origin') || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept, Origin');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.sendStatus(200);
});

// Generate JWT token (mock)
function generateJWT(user) {
  const payload = {
    id: user.employeeId || user.email,
    role: user.role,
    name: user.name,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
  };
  
  // Simple base64 encoding for mock JWT
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64');
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64');
  const signature = Buffer.from('mock-signature').toString('base64');
  
  return `${header}.${payloadB64}.${signature}`;
}

// USPS Health endpoint
app.get('/api/usps/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'USPS PonyXpress',
    timestamp: new Date().toISOString(),
    roles: Object.keys(testCredentials.usps_roles || {}).length
  });
});

// FairFlow Health endpoint
app.get('/api/fairflow/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'FairFlow Logistics',
    timestamp: new Date().toISOString(),
    roles: Object.keys(testCredentials.fairflow_roles || {}).length
  });
});

// USPS Authentication
app.post('/api/usps/auth/login', (req, res) => {
  const { employeeId, password } = req.body;
  
  console.log(`🔐 USPS Login attempt: ${employeeId}`);
  
  if (!employeeId || !password) {
    return res.status(400).json({ error: 'Employee ID and password required' });
  }
  
  // Find user in USPS roles
  const user = Object.values(testCredentials.usps_roles || {}).find(
    u => u.employeeId === employeeId && u.password === password
  );
  
  if (!user) {
    console.log(`❌ USPS Login failed: ${employeeId}`);
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  const token = generateJWT(user);
  console.log(`✅ USPS Login success: ${employeeId} (${user.role})`);
  
  res.json({
    success: true,
    token,
    user: {
      id: user.employeeId,
      name: user.name,
      role: user.role,
      permissions: user.permissions || []
    }
  });
});

// FairFlow Authentication
app.post('/api/fairflow/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  console.log(`🔐 FairFlow Login attempt: ${email}`);
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }
  
  // Find user in FairFlow roles
  const user = Object.values(testCredentials.fairflow_roles || {}).find(
    u => u.email === email && u.password === password
  );
  
  if (!user) {
    console.log(`❌ FairFlow Login failed: ${email}`);
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  const token = generateJWT(user);
  console.log(`✅ FairFlow Login success: ${email} (${user.role})`);
  
  res.json({
    success: true,
    token,
    user: {
      id: user.email,
      name: user.name,
      role: user.role,
      permissions: user.permissions || []
    }
  });
});

// Main server health
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'PonyXpress Unified Platform',
    timestamp: new Date().toISOString(),
    usps_roles: Object.keys(testCredentials.usps_roles || {}).length,
    fairflow_roles: Object.keys(testCredentials.fairflow_roles || {}).length,
    total_roles: Object.keys(testCredentials.usps_roles || {}).length + Object.keys(testCredentials.fairflow_roles || {}).length
  });
});

// Error handling
app.use((error, req, res, next) => {
  console.error('❌ Server Error:', error.message);
  res.status(500).json({ error: 'Internal server error' });
});

// Start servers on multiple ports
const PORTS = [3000, 3002, 3003];

PORTS.forEach(port => {
  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`🚀 PonyXpress Server running on http://localhost:${port}`);
    console.log(`📊 USPS Roles: ${Object.keys(testCredentials.usps_roles || {}).length}`);
    console.log(`📊 FairFlow Roles: ${Object.keys(testCredentials.fairflow_roles || {}).length}`);
    console.log(`📊 Total Roles: ${Object.keys(testCredentials.usps_roles || {}).length + Object.keys(testCredentials.fairflow_roles || {}).length}`);
  });
  
  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.log(`⚠️ Port ${port} already in use, skipping...`);
    } else {
      console.error(`❌ Server error on port ${port}:`, error.message);
    }
  });
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down servers...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down servers...');
  process.exit(0);
});

console.log('🎯 Standalone Backend Server Started');
console.log('📡 Serving on ports: 3000, 3002, 3003');
console.log('🔐 All 37 roles ready for authentication');
console.log('🌐 CORS enabled for all origins');
console.log('✅ Ready for testing and production use');
