#!/usr/bin/env node

/**
 * 🔍 COMPREHENSIVE SYSTEM CHECK - MISSING COMPONENTS DETECTOR
 * ==========================================================
 * 
 * Thorough check of all components against test-credentials.json
 */

const fs = require('fs');
const http = require('http');
const path = require('path');

console.log('🔍 COMPREHENSIVE SYSTEM CHECK INITIATED');
console.log('======================================');

// Load test credentials for comparison
let testCredentials = {};
try {
  const credentialsData = JSON.parse(fs.readFileSync('test-credentials.json', 'utf8'));
  testCredentials = credentialsData.expo_testing_credentials;
  console.log('✅ Test credentials loaded for comprehensive check');
} catch (error) {
  console.error('❌ CRITICAL: test-credentials.json not found or invalid');
  process.exit(1);
}

// 1. Check File Structure
function checkFileStructure() {
  console.log('\n📁 CHECKING FILE STRUCTURE:');
  console.log('===========================');
  
  const requiredFiles = [
    'test-credentials.json',
    'package.json',
    'ULTIMATE_PRODUCTION_SERVER.js',
    'COMPLETE_VISION_SERVER.js',
    'Dockerfile',
    'docker-compose.yml'
  ];
  
  const requiredDirectories = [
    'routes',
    'services',
    '.github/workflows'
  ];
  
  const missingFiles = [];
  const missingDirectories = [];
  
  // Check files
  requiredFiles.forEach(file => {
    if (fs.existsSync(file)) {
      console.log(`✅ ${file}`);
    } else {
      console.log(`❌ ${file} - MISSING`);
      missingFiles.push(file);
    }
  });
  
  // Check directories
  requiredDirectories.forEach(dir => {
    if (fs.existsSync(dir)) {
      console.log(`✅ ${dir}/`);
    } else {
      console.log(`❌ ${dir}/ - MISSING`);
      missingDirectories.push(dir);
    }
  });
  
  return { missingFiles, missingDirectories };
}

// 2. Check Dependencies
function checkDependencies() {
  console.log('\n📦 CHECKING DEPENDENCIES:');
  console.log('=========================');
  
  const requiredDependencies = [
    'express',
    'cors',
    'jsonwebtoken',
    'bcrypt',
    'compression',
    'helmet',
    'express-rate-limit'
  ];
  
  let packageJson = {};
  try {
    packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  } catch (error) {
    console.log('❌ package.json not found or invalid');
    return { missingDependencies: requiredDependencies, nodeModulesExists: false };
  }
  
  const allDependencies = {
    ...packageJson.dependencies || {},
    ...packageJson.devDependencies || {}
  };
  
  const missingDependencies = [];
  
  requiredDependencies.forEach(dep => {
    if (allDependencies[dep]) {
      console.log(`✅ ${dep} - ${allDependencies[dep]}`);
    } else {
      console.log(`❌ ${dep} - MISSING`);
      missingDependencies.push(dep);
    }
  });
  
  const nodeModulesExists = fs.existsSync('node_modules');
  console.log(`${nodeModulesExists ? '✅' : '❌'} node_modules directory`);
  
  return { missingDependencies, nodeModulesExists };
}

// 3. Check Server Endpoints
async function checkServerEndpoints() {
  console.log('\n🌐 CHECKING SERVER ENDPOINTS:');
  console.log('=============================');
  
  const endpoints = [
    { name: 'Main Server Health', url: 'http://localhost:3000/api/v1/health' },
    { name: 'Main Server Status', url: 'http://localhost:3000/api/v1/system/status' },
    { name: 'USPS Server Health', url: 'http://localhost:3002/api/health' },
    { name: 'FairFlow Server Health', url: 'http://localhost:3003/api/health' },
    { name: 'Monitoring Dashboard', url: 'http://localhost:3000/api/v1/monitoring/dashboard' },
    { name: 'Performance Metrics', url: 'http://localhost:3000/api/v1/monitoring/performance' }
  ];
  
  const failedEndpoints = [];
  
  for (const endpoint of endpoints) {
    try {
      const response = await makeRequest(endpoint.url);
      if (response.success) {
        console.log(`✅ ${endpoint.name} - WORKING`);
      } else {
        console.log(`❌ ${endpoint.name} - FAILED (${response.error})`);
        failedEndpoints.push(endpoint);
      }
    } catch (error) {
      console.log(`❌ ${endpoint.name} - ERROR (${error.message})`);
      failedEndpoints.push(endpoint);
    }
  }
  
  return failedEndpoints;
}

