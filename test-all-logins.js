#!/usr/bin/env node

/**
 * Comprehensive Login Testing Script
 * Tests all role-based logins for both USPS and FairFlow servers
 */

const fetch = require('node-fetch');

// Test credentials from test-credentials.json
const testCredentials = {
  usps: [
    { employeeId: 'ADMIN001', password: 'TestAdmin123!', role: 'admin', name: 'USPS Admin' },
    { employeeId: 'DRV001', password: 'TestDriver123!', role: 'driver', name: 'Test Driver' },
    { employeeId: 'DISP001', password: 'TestDispatcher123!', role: 'dispatcher', name: 'Test Dispatcher' },
    { employeeId: 'SUP001', password: 'TestSupervisor123!', role: 'supervisor', name: 'Test Supervisor' },
    { employeeId: 'WH001', password: 'TestWarehouse123!', role: 'warehouse', name: 'Warehouse Worker' }
  ],
  fairflow: [
    { email: 'admin@fairflow.com', password: 'TestAdmin123!', role: 'admin', name: 'FairFlow Admin' },
    { email: 'customer@fairflow.com', password: 'TestCustomer123!', role: 'customer', name: 'Test Customer' },
    { email: 'driver@fairflow.com', password: 'TestDriver123!', role: 'driver', name: 'FairFlow Driver' },
    { email: 'dispatcher@fairflow.com', password: 'TestDispatcher123!', role: 'dispatcher', name: 'FairFlow Dispatcher' },
    { email: 'business@fairflow.com', password: 'TestBusiness123!', role: 'business', name: 'Business Customer' },
    { email: 'support@fairflow.com', password: 'TestSupport123!', role: 'support', name: 'Customer Support' }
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
  },
  main: {
    url: 'http://localhost:3000',
    endpoint: '/api/v1/auth/login',
    name: 'Main Server'
  }
};

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function colorLog(color, message) {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// Test login function
async function testLogin(serverKey, credentials) {
  const server = servers[serverKey];
  const url = `${server.url}${server.endpoint}`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(credentials),
      timeout: 5000
    });

    const data = await response.json();
    
    if (response.ok && data.success) {
      return {
        success: true,
        user: data.user,
        token: data.token,
        server: serverKey
      };
    } else {
      return {
        success: false,
        error: data.error || `HTTP ${response.status}`,
        server: serverKey
      };
    }
  } catch (error) {
    return {
      success: false,
      error: error.message,
      server: serverKey
    };
  }
}

// Test server health
async function testServerHealth(serverKey) {
  const server = servers[serverKey];
  const healthEndpoint = serverKey === 'usps' ? '/api/usps/health' : 
                        serverKey === 'fairflow' ? '/api/fairflow/health' : 
                        '/api/v1/health';
  const url = `${server.url}${healthEndpoint}`;
  
  try {
    const response = await fetch(url, { timeout: 3000 });
    const data = await response.json();
    return response.ok && data.status === 'healthy';
  } catch (error) {
    return false;
  }
}

