#!/usr/bin/env node

/**
 * 🔍 FINAL VALIDATION SUITE
 * =========================
 * 
 * Comprehensive final validation of the entire PonyXpress platform
 */

const axios = require('axios');
const fs = require('fs');

console.log('🔍 FINAL VALIDATION SUITE INITIATED');
console.log('===================================');

// Validation results
const validationResults = {
  total: 0,
  passed: 0,
  failed: 0,
  categories: {
    servers: { total: 0, passed: 0, failed: 0 },
    authentication: { total: 0, passed: 0, failed: 0 },
    apis: { total: 0, passed: 0, failed: 0 },
    security: { total: 0, passed: 0, failed: 0 },
    performance: { total: 0, passed: 0, failed: 0 },
    documentation: { total: 0, passed: 0, failed: 0 }
  },
  details: []
};

// Server configurations
const servers = {
  main: 'http://localhost:3000',
  usps: 'http://localhost:3002',
  fairflow: 'http://localhost:3003'
};

// Test helper function
function recordTest(category, name, passed, details = '') {
  validationResults.total++;
  validationResults.categories[category].total++;
  
  if (passed) {
    validationResults.passed++;
    validationResults.categories[category].passed++;
    console.log(`✅ ${name}`);
  } else {
    validationResults.failed++;
    validationResults.categories[category].failed++;
    console.log(`❌ ${name}: ${details}`);
  }
  
  validationResults.details.push({
    category,
    name,
    passed,
    details,
    timestamp: new Date().toISOString()
  });
}

// 1. Server Health Validation
async function validateServerHealth() {
  console.log('\n🏥 VALIDATING SERVER HEALTH');
  console.log('===========================');
  
  for (const [serverName, serverUrl] of Object.entries(servers)) {
    try {
      const response = await axios.get(`${serverUrl}/api/health`, { timeout: 5000 });
      recordTest('servers', `${serverName.toUpperCase()} Server Health`, 
        response.status === 200, `Status: ${response.status}`);
    } catch (error) {
      recordTest('servers', `${serverName.toUpperCase()} Server Health`, 
        false, error.message);
    }
  }
}

// 2. Authentication Validation
async function validateAuthentication() {
  console.log('\n🔐 VALIDATING AUTHENTICATION');
  console.log('============================');
  
  // Test USPS authentication
  try {
    const uspsResponse = await axios.post(`${servers.usps}/api/usps/auth/login`, {
      employeeId: 'DRV001',
      password: 'TestDriver123!'
    });
    recordTest('authentication', 'USPS Authentication', 
      uspsResponse.status === 200 && uspsResponse.data.token, 
      `Token: ${uspsResponse.data.token ? 'Generated' : 'Missing'}`);
  } catch (error) {
    recordTest('authentication', 'USPS Authentication', false, error.message);
  }
  
  // Test FairFlow authentication
  try {
    const fairflowResponse = await axios.post(`${servers.fairflow}/api/fairflow/auth/login`, {
      email: 'driver@fairflow.com',
      password: 'TestDriver123!'
    });
    recordTest('authentication', 'FairFlow Authentication', 
      fairflowResponse.status === 200 && fairflowResponse.data.token,
      `Token: ${fairflowResponse.data.token ? 'Generated' : 'Missing'}`);
  } catch (error) {
    recordTest('authentication', 'FairFlow Authentication', false, error.message);
  }
  
  // Test invalid credentials rejection
  try {
    await axios.post(`${servers.usps}/api/usps/auth/login`, {
      employeeId: 'INVALID',
      password: 'wrong'
    });
    recordTest('authentication', 'Invalid Credentials Rejection', false, 'Should have been rejected');
  } catch (error) {
    recordTest('authentication', 'Invalid Credentials Rejection', 
      error.response?.status === 401, `Status: ${error.response?.status}`);
  }
}

// 3. API Endpoints Validation
async function validateAPIEndpoints() {
  console.log('\n📡 VALIDATING API ENDPOINTS');
  console.log('===========================');
  
  const endpoints = [
    { server: 'main', path: '/api/packages', method: 'GET' },
    { server: 'main', path: '/api/routes', method: 'GET' },
    { server: 'main', path: '/api/analytics/dashboard', method: 'GET' },
    { server: 'main', path: '/api/perfection/status', method: 'GET' },
    { server: 'main', path: '/api/excellence/metrics', method: 'GET' },
    { server: 'main', path: '/api/consciousness/status', method: 'GET' }
  ];
  
  for (const endpoint of endpoints) {
    try {
      const response = await axios({
        method: endpoint.method,
        url: `${servers[endpoint.server]}${endpoint.path}`,
        timeout: 5000
      });
      recordTest('apis', `${endpoint.method} ${endpoint.path}`, 
        response.status === 200, `Status: ${response.status}`);
    } catch (error) {
      recordTest('apis', `${endpoint.method} ${endpoint.path}`, 
        false, error.response?.status || error.message);
    }
  }
}

// 4. Security Validation
async function validateSecurity() {
  console.log('\n🔒 VALIDATING SECURITY');
  console.log('======================');
  
  // Check if security files exist
  const securityFiles = [
    'services/PasswordSecurityService.js',
    'services/JWTSecurityService.js',
    'middleware/rateLimiting.js',
    'services/InputValidationService.js'
  ];
  
  for (const file of securityFiles) {
    const exists = fs.existsSync(file);
    recordTest('security', `Security File: ${file}`, exists, 
      exists ? 'File exists' : 'File missing');
  }
  
  // Check environment template
  const envTemplate = fs.existsSync('.env.production.template');
  recordTest('security', 'Environment Template', envTemplate,
    envTemplate ? 'Template exists' : 'Template missing');
}