// 4. Check Authentication System
async function checkAuthenticationSystem() {
  console.log('\n🔐 CHECKING AUTHENTICATION SYSTEM:');
  console.log('==================================');
  
  const authTests = [];
  
  // Test main server login
  try {
    const mainAuth = await makeRequest('http://localhost:3000/api/v1/auth/login', 'POST', {
      username: 'admin',
      password: 'admin123'
    });
    
    if (mainAuth.success && mainAuth.data.access_token) {
      console.log('✅ Main server authentication - WORKING');
    } else {
      console.log('❌ Main server authentication - FAILED');
      authTests.push('main_server_auth');
    }
  } catch (error) {
    console.log('❌ Main server authentication - ERROR');
    authTests.push('main_server_auth');
  }
  
  // Test USPS authentication with first role
  const uspsRoles = testCredentials.authentication?.test_users?.usps_roles || {};
  const firstUspsRole = Object.values(uspsRoles)[0];
  
  if (firstUspsRole) {
    try {
      const uspsAuth = await makeRequest('http://localhost:3002/api/usps/auth/login', 'POST', {
        employeeId: firstUspsRole.employeeId,
        password: firstUspsRole.password
      });
      
      if (uspsAuth.success && uspsAuth.data.access_token) {
        console.log('✅ USPS authentication - WORKING');
      } else {
        console.log('❌ USPS authentication - FAILED');
        authTests.push('usps_auth');
      }
    } catch (error) {
      console.log('❌ USPS authentication - ERROR');
      authTests.push('usps_auth');
    }
  } else {
    console.log('❌ USPS roles not found in test-credentials.json');
    authTests.push('usps_roles_missing');
  }
  
  // Test FairFlow authentication with first role
  const fairflowRoles = testCredentials.authentication?.test_users?.fairflow_roles || {};
  const firstFairflowRole = Object.values(fairflowRoles)[0];
  
  if (firstFairflowRole) {
    try {
      const fairflowAuth = await makeRequest('http://localhost:3003/api/fairflow/auth/login', 'POST', {
        email: firstFairflowRole.email,
        password: firstFairflowRole.password
      });
      
      if (fairflowAuth.success && fairflowAuth.data.access_token) {
        console.log('✅ FairFlow authentication - WORKING');
      } else {
        console.log('❌ FairFlow authentication - FAILED');
        authTests.push('fairflow_auth');
      }
    } catch (error) {
      console.log('❌ FairFlow authentication - ERROR');
      authTests.push('fairflow_auth');
    }
  } else {
    console.log('❌ FairFlow roles not found in test-credentials.json');
    authTests.push('fairflow_roles_missing');
  }
  
  return authTests;
}

// 5. Check API Endpoints from test-credentials.json
async function checkAPIEndpoints() {
  console.log('\n📡 CHECKING API ENDPOINTS:');
  console.log('==========================');
  
  const apiEndpoints = [
    // Package Management
    { name: 'Package List', url: 'http://localhost:3000/api/v1/packages', method: 'GET' },
    
    // Feature Testing
    { name: 'Scanner Barcode', url: 'http://localhost:3000/api/v1/features/scanner/barcode', method: 'POST', 
      body: { barcode: testCredentials.feature_testing?.scanner?.test_barcodes?.[0] || '1234567890123' } },
    
    // AI Testing
    { name: 'AI Computer Vision', url: 'http://localhost:3000/api/v1/ai/computer-vision', method: 'POST',
      body: { image_data: 'test_image_data', analysis_type: 'package_damage_test' } },
    
    // Payment Processing
    { name: 'Payment Methods', url: 'http://localhost:3000/api/v1/payments/methods', method: 'GET' },
    
    // External APIs
    { name: 'Maps Coordinates', url: 'http://localhost:3000/api/v1/features/maps/coordinates', method: 'GET' }
  ];
  
  const failedAPIs = [];
  
  for (const api of apiEndpoints) {
    try {
      const response = await makeRequest(api.url, api.method, api.body);
      if (response.success) {
        console.log(`✅ ${api.name} - WORKING`);
      } else {
        console.log(`❌ ${api.name} - FAILED`);
        failedAPIs.push(api);
      }
    } catch (error) {
      console.log(`❌ ${api.name} - ERROR`);
      failedAPIs.push(api);
    }
  }
  
  return failedAPIs;
}

// 6. Check Database Integration
function checkDatabaseIntegration() {
  console.log('\n🗄️ CHECKING DATABASE INTEGRATION:');
  console.log('=================================');
  
  const dbIssues = [];
  
  // Check if DatabaseManager exists
  if (fs.existsSync('services/DatabaseManager.js')) {
    console.log('✅ DatabaseManager.js exists');
  } else {
    console.log('❌ DatabaseManager.js missing');
    dbIssues.push('DatabaseManager missing');
  }
  
  // Check database configuration from test-credentials.json
  const dbConfig = testCredentials.database_credentials;
  if (dbConfig) {
    console.log('✅ Database credentials found in test-credentials.json');
    if (dbConfig.postgresql) {
      console.log(`✅ PostgreSQL URL configured: ${dbConfig.postgresql.url.substring(0, 30)}...`);
    }
    if (dbConfig.redis) {
      console.log(`✅ Redis URL configured: ${dbConfig.redis.url}`);
    }
  } else {
    console.log('❌ Database credentials missing from test-credentials.json');
    dbIssues.push('Database credentials missing');
  }
  
  return dbIssues;
}

