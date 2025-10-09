#!/usr/bin/env node

/**
 * Network Connectivity Debug Script
 * Tests connectivity to backend servers from React Native environment
 */

const fetch = require('node-fetch');

// Test URLs
const testUrls = [
  'http://localhost:3002/api/usps/health',
  'http://localhost:3003/api/fairflow/health',
  'http://127.0.0.1:3002/api/usps/health',
  'http://127.0.0.1:3003/api/fairflow/health',
  'http://localhost:3002/api/usps/auth/login',
  'http://localhost:3003/api/fairflow/auth/login'
];

// Test credentials
const testCredentials = {
  usps: { employeeId: 'ADMIN001', password: 'TestAdmin123!' },
  fairflow: { email: 'admin@fairflow.com', password: 'TestAdmin123!' }
};

async function testConnectivity() {
  console.log('🔍 NETWORK CONNECTIVITY DEBUG');
  console.log('='.repeat(50));
  
  // Test health endpoints
  console.log('\n🏥 Testing Health Endpoints...');
  for (const url of testUrls.filter(u => u.includes('health'))) {
    try {
      console.log(`Testing: ${url}`);
      const response = await fetch(url, { timeout: 5000 });
      const data = await response.json();
      console.log(`✅ SUCCESS: ${response.status} - ${JSON.stringify(data)}`);
    } catch (error) {
      console.log(`❌ FAILED: ${error.message}`);
    }
  }
  
  // Test login endpoints
  console.log('\n🔐 Testing Login Endpoints...');
  
  // Test USPS login
  try {
    console.log('Testing USPS login: http://localhost:3002/api/usps/auth/login');
    const response = await fetch('http://localhost:3002/api/usps/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testCredentials.usps),
      timeout: 5000
    });
    const data = await response.json();
    console.log(`✅ USPS LOGIN SUCCESS: ${response.status} - User: ${data.user?.name}`);
  } catch (error) {
    console.log(`❌ USPS LOGIN FAILED: ${error.message}`);
  }
  
  // Test FairFlow login
  try {
    console.log('Testing FairFlow login: http://localhost:3003/api/fairflow/auth/login');
    const response = await fetch('http://localhost:3003/api/fairflow/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testCredentials.fairflow),
      timeout: 5000
    });
    const data = await response.json();
    console.log(`✅ FAIRFLOW LOGIN SUCCESS: ${response.status} - User: ${data.user?.name}`);
  } catch (error) {
    console.log(`❌ FAIRFLOW LOGIN FAILED: ${error.message}`);
  }
  
  // Test with 127.0.0.1
  console.log('\n🔍 Testing with 127.0.0.1...');
  try {
    console.log('Testing USPS with 127.0.0.1: http://127.0.0.1:3002/api/usps/health');
    const response = await fetch('http://127.0.0.1:3002/api/usps/health', { timeout: 5000 });
    const data = await response.json();
    console.log(`✅ 127.0.0.1 SUCCESS: ${response.status} - ${JSON.stringify(data)}`);
  } catch (error) {
    console.log(`❌ 127.0.0.1 FAILED: ${error.message}`);
  }
  
  console.log('\n✨ Network connectivity test complete!');
}

// Run the test
if (require.main === module) {
  testConnectivity().catch(console.error);
}

module.exports = { testConnectivity };