// Main testing function
async function runAllLoginTests() {
  colorLog('cyan', '🌌 COMPREHENSIVE LOGIN TESTING - ALL ROLES AND SERVERS');
  colorLog('cyan', '='.repeat(80));
  
  const results = {
    usps: [],
    fairflow: [],
    main: [],
    summary: {
      total: 0,
      passed: 0,
      failed: 0
    }
  };

  // Test server health first
  colorLog('blue', '\n🏥 Testing Server Health...');
  for (const [serverKey, server] of Object.entries(servers)) {
    const isHealthy = await testServerHealth(serverKey);
    if (isHealthy) {
      colorLog('green', `✅ ${server.name} - HEALTHY`);
    } else {
      colorLog('red', `❌ ${server.name} - UNHEALTHY`);
    }
  }

  // Test USPS logins
  colorLog('blue', '\n📮 Testing USPS PonyXpress Logins...');
  colorLog('yellow', '-'.repeat(50));
  
  for (const cred of testCredentials.usps) {
    const result = await testLogin('usps', {
      employeeId: cred.employeeId,
      password: cred.password
    });
    
    results.usps.push({ ...result, credentials: cred });
    results.summary.total++;
    
    if (result.success) {
      results.summary.passed++;
      colorLog('green', `✅ ${cred.role.toUpperCase()} (${cred.employeeId}) - ${cred.name}`);
      colorLog('green', `   Token: ${result.token?.substring(0, 20)}...`);
      colorLog('green', `   Permissions: ${result.user?.permissions?.join(', ') || 'N/A'}`);
    } else {
      results.summary.failed++;
      colorLog('red', `❌ ${cred.role.toUpperCase()} (${cred.employeeId}) - ${result.error}`);
    }
  }

  // Test FairFlow logins
  colorLog('blue', '\n🚀 Testing FairFlow Logistics Logins...');
  colorLog('yellow', '-'.repeat(50));
  
  for (const cred of testCredentials.fairflow) {
    const result = await testLogin('fairflow', {
      email: cred.email,
      password: cred.password
    });
    
    results.fairflow.push({ ...result, credentials: cred });
    results.summary.total++;
    
    if (result.success) {
      results.summary.passed++;
      colorLog('green', `✅ ${cred.role.toUpperCase()} (${cred.email}) - ${cred.name}`);
      colorLog('green', `   Token: ${result.token?.substring(0, 20)}...`);
      colorLog('green', `   Permissions: ${result.user?.permissions?.join(', ') || 'N/A'}`);
    } else {
      results.summary.failed++;
      colorLog('red', `❌ ${cred.role.toUpperCase()} (${cred.email}) - ${result.error}`);
    }
  }

  // Test Main server fallback logins
  colorLog('blue', '\n🌐 Testing Main Server Fallback Logins...');
  colorLog('yellow', '-'.repeat(50));
  
  // Test a few representative credentials on main server
  const mainTestCreds = [
    { employeeId: 'DRV001', password: 'TestDriver123!', type: 'USPS' },
    { email: 'customer@fairflow.com', password: 'TestCustomer123!', type: 'FairFlow' }
  ];
  
  for (const cred of mainTestCreds) {
    const result = await testLogin('main', cred);
    
    results.main.push({ ...result, credentials: cred });
    results.summary.total++;
    
    if (result.success) {
      results.summary.passed++;
      colorLog('green', `✅ ${cred.type} Fallback (${cred.employeeId || cred.email})`);
      colorLog('green', `   Token: ${result.token?.substring(0, 20)}...`);
    } else {
      results.summary.failed++;
      colorLog('red', `❌ ${cred.type} Fallback (${cred.employeeId || cred.email}) - ${result.error}`);
    }
  }

  // Test invalid credentials
  colorLog('blue', '\n🔒 Testing Invalid Credentials...');
  colorLog('yellow', '-'.repeat(50));
  
  const invalidTests = [
    { server: 'usps', creds: { employeeId: 'INVALID', password: 'wrong' }, desc: 'Invalid USPS Employee ID' },
    { server: 'fairflow', creds: { email: 'invalid@test.com', password: 'wrong' }, desc: 'Invalid FairFlow Email' },
    { server: 'usps', creds: { employeeId: 'DRV001', password: 'wrongpassword' }, desc: 'Wrong USPS Password' },
    { server: 'fairflow', creds: { email: 'customer@fairflow.com', password: 'wrongpassword' }, desc: 'Wrong FairFlow Password' }
  ];
  
  for (const test of invalidTests) {
    const result = await testLogin(test.server, test.creds);
    results.summary.total++;
    
    if (!result.success) {
      results.summary.passed++;
      colorLog('green', `✅ ${test.desc} - Correctly rejected`);
    } else {
      results.summary.failed++;
      colorLog('red', `❌ ${test.desc} - Should have been rejected!`);
    }
  }

  // Summary
  colorLog('cyan', '\n📊 TEST SUMMARY');
  colorLog('cyan', '='.repeat(80));
  colorLog('bright', `Total Tests: ${results.summary.total}`);
  colorLog('green', `Passed: ${results.summary.passed}`);
  colorLog('red', `Failed: ${results.summary.failed}`);
  
  const successRate = ((results.summary.passed / results.summary.total) * 100).toFixed(1);
  if (successRate >= 90) {
    colorLog('green', `Success Rate: ${successRate}% - EXCELLENT! 🎉`);
  } else if (successRate >= 75) {
    colorLog('yellow', `Success Rate: ${successRate}% - GOOD 👍`);
  } else {
    colorLog('red', `Success Rate: ${successRate}% - NEEDS IMPROVEMENT ⚠️`);
  }

  // Role breakdown
  colorLog('cyan', '\n📋 ROLE BREAKDOWN');
  colorLog('cyan', '-'.repeat(40));
  
  const roleStats = {};
  [...results.usps, ...results.fairflow].forEach(result => {
    if (result.credentials) {
      const role = result.credentials.role;
      if (!roleStats[role]) roleStats[role] = { passed: 0, total: 0 };
      roleStats[role].total++;
      if (result.success) roleStats[role].passed++;
    }
  });
  
  Object.entries(roleStats).forEach(([role, stats]) => {
    const rate = ((stats.passed / stats.total) * 100).toFixed(0);
    const status = stats.passed === stats.total ? '✅' : '❌';
    colorLog('bright', `${status} ${role.toUpperCase()}: ${stats.passed}/${stats.total} (${rate}%)`);
  });

  // Save results to file
  const fs = require('fs');
  fs.writeFileSync('login-test-results.json', JSON.stringify(results, null, 2));
  colorLog('blue', '\n💾 Results saved to login-test-results.json');
  
  return results;
}

// Run tests if called directly
if (require.main === module) {
  runAllLoginTests().catch(error => {
    colorLog('red', `\n❌ Test execution failed: ${error.message}`);
    process.exit(1);
  });
}

module.exports = { runAllLoginTests, testLogin, testServerHealth };
