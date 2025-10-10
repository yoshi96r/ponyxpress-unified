#!/usr/bin/env node

/**
 * 🔐 COMPREHENSIVE LOGIN TESTER
 * =============================
 * 
 * Tests ALL users from test-credentials.json to ensure 100% login functionality
 */

const axios = require('axios');
const fs = require('fs');

console.log('🔐 COMPREHENSIVE LOGIN TESTER INITIATED');
console.log('=======================================');

// Load test credentials
let testCredentials;
try {
  testCredentials = JSON.parse(fs.readFileSync('test-credentials.json', 'utf8'));
  console.log('✅ Test credentials loaded successfully');
} catch (error) {
  console.error('❌ Failed to load test credentials:', error.message);
  process.exit(1);
}

// Server configurations
const servers = {
  usps: {
    url: 'http://localhost:3002',
    loginEndpoint: '/api/usps/auth/login',
    name: 'USPS PonyXpress'
  },
  fairflow: {
    url: 'http://localhost:3003',
    loginEndpoint: '/api/fairflow/auth/login',
    name: 'FairFlow Logistics'
  },
  main: {
    url: 'http://localhost:3000',
    loginEndpoint: '/api/auth/login',
    name: 'Main Server'
  }
};

// Test results
const testResults = {
  total: 0,
  passed: 0,
  failed: 0,
  details: [],
  summary: {}
};

// Test single login
async function testLogin(server, credentials, userType) {
  try {
    const loginData = server === 'usps' 
      ? { employeeId: credentials.employeeId, password: credentials.password }
      : { email: credentials.email, password: credentials.password };

    console.log(`🔐 Testing ${userType} on ${servers[server].name}...`);
    
    const response = await axios.post(
      `${servers[server].url}${servers[server].loginEndpoint}`,
      loginData,
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 5000
      }
    );

    if (response.status === 200 && response.data.token) {
      console.log(`✅ ${userType}: LOGIN SUCCESS`);
      console.log(`   Token: ${response.data.token.substring(0, 20)}...`);
      console.log(`   User: ${response.data.user?.name || credentials.name}`);
      console.log(`   Role: ${response.data.user?.role || credentials.role}`);
      
      testResults.passed++;
      testResults.details.push({
        server,
        userType,
        status: 'SUCCESS',
        token: response.data.token,
        user: response.data.user,
        credentials: credentials
      });
      
      return true;
    } else {
      throw new Error('Invalid response format');
    }
  } catch (error) {
    console.log(`❌ ${userType}: LOGIN FAILED`);
    console.log(`   Error: ${error.response?.data?.message || error.message}`);
    console.log(`   Status: ${error.response?.status || 'Network Error'}`);
    
    testResults.failed++;
    testResults.details.push({
      server,
      userType,
      status: 'FAILED',
      error: error.response?.data?.message || error.message,
      statusCode: error.response?.status,
      credentials: credentials
    });
    
    return false;
  }
}

