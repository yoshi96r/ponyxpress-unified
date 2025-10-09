#!/usr/bin/env node

/**
 * Mock Backend Server for PonyXpress Testing
 * Provides mock API endpoints for USPS and FairFlow servers
 */

const express = require('express');
const cors = require('cors');
const path = require('path');

// Create Express apps for different servers
const mainApp = express();
const uspsApp = express();
const fairflowApp = express();

// Middleware
const setupMiddleware = (app) => {
  // Enhanced CORS configuration for development - Allow ALL origins for testing
  app.use(cors({
    origin: true, // Allow all origins in development
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
    exposedHeaders: ['Content-Type', 'Authorization']
  }));

  // Add preflight handling for all routes
  app.options('/*', (req, res) => {
    res.header('Access-Control-Allow-Origin', req.get('Origin') || '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept, Origin');
    res.header('Access-Control-Allow-Credentials', 'true');
    res.sendStatus(200);
  });

  // Add request logging for debugging
  app.use((req, res, next) => {
    console.log(`📡 ${req.method} ${req.path} - Origin: ${req.get('Origin') || 'none'}`);
    next();
  });

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
};

setupMiddleware(mainApp);
setupMiddleware(uspsApp);
setupMiddleware(fairflowApp);

// Test credentials - Comprehensive role-based authentication
const testUsers = {
  usps: {
    // USPS Super Admin
    'SADMIN001': {
      employeeId: 'SADMIN001',
      password: 'TestSuperAdmin123!',
      name: 'USPS Super Admin',
      role: 'super_admin',
      email: 'super.admin@ponyxpress.com',
      permissions: ['all', 'system_config', 'user_management', 'security']
    },
    // USPS Logistics Manager
    'LOGMGR001': {
      employeeId: 'LOGMGR001',
      password: 'TestLogistics123!',
      name: 'USPS Logistics Manager',
      role: 'logistics_manager',
      email: 'logistics.manager@ponyxpress.com',
      permissions: ['logistics', 'routes', 'analytics', 'team_management']
    },
    // USPS Operations Manager
    'OPMGR001': {
      employeeId: 'OPMGR001',
      password: 'TestOperations123!',
      name: 'USPS Operations Manager',
      role: 'operations_manager',
      email: 'operations.manager@ponyxpress.com',
      permissions: ['operations', 'analytics', 'team_management', 'reports']
    },
    // USPS Route Supervisor
    'RTSUP001': {
      employeeId: 'RTSUP001',
      password: 'TestRouteSup123!',
      name: 'USPS Route Supervisor',
      role: 'route_supervisor',
      email: 'route.supervisor@ponyxpress.com',
      permissions: ['routes', 'drivers', 'analytics', 'optimization']
    },
    // USPS Warehouse Manager
    'WHMGR001': {
      employeeId: 'WHMGR001',
      password: 'TestWarehouse123!',
      name: 'USPS Warehouse Manager',
      role: 'warehouse_manager',
      email: 'warehouse.manager@ponyxpress.com',
      permissions: ['warehouse', 'inventory', 'packages', 'staff']
    },
    // USPS Customer Service
    'CS001': {
      employeeId: 'CS001',
      password: 'TestCustomerService123!',
      name: 'USPS Customer Service',
      role: 'customer_service',
      email: 'customer.service@ponyxpress.com',
      permissions: ['customer_support', 'tracking', 'complaints', 'communication']
    },
    // USPS Fleet Manager
    'FLMGR001': {
      employeeId: 'FLMGR001',
      password: 'TestFleet123!',
      name: 'USPS Fleet Manager',
      role: 'fleet_manager',
      email: 'fleet.manager@ponyxpress.com',
      permissions: ['fleet', 'vehicles', 'maintenance', 'drivers']
    },
    // USPS Analytics Manager
    'ANMGR001': {
      employeeId: 'ANMGR001',
      password: 'TestAnalytics123!',
      name: 'USPS Analytics Manager',
      role: 'analytics_manager',
      email: 'analytics.manager@ponyxpress.com',
      permissions: ['analytics', 'reports', 'data_export', 'insights']
    },
    // USPS Quality Assurance
    'QA001': {
      employeeId: 'QA001',
      password: 'TestQuality123!',
      name: 'USPS Quality Assurance',
      role: 'quality_assurance',
      email: 'qa@ponyxpress.com',
      permissions: ['quality', 'audits', 'compliance', 'testing']
    },
    // USPS Training Coordinator
    'TRAIN001': {
      employeeId: 'TRAIN001',
      password: 'TestTraining123!',
      name: 'USPS Training Coordinator',
      role: 'training_coordinator',
      email: 'training@ponyxpress.com',
      permissions: ['training', 'staff', 'certification', 'development']
    },
    // USPS Maintenance Supervisor
    'MAINT001': {
      employeeId: 'MAINT001',
      password: 'TestMaintenance123!',
      name: 'USPS Maintenance Supervisor',
      role: 'maintenance_supervisor',
      email: 'maintenance@ponyxpress.com',
      permissions: ['maintenance', 'vehicles', 'repairs', 'scheduling']
    },
    // USPS Security Officer
    'SEC001': {
      employeeId: 'SEC001',
      password: 'TestSecurity123!',
      name: 'USPS Security Officer',
      role: 'security_officer',
      email: 'security@ponyxpress.com',
      permissions: ['security', 'access_control', 'monitoring', 'incidents']
    },
    // USPS Admin
    'ADMIN001': {
      employeeId: 'ADMIN001',
      password: 'TestAdmin123!',
      name: 'USPS Admin',
      role: 'admin',
      email: 'admin@ponyxpress.com',
      permissions: ['all']
    },
    // USPS Driver
    'DRV001': {
      employeeId: 'DRV001',
      password: 'TestDriver123!',
      name: 'Test Driver',
      role: 'driver',
      email: 'driver@ponyxpress.com',
      permissions: ['packages', 'routes', 'deliveries']
    },
    // USPS Dispatcher
    'DISP001': {
      employeeId: 'DISP001',
      password: 'TestDispatcher123!',
      name: 'Test Dispatcher',
      role: 'dispatcher',
      email: 'dispatcher@ponyxpress.com',
      permissions: ['packages', 'routes', 'analytics']
    },
    // USPS Supervisor
    'SUP001': {
      employeeId: 'SUP001',
      password: 'TestSupervisor123!',
      name: 'Test Supervisor',
      role: 'supervisor',
      email: 'supervisor@ponyxpress.com',
      permissions: ['packages', 'routes', 'analytics', 'users']
    },
    // USPS Warehouse Worker
    'WH001': {
      employeeId: 'WH001',
      password: 'TestWarehouse123!',
      name: 'Warehouse Worker',
      role: 'warehouse',
      email: 'warehouse@ponyxpress.com',
      permissions: ['packages', 'inventory']
    }
  },
  fairflow: {
    // FairFlow Super Admin
    'super.admin@fairflow.com': {
      email: 'super.admin@fairflow.com',
      password: 'TestSuperAdmin123!',
      name: 'FairFlow Super Admin',
      role: 'super_admin',
      id: 'SADMIN001',
      permissions: ['all', 'system_config', 'user_management', 'security']
    },
    // FairFlow Logistics Manager
    'logistics.manager@fairflow.com': {
      email: 'logistics.manager@fairflow.com',
      password: 'TestLogistics123!',
      name: 'Logistics Manager',
      role: 'logistics_manager',
      id: 'LOGMGR001',
      permissions: ['logistics', 'routes', 'analytics', 'team_management']
    },
    // FairFlow Operations Manager
    'operations.manager@fairflow.com': {
      email: 'operations.manager@fairflow.com',
      password: 'TestOperations123!',
      name: 'Operations Manager',
      role: 'operations_manager',
      id: 'OPMGR001',
      permissions: ['operations', 'analytics', 'team_management', 'reports']
    },
    // FairFlow Route Supervisor
    'route.supervisor@fairflow.com': {
      email: 'route.supervisor@fairflow.com',
      password: 'TestRouteSup123!',
      name: 'Route Supervisor',
      role: 'route_supervisor',
      id: 'RTSUP001',
      permissions: ['routes', 'drivers', 'analytics', 'optimization']
    },
    // FairFlow Warehouse Manager
    'warehouse.manager@fairflow.com': {
      email: 'warehouse.manager@fairflow.com',
      password: 'TestWarehouse123!',
      name: 'Warehouse Manager',
      role: 'warehouse_manager',
      id: 'WHMGR001',
      permissions: ['warehouse', 'inventory', 'packages', 'staff']
    },
    // FairFlow Fleet Manager
    'fleet.manager@fairflow.com': {
      email: 'fleet.manager@fairflow.com',
      password: 'TestFleet123!',
      name: 'Fleet Manager',
      role: 'fleet_manager',
      id: 'FLMGR001',
      permissions: ['fleet', 'vehicles', 'maintenance', 'drivers']
    },
    // FairFlow Analytics Manager
    'analytics.manager@fairflow.com': {
      email: 'analytics.manager@fairflow.com',
      password: 'TestAnalytics123!',
      name: 'Analytics Manager',
      role: 'analytics_manager',
      id: 'ANMGR001',
      permissions: ['analytics', 'reports', 'data_export', 'insights']
    },
    // FairFlow Quality Assurance
    'qa@fairflow.com': {
      email: 'qa@fairflow.com',
      password: 'TestQuality123!',
      name: 'Quality Assurance',
      role: 'quality_assurance',
      id: 'QA001',
      permissions: ['quality', 'audits', 'compliance', 'testing']
    },
    // FairFlow Training Coordinator
    'training@fairflow.com': {
      email: 'training@fairflow.com',
      password: 'TestTraining123!',
      name: 'Training Coordinator',
      role: 'training_coordinator',
      id: 'TRAIN001',
      permissions: ['training', 'staff', 'certification', 'development']
    },
    // FairFlow Maintenance Supervisor
    'maintenance@fairflow.com': {
      email: 'maintenance@fairflow.com',
      password: 'TestMaintenance123!',
      name: 'Maintenance Supervisor',
      role: 'maintenance_supervisor',
      id: 'MAINT001',
      permissions: ['maintenance', 'vehicles', 'repairs', 'scheduling']
    },
    // FairFlow Security Officer
    'security@fairflow.com': {
      email: 'security@fairflow.com',
      password: 'TestSecurity123!',
      name: 'Security Officer',
      role: 'security_officer',
      id: 'SEC001',
      permissions: ['security', 'access_control', 'monitoring', 'incidents']
    },
    // FairFlow Master Admin
    'master.admin@fairflow.com': {
      email: 'master.admin@fairflow.com',
      password: 'TestMasterAdmin123!',
      name: 'Master Administrator',
      role: 'master_admin',
      id: 'MADMIN001',
      permissions: ['all', 'system_admin', 'database_access', 'security_config']
    },
    // FairFlow Admin
    'admin@fairflow.com': {
      email: 'admin@fairflow.com',
      password: 'TestAdmin123!',
      name: 'FairFlow Admin',
      role: 'admin',
      id: 'ADMIN001',
      permissions: ['all']
    },
    // FairFlow Customer
    'customer@fairflow.com': {
      email: 'customer@fairflow.com',
      password: 'TestCustomer123!',
      name: 'Test Customer',
      role: 'customer',
      id: 'CUST001',
      permissions: ['packages', 'tracking']
    },
    // FairFlow Driver
    'driver@fairflow.com': {
      email: 'driver@fairflow.com',
      password: 'TestDriver123!',
      name: 'FairFlow Driver',
      role: 'driver',
      id: 'DRV001',
      permissions: ['packages', 'routes', 'deliveries']
    },
    // FairFlow Dispatcher
    'dispatcher@fairflow.com': {
      email: 'dispatcher@fairflow.com',
      password: 'TestDispatcher123!',
      name: 'FairFlow Dispatcher',
      role: 'dispatcher',
      id: 'DISP001',
      permissions: ['packages', 'routes', 'analytics']
    },
    // FairFlow Business Customer
    'business@fairflow.com': {
      email: 'business@fairflow.com',
      password: 'TestBusiness123!',
      name: 'Business Customer',
      role: 'business',
      id: 'BIZ001',
      permissions: ['packages', 'tracking', 'analytics', 'billing']
    },
    // FairFlow Support
    'support@fairflow.com': {
      email: 'support@fairflow.com',
      password: 'TestSupport123!',
      name: 'Customer Support',
      role: 'support',
      id: 'SUP001',
      permissions: ['packages', 'tracking', 'customers']
    },
    // FairFlow Vendor
    'vendor@fairflow.com': {
      email: 'vendor@fairflow.com',
      password: 'TestVendor123!',
      name: 'Vendor Partner',
      role: 'vendor',
      id: 'VEND001',
      permissions: ['vendor_portal', 'contracts', 'billing', 'performance']
    },
    // FairFlow Rider
    'rider@fairflow.com': {
      email: 'rider@fairflow.com',
      password: 'TestRider123!',
      name: 'Rideshare Customer',
      role: 'rider',
      id: 'RIDER001',
      permissions: ['rideshare', 'booking', 'tracking', 'payment']
    }
  }
};

