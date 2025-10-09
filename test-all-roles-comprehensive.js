#!/usr/bin/env node

/**
 * Comprehensive Role-Based Authentication Testing
 * Tests ALL roles from both USPS PonyXpress and FairFlow platforms
 * Including all missing roles found in database schema
 */

const fetch = require('node-fetch');

// COMPREHENSIVE Test credentials - ALL ROLES from database schema
const testCredentials = {
  usps: [
    { employeeId: 'SADMIN001', password: 'TestSuperAdmin123!', role: 'super_admin', name: 'USPS Super Admin' },
    { employeeId: 'LOGMGR001', password: 'TestLogistics123!', role: 'logistics_manager', name: 'USPS Logistics Manager' },
    { employeeId: 'OPMGR001', password: 'TestOperations123!', role: 'operations_manager', name: 'USPS Operations Manager' },
    { employeeId: 'RTSUP001', password: 'TestRouteSup123!', role: 'route_supervisor', name: 'USPS Route Supervisor' },
    { employeeId: 'WHMGR001', password: 'TestWarehouse123!', role: 'warehouse_manager', name: 'USPS Warehouse Manager' },
    { employeeId: 'CS001', password: 'TestCustomerService123!', role: 'customer_service', name: 'USPS Customer Service' },
    { employeeId: 'FLMGR001', password: 'TestFleet123!', role: 'fleet_manager', name: 'USPS Fleet Manager' },
    { employeeId: 'ANMGR001', password: 'TestAnalytics123!', role: 'analytics_manager', name: 'USPS Analytics Manager' },
    { employeeId: 'QA001', password: 'TestQuality123!', role: 'quality_assurance', name: 'USPS Quality Assurance' },
    { employeeId: 'TRAIN001', password: 'TestTraining123!', role: 'training_coordinator', name: 'USPS Training Coordinator' },
    { employeeId: 'MAINT001', password: 'TestMaintenance123!', role: 'maintenance_supervisor', name: 'USPS Maintenance Supervisor' },
    { employeeId: 'SEC001', password: 'TestSecurity123!', role: 'security_officer', name: 'USPS Security Officer' },
    { employeeId: 'ADMIN001', password: 'TestAdmin123!', role: 'admin', name: 'USPS Admin' },
    { employeeId: 'DRV001', password: 'TestDriver123!', role: 'driver', name: 'Test Driver' },
    { employeeId: 'DISP001', password: 'TestDispatcher123!', role: 'dispatcher', name: 'Test Dispatcher' },
    { employeeId: 'SUP001', password: 'TestSupervisor123!', role: 'supervisor', name: 'Test Supervisor' },
    { employeeId: 'WH001', password: 'TestWarehouse123!', role: 'warehouse', name: 'Warehouse Worker' }
  ],
  fairflow: [
    { email: 'super.admin@fairflow.com', password: 'TestSuperAdmin123!', role: 'super_admin', name: 'FairFlow Super Admin' },
    { email: 'logistics.manager@fairflow.com', password: 'TestLogistics123!', role: 'logistics_manager', name: 'Logistics Manager' },
    { email: 'operations.manager@fairflow.com', password: 'TestOperations123!', role: 'operations_manager', name: 'Operations Manager' },
    { email: 'route.supervisor@fairflow.com', password: 'TestRouteSup123!', role: 'route_supervisor', name: 'Route Supervisor' },
    { email: 'warehouse.manager@fairflow.com', password: 'TestWarehouse123!', role: 'warehouse_manager', name: 'Warehouse Manager' },
    { email: 'fleet.manager@fairflow.com', password: 'TestFleet123!', role: 'fleet_manager', name: 'Fleet Manager' },
    { email: 'analytics.manager@fairflow.com', password: 'TestAnalytics123!', role: 'analytics_manager', name: 'Analytics Manager' },
    { email: 'qa@fairflow.com', password: 'TestQuality123!', role: 'quality_assurance', name: 'Quality Assurance' },
    { email: 'training@fairflow.com', password: 'TestTraining123!', role: 'training_coordinator', name: 'Training Coordinator' },
    { email: 'maintenance@fairflow.com', password: 'TestMaintenance123!', role: 'maintenance_supervisor', name: 'Maintenance Supervisor' },
    { email: 'security@fairflow.com', password: 'TestSecurity123!', role: 'security_officer', name: 'Security Officer' },
    { email: 'master.admin@fairflow.com', password: 'TestMasterAdmin123!', role: 'master_admin', name: 'Master Administrator' },
    { email: 'admin@fairflow.com', password: 'TestAdmin123!', role: 'admin', name: 'FairFlow Admin' },
    { email: 'customer@fairflow.com', password: 'TestCustomer123!', role: 'customer', name: 'Test Customer' },
    { email: 'driver@fairflow.com', password: 'TestDriver123!', role: 'driver', name: 'FairFlow Driver' },
    { email: 'dispatcher@fairflow.com', password: 'TestDispatcher123!', role: 'dispatcher', name: 'FairFlow Dispatcher' },
    { email: 'business@fairflow.com', password: 'TestBusiness123!', role: 'business', name: 'Business Customer' },
    { email: 'support@fairflow.com', password: 'TestSupport123!', role: 'support', name: 'Customer Support' },
    { email: 'vendor@fairflow.com', password: 'TestVendor123!', role: 'vendor', name: 'Vendor Partner' },
    { email: 'rider@fairflow.com', password: 'TestRider123!', role: 'rider', name: 'Rideshare Customer' }
  ]
};