// Test all USPS users
async function testUSPSUsers() {
  console.log('\n📮 TESTING ALL USPS USERS');
  console.log('=========================');
  
  const uspsUsers = testCredentials.expo_testing_credentials.authentication.test_users.usps_roles;
  
  for (const [roleKey, userData] of Object.entries(uspsUsers)) {
    testResults.total++;
    await testLogin('usps', userData, `USPS ${userData.role.toUpperCase()}`);
    
    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}

// Test all FairFlow users
async function testFairFlowUsers() {
  console.log('\n🌊 TESTING ALL FAIRFLOW USERS');
  console.log('=============================');
  
  const fairflowUsers = testCredentials.expo_testing_credentials.authentication.test_users.fairflow_roles;
  
  for (const [roleKey, userData] of Object.entries(fairflowUsers)) {
    testResults.total++;
    await testLogin('fairflow', userData, `FAIRFLOW ${userData.role.toUpperCase()}`);
    
    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}

// Test invalid credentials
async function testInvalidCredentials() {
  console.log('\n🔒 TESTING INVALID CREDENTIALS');
  console.log('==============================');
  
  // Test invalid USPS credentials
  testResults.total++;
  console.log('🔐 Testing invalid USPS credentials...');
  try {
    await axios.post(`${servers.usps.url}${servers.usps.loginEndpoint}`, {
      employeeId: 'INVALID123',
      password: 'wrongpassword'
    });
    console.log('❌ Invalid USPS credentials: SHOULD HAVE FAILED');
    testResults.failed++;
  } catch (error) {
    console.log('✅ Invalid USPS credentials: CORRECTLY REJECTED');
    testResults.passed++;
  }
  
  // Test invalid FairFlow credentials
  testResults.total++;
  console.log('🔐 Testing invalid FairFlow credentials...');
  try {
    await axios.post(`${servers.fairflow.url}${servers.fairflow.loginEndpoint}`, {
      email: 'invalid@example.com',
      password: 'wrongpassword'
    });
    console.log('❌ Invalid FairFlow credentials: SHOULD HAVE FAILED');
    testResults.failed++;
  } catch (error) {
    console.log('✅ Invalid FairFlow credentials: CORRECTLY REJECTED');
    testResults.passed++;
  }
}

// Generate detailed report
function generateReport() {
  console.log('\n📊 COMPREHENSIVE LOGIN TEST RESULTS');
  console.log('===================================');
  
  const successRate = ((testResults.passed / testResults.total) * 100).toFixed(1);
  
  console.log(`\n🎯 OVERALL RESULTS:`);
  console.log(`Total Tests: ${testResults.total}`);
  console.log(`Passed: ${testResults.passed}`);
  console.log(`Failed: ${testResults.failed}`);
  console.log(`Success Rate: ${successRate}%`);
  
  // Group results by server
  const uspsResults = testResults.details.filter(r => r.server === 'usps');
  const fairflowResults = testResults.details.filter(r => r.server === 'fairflow');
  
  console.log(`\n📮 USPS Results: ${uspsResults.filter(r => r.status === 'SUCCESS').length}/${uspsResults.length} (${((uspsResults.filter(r => r.status === 'SUCCESS').length / uspsResults.length) * 100).toFixed(1)}%)`);
  console.log(`🌊 FairFlow Results: ${fairflowResults.filter(r => r.status === 'SUCCESS').length}/${fairflowResults.length} (${((fairflowResults.filter(r => r.status === 'SUCCESS').length / fairflowResults.length) * 100).toFixed(1)}%)`);
  
  // Show failed logins
  const failedLogins = testResults.details.filter(r => r.status === 'FAILED');
  if (failedLogins.length > 0) {
    console.log(`\n❌ FAILED LOGINS:`);
    failedLogins.forEach(failure => {
      console.log(`   ${failure.userType}: ${failure.error}`);
    });
  }
  
  // Show successful logins summary
  const successfulLogins = testResults.details.filter(r => r.status === 'SUCCESS');
  if (successfulLogins.length > 0) {
    console.log(`\n✅ SUCCESSFUL LOGINS:`);
    successfulLogins.forEach(success => {
      console.log(`   ${success.userType}: Token generated successfully`);
    });
  }
  
  // Save detailed results
  const reportData = {
    timestamp: new Date().toISOString(),
    summary: {
      total: testResults.total,
      passed: testResults.passed,
      failed: testResults.failed,
      successRate: successRate + '%'
    },
    serverBreakdown: {
      usps: {
        total: uspsResults.length,
        passed: uspsResults.filter(r => r.status === 'SUCCESS').length,
        failed: uspsResults.filter(r => r.status === 'FAILED').length
      },
      fairflow: {
        total: fairflowResults.length,
        passed: fairflowResults.filter(r => r.status === 'SUCCESS').length,
        failed: fairflowResults.filter(r => r.status === 'FAILED').length
      }
    },
    details: testResults.details
  };
  
  fs.writeFileSync('comprehensive-login-test-results.json', JSON.stringify(reportData, null, 2));
  console.log('\n💾 Detailed results saved to: comprehensive-login-test-results.json');
  
  // Final assessment
  if (successRate >= 95) {
    console.log('\n🎉 EXCELLENT: Login system is working perfectly!');
  } else if (successRate >= 80) {
    console.log('\n👍 GOOD: Login system is mostly working, minor issues detected.');
  } else {
    console.log('\n⚠️ NEEDS ATTENTION: Login system has significant issues.');
  }
}

// Main test execution
async function runComprehensiveLoginTests() {
  try {
    console.log('\n🚀 Starting comprehensive login testing...');
    
    await testUSPSUsers();
    await testFairFlowUsers();
    await testInvalidCredentials();
    
    generateReport();
    
  } catch (error) {
    console.error('\n❌ Test execution failed:', error.message);
    process.exit(1);
  }
}

// Run tests
if (require.main === module) {
  runComprehensiveLoginTests();
}

module.exports = { runComprehensiveLoginTests };