// Generate JWT token (mock)
const generateToken = (user) => {
  return `mock-jwt-token-${user.role}-${Date.now()}`;
};

// Health check endpoints
mainApp.get('/api/v1/health', (req, res) => {
  res.json({ status: 'healthy', server: 'main', timestamp: new Date().toISOString() });
});

uspsApp.get('/api/usps/health', (req, res) => {
  res.json({ status: 'healthy', server: 'usps', timestamp: new Date().toISOString() });
});

fairflowApp.get('/api/fairflow/health', (req, res) => {
  res.json({ status: 'healthy', server: 'fairflow', timestamp: new Date().toISOString() });
});

// Test credentials endpoint for debugging
mainApp.get('/api/v1/test-credentials', (req, res) => {
  const credentials = {
    usps: Object.keys(testUsers.usps).map(key => ({
      employeeId: testUsers.usps[key].employeeId,
      role: testUsers.usps[key].role,
      name: testUsers.usps[key].name
    })),
    fairflow: Object.keys(testUsers.fairflow).map(key => ({
      email: testUsers.fairflow[key].email,
      role: testUsers.fairflow[key].role,
      name: testUsers.fairflow[key].name
    }))
  };
  res.json(credentials);
});

// USPS Authentication
uspsApp.post('/api/usps/auth/login', (req, res) => {
  const { employeeId, password } = req.body;
  
  console.log(`🔐 USPS Login attempt: ${employeeId}`);
  
  const user = testUsers.usps[employeeId];
  if (user && user.password === password) {
    const token = generateToken(user);
    console.log(`✅ USPS Login successful: ${employeeId}`);
    
    res.json({
      success: true,
      token,
      user: {
        id: user.employeeId,
        name: user.name,
        email: user.email,
        role: user.role,
        employeeId: user.employeeId
      }
    });
  } else {
    console.log(`❌ USPS Login failed: ${employeeId}`);
    res.status(401).json({
      success: false,
      error: 'Invalid employee ID or password'
    });
  }
});