// 5. Performance Validation
async function validatePerformance() {
  console.log('\n⚡ VALIDATING PERFORMANCE');
  console.log('========================');
  
  // Check if performance files exist
  const performanceFiles = [
    'services/CacheService.js',
    'services/DatabaseOptimizer.js',
    'services/APIOptimizer.js',
    'services/MemoryManager.js'
  ];
  
  for (const file of performanceFiles) {
    const exists = fs.existsSync(file);
    recordTest('performance', `Performance File: ${file}`, exists,
      exists ? 'File exists' : 'File missing');
  }
  
  // Test response times
  for (const [serverName, serverUrl] of Object.entries(servers)) {
    try {
      const startTime = Date.now();
      await axios.get(`${serverUrl}/api/health`, { timeout: 5000 });
      const responseTime = Date.now() - startTime;
      
      recordTest('performance', `${serverName.toUpperCase()} Response Time`, 
        responseTime < 1000, `${responseTime}ms`);
    } catch (error) {
      recordTest('performance', `${serverName.toUpperCase()} Response Time`, 
        false, error.message);
    }
  }
}

// 6. Documentation Validation
async function validateDocumentation() {
  console.log('\n📚 VALIDATING DOCUMENTATION');
  console.log('===========================');
  
  const documentationFiles = [
    'API_DOCUMENTATION.md',
    'DEPLOYMENT_GUIDE.md',
    'SECURITY_CONFIGURATION.md',
    'ALL_NEXT_COMPLETION_SUMMARY.md',
    'comprehensive-login-test-results.json',
    'LOGIN_TEST_INTERFACE.html'
  ];
  
  for (const file of documentationFiles) {
    const exists = fs.existsSync(file);
    recordTest('documentation', `Documentation: ${file}`, exists,
      exists ? 'File exists' : 'File missing');
  }
  
  // Check deployment scripts
  const deploymentFiles = [
    'start-production.sh',
    'check-status.sh',
    'stop-services.sh',
    'Dockerfile',
    'docker-compose.yml',
    'ecosystem.config.js'
  ];
  
  for (const file of deploymentFiles) {
    const exists = fs.existsSync(file);
    recordTest('documentation', `Deployment File: ${file}`, exists,
      exists ? 'File exists' : 'File missing');
  }
}

// Generate final validation report
function generateValidationReport() {
  console.log('\n📊 FINAL VALIDATION REPORT');
  console.log('==========================');
  
  const successRate = ((validationResults.passed / validationResults.total) * 100).toFixed(1);
  
  console.log(`\n🎯 OVERALL RESULTS:`);
  console.log(`Total Tests: ${validationResults.total}`);
  console.log(`Passed: ${validationResults.passed}`);
  console.log(`Failed: ${validationResults.failed}`);
  console.log(`Success Rate: ${successRate}%`);
  
  console.log(`\n📋 CATEGORY BREAKDOWN:`);
  for (const [category, results] of Object.entries(validationResults.categories)) {
    const categoryRate = results.total > 0 ? 
      ((results.passed / results.total) * 100).toFixed(1) : '0.0';
    console.log(`${category.toUpperCase()}: ${results.passed}/${results.total} (${categoryRate}%)`);
  }
  
  // Show failed tests
  const failedTests = validationResults.details.filter(test => !test.passed);
  if (failedTests.length > 0) {
    console.log(`\n❌ FAILED TESTS:`);
    failedTests.forEach(test => {
      console.log(`   ${test.category}/${test.name}: ${test.details}`);
    });
  }
  
  // Save detailed report
  const reportData = {
    timestamp: new Date().toISOString(),
    summary: {
      total: validationResults.total,
      passed: validationResults.passed,
      failed: validationResults.failed,
      successRate: successRate + '%'
    },
    categories: validationResults.categories,
    details: validationResults.details
  };
  
  fs.writeFileSync('final-validation-report.json', JSON.stringify(reportData, null, 2));
  console.log('\n💾 Detailed report saved to: final-validation-report.json');
  
  // Final assessment
  if (successRate >= 95) {
    console.log('\n🎉 EXCELLENT: Platform is production-ready!');
  } else if (successRate >= 85) {
    console.log('\n👍 GOOD: Platform is mostly ready, minor issues detected.');
  } else {
    console.log('\n⚠️ NEEDS ATTENTION: Platform has significant issues.');
  }
  
  return successRate;
}

// Main validation execution
async function runFinalValidation() {
  try {
    console.log('\n🚀 Starting comprehensive final validation...');
    
    await validateServerHealth();
    await validateAuthentication();
    await validateAPIEndpoints();
    await validateSecurity();
    await validatePerformance();
    await validateDocumentation();
    
    const successRate = generateValidationReport();
    
    console.log('\n🔍 Final validation complete!');
    return successRate;
    
  } catch (error) {
    console.error('\n❌ Validation execution failed:', error.message);
    process.exit(1);
  }
}

// Run validation
if (require.main === module) {
  runFinalValidation();
}

module.exports = { runFinalValidation };