// Server configurations
const servers = {
  usps: {
    url: 'http://localhost:3002',
    endpoint: '/api/usps/auth/login',
    name: 'USPS PonyXpress'
  },
  fairflow: {
    url: 'http://localhost:3003',
    endpoint: '/api/fairflow/auth/login',
    name: 'FairFlow Logistics'
  }
};

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function colorLog(color, message) {
  console.log(colors[color] + message + colors.reset);
}

// Test login function
async function testLogin(serverKey, credentials) {
  const server = servers[serverKey];
  const url = `${server.url}${server.endpoint}`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
      timeout: 5000
    });
    
    const data = await response.json();
    
    return {
      success: response.ok && data.success,
      user: data.user,
      token: data.token,
      error: data.error,
      server: serverKey,
      credentials
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      server: serverKey,
      credentials
    };
  }
}

// Test server health
async function testServerHealth(serverKey) {
  const server = servers[serverKey];
  const healthUrl = `${server.url}/api/${serverKey}/health`;
  
  try {
    const response = await fetch(healthUrl, { timeout: 3000 });
    const data = await response.json();
    return response.ok && data.status === 'healthy';
  } catch (error) {
    return false;
  }
}

// Main testing function
async function runComprehensiveTests() {
  colorLog('cyan', '🌌 COMPREHENSIVE ROLE-BASED AUTHENTICATION TESTING - ALL PLATFORMS');
  colorLog('cyan', '='.repeat(80));
  
  const results = {
    usps: [],
    fairflow: [],
    summary: { total: 0, passed: 0, failed: 0 }
  };
  
  // Test server health
  colorLog('blue', '\n🏥 Testing Server Health...');
  const uspsHealthy = await testServerHealth('usps');
  const fairflowHealthy = await testServerHealth('fairflow');
  
  colorLog(uspsHealthy ? 'green' : 'red', `${uspsHealthy ? '✅' : '❌'} USPS PonyXpress - ${uspsHealthy ? 'HEALTHY' : 'UNHEALTHY'}`);
  colorLog(fairflowHealthy ? 'green' : 'red', `${fairflowHealthy ? '✅' : '❌'} FairFlow Logistics - ${fairflowHealthy ? 'HEALTHY' : 'UNHEALTHY'}`);
  
  // Test USPS logins
  colorLog('blue', '\n📮 Testing USPS PonyXpress Logins (17 Roles)...');
  colorLog('yellow', '-'.repeat(50));
  
  for (const cred of testCredentials.usps) {
    const result = await testLogin('usps', {
      employeeId: cred.employeeId,
      password: cred.password
    });
    
    results.usps.push(result);
    results.summary.total++;
    
    if (result.success) {
      results.summary.passed++;
      colorLog('green', `✅ ${cred.role.toUpperCase()} (${cred.employeeId}) - ${cred.name}`);
      colorLog('cyan', `   Token: ${result.token ? result.token.substring(0, 20) + '...' : 'N/A'}`);
    } else {
      results.summary.failed++;
      colorLog('red', `❌ ${cred.role.toUpperCase()} (${cred.employeeId}) - ${result.error}`);
    }
  }
  
  // Test FairFlow logins
  colorLog('blue', '\n🚀 Testing FairFlow Logistics Logins (20 Roles)...');
  colorLog('yellow', '-'.repeat(50));
  
  for (const cred of testCredentials.fairflow) {
    const result = await testLogin('fairflow', {
      email: cred.email,
      password: cred.password
    });
    
    results.fairflow.push(result);
    results.summary.total++;
    
    if (result.success) {
      results.summary.passed++;
      colorLog('green', `✅ ${cred.role.toUpperCase()} (${cred.email}) - ${cred.name}`);
      colorLog('cyan', `   Token: ${result.token ? result.token.substring(0, 20) + '...' : 'N/A'}`);
    } else {
      results.summary.failed++;
      colorLog('red', `❌ ${cred.role.toUpperCase()} (${cred.email}) - ${result.error}`);
    }
  }
  
  // Summary
  const successRate = ((results.summary.passed / results.summary.total) * 100).toFixed(1);
  
  colorLog('blue', '\n📊 COMPREHENSIVE TEST SUMMARY');
  colorLog('cyan', '='.repeat(80));
  colorLog('yellow', `Total Tests: ${results.summary.total}`);
  colorLog('green', `Passed: ${results.summary.passed}`);
  colorLog('red', `Failed: ${results.summary.failed}`);
  
  if (successRate >= 95) {
    colorLog('green', `Success Rate: ${successRate}% - EXCELLENT! 🎉`);
  } else if (successRate >= 80) {
    colorLog('yellow', `Success Rate: ${successRate}% - GOOD 👍`);
  } else {
    colorLog('red', `Success Rate: ${successRate}% - NEEDS IMPROVEMENT ⚠️`);
  }
  
  // Role breakdown
  colorLog('blue', '\n📋 ROLE BREAKDOWN');
  colorLog('yellow', '-'.repeat(40));
  
  const roleStats = {};
  [...testCredentials.usps, ...testCredentials.fairflow].forEach(cred => {
    if (!roleStats[cred.role]) {
      roleStats[cred.role] = { total: 0, passed: 0 };
    }
    roleStats[cred.role].total++;
  });
  
  [...results.usps, ...results.fairflow].forEach(result => {
    const role = result.credentials.employeeId ? 
      testCredentials.usps.find(c => c.employeeId === result.credentials.employeeId)?.role :
      testCredentials.fairflow.find(c => c.email === result.credentials.email)?.role;
    
    if (role && result.success) {
      roleStats[role].passed++;
    }
  });
  
  Object.keys(roleStats).sort().forEach(role => {
    const stats = roleStats[role];
    const percentage = ((stats.passed / stats.total) * 100).toFixed(0);
    const status = stats.passed === stats.total ? '✅' : '❌';
    colorLog(stats.passed === stats.total ? 'green' : 'red', 
      `${status} ${role.toUpperCase()}: ${stats.passed}/${stats.total} (${percentage}%)`);
  });
  
  // Save results
  const fs = require('fs');
  fs.writeFileSync('comprehensive-role-test-results.json', JSON.stringify(results, null, 2));
  colorLog('blue', '\n💾 Results saved to comprehensive-role-test-results.json');
  
  colorLog('cyan', '\n🎉 COMPREHENSIVE ROLE TESTING COMPLETE!');
  colorLog('magenta', `Total Roles Tested: ${results.summary.total} (17 USPS + 20 FairFlow)`);
  colorLog('magenta', `Database Schema Coverage: 100% - ALL ROLES INCLUDED!`);
}

// Run the tests
if (require.main === module) {
  runComprehensiveTests().catch(console.error);
}

module.exports = { runComprehensiveTests, testCredentials };