// FairFlow Authentication
fairflowApp.post('/api/fairflow/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  console.log(`🔐 FairFlow Login attempt: ${email}`);
  
  const user = testUsers.fairflow[email];
  if (user && user.password === password) {
    const token = generateToken(user);
    console.log(`✅ FairFlow Login successful: ${email}`);
    
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } else {
    console.log(`❌ FairFlow Login failed: ${email}`);
    res.status(401).json({
      success: false,
      error: 'Invalid email or password'
    });
  }
});

// Main server authentication (fallback)
mainApp.post('/api/v1/auth/login', (req, res) => {
  const { email, employeeId, password } = req.body;
  
  console.log(`🔐 Main server login attempt: ${email || employeeId}`);
  
  // Try USPS first if employeeId provided
  if (employeeId) {
    const user = testUsers.usps[employeeId];
    if (user && user.password === password) {
      const token = generateToken(user);
      return res.json({
        success: true,
        token,
        user: {
          id: user.employeeId,
          name: user.name,
          email: user.email,
          role: user.role,
          employeeId: user.employeeId,
          permissions: user.permissions,
          server: 'usps'
        }
      });
    }
  }
  
  // Try FairFlow if email provided
  if (email) {
    const user = testUsers.fairflow[email];
    if (user && user.password === password) {
      const token = generateToken(user);
      return res.json({
        success: true,
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          permissions: user.permissions,
          server: 'fairflow'
        }
      });
    }
  }
  
  res.status(401).json({
    success: false,
    error: 'Invalid credentials'
  });
});

