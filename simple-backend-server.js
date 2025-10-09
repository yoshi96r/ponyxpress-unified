#!/usr/bin/env node

/**
 * SIMPLE BACKEND SERVER - MINIMAL WORKING VERSION
 * Simplified backend server that actually works
 */

const express = require('express');
const cors = require('cors');
const fs = require('fs');

// Load test credentials
let testCredentials = {};
try {
  const credentialsData = JSON.parse(fs.readFileSync('test-credentials.json', 'utf8'));
  testCredentials = credentialsData.expo_testing_credentials.authentication.test_users;
  console.log('✅ Loaded test credentials');
  console.log(`📊 USPS Roles: ${Object.keys(testCredentials.usps_roles).length}`);
  console.log(`📊 FairFlow Roles: ${Object.keys(testCredentials.fairflow_roles).length}`);
} catch (error) {
  console.error('❌ Failed to load test-credentials.json:', error.message);
  // Use fallback credentials
  testCredentials = {
    usps_roles: {
      admin: { employeeId: "ADMIN001", password: "TestAdmin123!", role: "admin", name: "USPS Admin" }
    },
    fairflow_roles: {
      admin: { email: "admin@fairflow.com", password: "TestAdmin123!", role: "admin", name: "FairFlow Admin" }
    }
  };
}

// Create multiple Express apps for different ports
function createApp() {
  const app = express();

  // CORS middleware
  app.use(cors({
    origin: '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin']
  }));

  // Body parsing
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Logging
  app.use((req, res, next) => {
    console.log(`📡 ${req.method} ${req.path}`);
    next();
  });

  // Generate simple JWT
  function generateJWT(user) {
    const payload = {
      id: user.employeeId || user.email,
      role: user.role,
      name: user.name,
      iat: Date.now()
    };
    return Buffer.from(JSON.stringify(payload)).toString('base64');
  }

  // Health endpoints
  app.get('/api/usps/health', (req, res) => {
    res.json({
      status: 'healthy',
      service: 'USPS PonyXpress',
      timestamp: new Date().toISOString(),
      roles: Object.keys(testCredentials.usps_roles).length
    });
  });

  app.get('/api/fairflow/health', (req, res) => {
    res.json({
      status: 'healthy',
      service: 'FairFlow Logistics',
      timestamp: new Date().toISOString(),
      roles: Object.keys(testCredentials.fairflow_roles).length
    });
  });

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'healthy',
      service: 'PonyXpress Unified Platform',
      timestamp: new Date().toISOString(),
      total_roles: Object.keys(testCredentials.usps_roles).length + Object.keys(testCredentials.fairflow_roles).length
    });
  });

  // USPS Authentication
  app.post('/api/usps/auth/login', (req, res) => {
    const { employeeId, password } = req.body;
    
    console.log(`🔐 USPS Login: ${employeeId}`);
    
    if (!employeeId || !password) {
      return res.status(400).json({ error: 'Employee ID and password required' });
    }
    
    const user = Object.values(testCredentials.usps_roles).find(
      u => u.employeeId === employeeId && u.password === password
    );
    
    if (!user) {
      console.log(`❌ USPS Login failed: ${employeeId}`);
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = generateJWT(user);
    console.log(`✅ USPS Login success: ${employeeId}`);
    
    res.json({
      success: true,
      token,
      user: {
        id: user.employeeId,
        name: user.name,
        role: user.role,
        server: 'usps'
      }
    });
  });

  // FairFlow Authentication
  app.post('/api/fairflow/auth/login', (req, res) => {
    const { email, password } = req.body;
    
    console.log(`🔐 FairFlow Login: ${email}`);
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }
    
    const user = Object.values(testCredentials.fairflow_roles).find(
      u => u.email === email && u.password === password
    );
    
    if (!user) {
      console.log(`❌ FairFlow Login failed: ${email}`);
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = generateJWT(user);
    console.log(`✅ FairFlow Login success: ${email}`);
    
    res.json({
      success: true,
      token,
      user: {
        id: user.email,
        name: user.name,
        role: user.role,
        server: 'fairflow'
      }
    });
  });

  // Error handling
  app.use((error, req, res, next) => {
    console.error('❌ Error:', error.message);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

// Start servers
const ports = [3000, 3002, 3003];
const servers = [];

ports.forEach(port => {
  try {
    const app = createApp();
    const server = app.listen(port, '0.0.0.0', () => {
      console.log(`🚀 Simple Backend Server running on http://localhost:${port}`);
    });
    
    servers.push(server);
    
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.log(`⚠️ Port ${port} in use, skipping...`);
      } else {
        console.error(`❌ Server error on port ${port}:`, error.message);
      }
    });
  } catch (error) {
    console.error(`❌ Failed to start server on port ${port}:`, error.message);
  }
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down...');
  servers.forEach(server => server.close());
  process.exit(0);
});

console.log('🎯 Simple Backend Server Started');
console.log('📡 Serving on ports: 3000, 3002, 3003');
console.log('🔐 All roles ready for authentication');
console.log('✅ Ready for testing');