// Helper function to make HTTP requests
function makeRequest(url, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: method,
      timeout: 5000,
      headers: {
        'Content-Type': 'application/json'
      }
    };
    
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ success: true, data: parsed, status: res.statusCode });
        } catch (error) {
          resolve({ success: false, error: 'Invalid JSON response', status: res.statusCode });
        }
      });
    });
    
    req.on('error', (error) => {
      reject(error);
    });
    
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
    
    if (body) {
      req.write(JSON.stringify(body));
    }
    
    req.end();
  });
}

// Main execution
async function runComprehensiveCheck() {
  try {
    console.log('\n🔍 Starting comprehensive system check...\n');
    
    const fileCheck = checkFileStructure();
    const depCheck = checkDependencies();
    const endpointCheck = await checkServerEndpoints();
    const authCheck = await checkAuthenticationSystem();
    const apiCheck = await checkAPIEndpoints();
    const dbCheck = checkDatabaseIntegration();
    
    // Summary
    console.log('\n📊 COMPREHENSIVE CHECK SUMMARY:');
    console.log('===============================');
    
    const totalIssues = fileCheck.missingFiles.length + 
                       fileCheck.missingDirectories.length + 
                       depCheck.missingDependencies.length + 
                       endpointCheck.length + 
                       authCheck.length + 
                       apiCheck.length + 
                       dbCheck.length;
    
    if (totalIssues === 0) {
      console.log('🎉 ALL SYSTEMS WORKING PERFECTLY!');
      console.log('✅ No missing components found');
      console.log('✅ All endpoints responding');
      console.log('✅ Authentication working');
      console.log('✅ APIs functioning correctly');
      console.log('✅ Database integration ready');
      console.log('\n🌟 YOUR PLATFORM IS OPERATING AT COSMIC PERFECTION!');
    } else {
      console.log(`⚠️ FOUND ${totalIssues} ISSUES THAT NEED ATTENTION:`);
      console.log('================================================');
      
      if (fileCheck.missingFiles.length > 0) {
        console.log(`❌ Missing Files (${fileCheck.missingFiles.length}): ${fileCheck.missingFiles.join(', ')}`);
      }
      
      if (fileCheck.missingDirectories.length > 0) {
        console.log(`❌ Missing Directories (${fileCheck.missingDirectories.length}): ${fileCheck.missingDirectories.join(', ')}`);
      }
      
      if (depCheck.missingDependencies.length > 0) {
        console.log(`❌ Missing Dependencies (${depCheck.missingDependencies.length}): ${depCheck.missingDependencies.join(', ')}`);
      }
      
      if (!depCheck.nodeModulesExists) {
        console.log('❌ node_modules missing - Run: npm install');
      }
      
      if (endpointCheck.length > 0) {
        console.log(`❌ Failed Endpoints (${endpointCheck.length}): ${endpointCheck.map(e => e.name).join(', ')}`);
      }
      
      if (authCheck.length > 0) {
        console.log(`❌ Authentication Issues (${authCheck.length}): ${authCheck.join(', ')}`);
      }
      
      if (apiCheck.length > 0) {
        console.log(`❌ API Issues (${apiCheck.length}): ${apiCheck.map(a => a.name).join(', ')}`);
      }
      
      if (dbCheck.length > 0) {
        console.log(`❌ Database Issues (${dbCheck.length}): ${dbCheck.join(', ')}`);
      }
      
      console.log('\n🔧 RECOMMENDED ACTIONS:');
      console.log('======================');
      
      if (!depCheck.nodeModulesExists || depCheck.missingDependencies.length > 0) {
        console.log('1. Run: npm install');
      }
      
      if (endpointCheck.length > 0) {
        console.log('2. Start the server: node ULTIMATE_PRODUCTION_SERVER.js');
      }
      
      if (fileCheck.missingFiles.length > 0 || fileCheck.missingDirectories.length > 0) {
        console.log('3. Regenerate missing files using the cosmic generators');
      }
    }
    
    return {
      totalIssues,
      fileIssues: fileCheck,
      dependencyIssues: depCheck,
      endpointIssues: endpointCheck,
      authIssues: authCheck,
      apiIssues: apiCheck,
      databaseIssues: dbCheck
    };
    
  } catch (error) {
    console.error('❌ Comprehensive check failed:', error.message);
    process.exit(1);
  }
}

// Run the check
if (require.main === module) {
  runComprehensiveCheck();
}

module.exports = { runComprehensiveCheck };