// Mock package endpoints
const mockPackages = [
  {
    id: 'PKG001',
    trackingNumber: '1Z999AA1234567890',
    status: 'in_transit',
    sender: 'Test Sender',
    recipient: 'Test Recipient',
    weight: '2.5 lbs',
    dimensions: '10x8x6 inches',
    location: { lat: 40.7128, lng: -74.0060 }
  },
  {
    id: 'PKG002',
    trackingNumber: '1Z999BB9876543210', 
    status: 'delivered',
    sender: 'Another Sender',
    recipient: 'Another Recipient',
    weight: '1.2 lbs',
    dimensions: '8x6x4 inches',
    location: { lat: 40.7589, lng: -73.9851 }
  }
];

// Package endpoints for all servers
[mainApp, uspsApp, fairflowApp].forEach(app => {
  const prefix = app === mainApp ? '/api/v1' : app === uspsApp ? '/api/usps' : '/api/fairflow';
  
  app.get(`${prefix}/packages`, (req, res) => {
    res.json({ packages: mockPackages });
  });
  
  app.get(`${prefix}/packages/tracking/:trackingNumber`, (req, res) => {
    const { trackingNumber } = req.params;
    const pkg = mockPackages.find(p => p.trackingNumber === trackingNumber);
    
    if (pkg) {
      res.json({ package: pkg });
    } else {
      res.status(404).json({ error: 'Package not found' });
    }
  });
  
  app.get(`${prefix}/analytics/dashboard`, (req, res) => {
    res.json({
      totalPackages: mockPackages.length,
      inTransit: mockPackages.filter(p => p.status === 'in_transit').length,
      delivered: mockPackages.filter(p => p.status === 'delivered').length,
      performance: {
        onTimeDelivery: 95.2,
        averageDeliveryTime: '2.3 hours',
        customerSatisfaction: 4.8
      }
    });
  });
});

// Error handling
const errorHandler = (err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
};

mainApp.use(errorHandler);
uspsApp.use(errorHandler);
fairflowApp.use(errorHandler);

// Start servers
const MAIN_PORT = 3000;
const USPS_PORT = 3002;
const FAIRFLOW_PORT = 3003;

mainApp.listen(MAIN_PORT, '0.0.0.0', () => {
  console.log(`🚀 Main server running on http://localhost:${MAIN_PORT}`);
});

uspsApp.listen(USPS_PORT, '0.0.0.0', () => {
  console.log(`📮 USPS server running on http://localhost:${USPS_PORT}`);
});

fairflowApp.listen(FAIRFLOW_PORT, '0.0.0.0', () => {
  console.log(`🚀 FairFlow server running on http://localhost:${FAIRFLOW_PORT}`);
});

console.log('\n🧪 Mock Backend Servers Started!');
console.log('=================================');
console.log(`Main Server:     http://localhost:${MAIN_PORT}`);
console.log(`USPS Server:     http://localhost:${USPS_PORT}`);
console.log(`FairFlow Server: http://localhost:${FAIRFLOW_PORT}`);
console.log('\n📋 Test Credentials:');
console.log('USPS Roles:');
Object.values(testUsers.usps).forEach(user => {
  console.log(`  ${user.role.toUpperCase()}: ${user.employeeId} / ${user.password}`);
});
console.log('FairFlow Roles:');
Object.values(testUsers.fairflow).forEach(user => {
  console.log(`  ${user.role.toUpperCase()}: ${user.email} / ${user.password}`);
});
console.log('\nPress Ctrl+C to stop all servers\n');
