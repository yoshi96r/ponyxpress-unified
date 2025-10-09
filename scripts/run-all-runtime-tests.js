#!/usr/bin/env node

/**
 * Comprehensive Runtime Test Suite
 * Runs all fairflow and ponyxpress runtime tests simultaneously
 */

const { spawn, exec } = require('child_process');
const fs = require('fs');
const path = require('path');

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m'
};

function log(message, color = 'white') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function error(message) {
  log(`❌ ${message}`, 'red');
}

function success(message) {
  log(`✅ ${message}`, 'green');
}

function info(message) {
  log(`ℹ️  ${message}`, 'blue');
}

function warning(message) {
  log(`⚠️  ${message}`, 'yellow');
}

// Test results tracking
const testResults = {
  passed: 0,
  failed: 0,
  warnings: 0,
  tests: []
};

function addResult(testName, status, message) {
  testResults.tests.push({ test: testName, status, message });
  testResults[status]++;
}

// Test configurations
const testSuites = [
  {
    name: 'Jest Unit Tests',
    command: 'npm test',
    cwd: process.cwd(),
    timeout: 60000,
    description: 'React Native component and utility tests'
  },
  {
    name: 'FairFlow App Functionality',
    command: 'node test-app-functionality.js',
    cwd: path.join(process.cwd(), 'rideshare'),
    timeout: 120000,
    description: 'FairFlow platform feature tests'
  },
  {
    name: 'FairFlow Mobile App Tests',
    command: 'node test-mobile-app-functionality.js',
    cwd: path.join(process.cwd(), 'rideshare'),
    timeout: 120000,
    description: 'Mobile app functionality tests'
  },
  {
    name: 'FairFlow Backend Integration',
    command: 'node comprehensive_integration_test.js',
    cwd: path.join(process.cwd(), 'rideshare', 'fairflow-backend'),
    timeout: 180000,
    description: 'Backend services integration tests'
  },
  {
    name: 'FairFlow End-to-End Scenarios',
    command: 'node end_to_end_scenario_test.js',
    cwd: path.join(process.cwd(), 'rideshare', 'fairflow-backend'),
    timeout: 240000,
    description: 'Complete logistics scenario tests'
  },
  {
    name: 'FairFlow AI Services',
    command: 'node test-ai-services-simple.js',
    cwd: path.join(process.cwd(), 'rideshare'),
    timeout: 60000,
    description: 'AI services functionality tests'
  },
  {
    name: 'Service Navigation Tests',
    command: 'node test-all-services-navigation.js',
    cwd: path.join(process.cwd(), 'rideshare'),
    timeout: 90000,
    description: 'Navigation and routing tests'
  },
  {
    name: 'Bulk Upload Service Tests',
    command: 'node test-bulk-upload.js',
    cwd: path.join(process.cwd(), 'rideshare'),
    timeout: 120000,
    description: 'Bulk upload functionality tests'
  }
];

// Run a single test suite
async function runTestSuite(suite) {
  return new Promise((resolve) => {
    info(`🧪 Running ${suite.name}...`);
    log(`   📝 ${suite.description}`, 'cyan');
    log(`   📂 Working directory: ${suite.cwd}`, 'cyan');
    log(`   ⚡ Command: ${suite.command}`, 'cyan');
    
    const startTime = Date.now();
    
    // Check if working directory exists
    if (!fs.existsSync(suite.cwd)) {
      error(`Working directory does not exist: ${suite.cwd}`);
      addResult(suite.name, 'failed', 'Working directory not found');
      resolve({ success: false, error: 'Working directory not found' });
      return;
    }
    
    const child = spawn(suite.command, [], {
      cwd: suite.cwd,
      shell: true,
      stdio: ['pipe', 'pipe', 'pipe']
    });
    
    let output = '';
    let errorOutput = '';
    
    child.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    child.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });
    
    const timeout = setTimeout(() => {
      child.kill('SIGTERM');
      warning(`Test suite ${suite.name} timed out after ${suite.timeout}ms`);
      addResult(suite.name, 'failed', 'Test timeout');
      resolve({ success: false, error: 'Timeout' });
    }, suite.timeout);
    
    child.on('close', (code) => {
      clearTimeout(timeout);
      const duration = Date.now() - startTime;
      
      if (code === 0) {
        success(`${suite.name} completed successfully (${duration}ms)`);
        addResult(suite.name, 'passed', `Completed in ${duration}ms`);
        resolve({ success: true, output, duration });
      } else {
        error(`${suite.name} failed with exit code ${code}`);
        log(`   Output: ${output.slice(-200)}`, 'yellow');
        log(`   Error: ${errorOutput.slice(-200)}`, 'red');
        addResult(suite.name, 'failed', `Exit code ${code}`);
        resolve({ success: false, error: `Exit code ${code}`, output, errorOutput });
      }
    });
    
    child.on('error', (err) => {
      clearTimeout(timeout);
      error(`Failed to start ${suite.name}: ${err.message}`);
      addResult(suite.name, 'failed', err.message);
      resolve({ success: false, error: err.message });
    });
  });
}

// Run all test suites in parallel
async function runAllTests() {
  log('🚀 Starting Comprehensive Runtime Test Suite...', 'cyan');
  log('=' .repeat(80), 'cyan');
  
  const startTime = Date.now();
  
  // Run all tests in parallel
  const promises = testSuites.map(suite => runTestSuite(suite));
  const results = await Promise.all(promises);
  
  const totalDuration = Date.now() - startTime;
  
  // Generate comprehensive report
  generateReport(results, totalDuration);
}

function generateReport(results, totalDuration) {
  log('\n' + '='.repeat(80), 'cyan');
  log('📊 COMPREHENSIVE RUNTIME TEST REPORT', 'cyan');
  log('='.repeat(80), 'cyan');
  
  log(`\n📈 Summary:`, 'blue');
  log(`  ✅ Passed: ${testResults.passed}`, 'green');
  log(`  ❌ Failed: ${testResults.failed}`, 'red');
  log(`  ⚠️  Warnings: ${testResults.warnings}`, 'yellow');
  log(`  ⏱️  Total Duration: ${Math.round(totalDuration / 1000)}s`, 'cyan');
  
  log(`\n📋 Detailed Results:`, 'blue');
  testResults.tests.forEach(test => {
    const icon = test.status === 'passed' ? '✅' : test.status === 'failed' ? '❌' : '⚠️';
    const color = test.status === 'passed' ? 'green' : test.status === 'failed' ? 'red' : 'yellow';
    log(`  ${icon} ${test.test}: ${test.message}`, color);
  });
  
  // Overall assessment
  if (testResults.failed === 0) {
    log(`\n🎉 ALL RUNTIME TESTS SUCCESSFUL!`, 'green');
    log(`Your unified FairFlow/PonyXpress platform is ready for production!`, 'green');
  } else if (testResults.failed <= 2) {
    log(`\n⚠️  MOSTLY SUCCESSFUL WITH MINOR ISSUES`, 'yellow');
    log(`${testResults.passed} tests passed, ${testResults.failed} failed. Platform is mostly functional.`, 'yellow');
  } else {
    log(`\n❌ SIGNIFICANT ISSUES DETECTED`, 'red');
    log(`Please address the failed tests before proceeding to production.`, 'red');
  }
  
  // Platform-specific recommendations
  log(`\n🔧 Platform Status:`, 'blue');
  
  const fairflowTests = testResults.tests.filter(t => t.test.includes('FairFlow'));
  const fairflowPassed = fairflowTests.filter(t => t.status === 'passed').length;
  const fairflowTotal = fairflowTests.length;
  
  if (fairflowPassed === fairflowTotal) {
    log(`  🚀 FairFlow Platform: FULLY OPERATIONAL (${fairflowPassed}/${fairflowTotal})`, 'green');
  } else {
    log(`  🚀 FairFlow Platform: PARTIAL (${fairflowPassed}/${fairflowTotal})`, 'yellow');
  }
  
  const ponyxpressTests = testResults.tests.filter(t => t.test.includes('Jest') || t.test.includes('Navigation'));
  const ponyxpressPassed = ponyxpressTests.filter(t => t.status === 'passed').length;
  const ponyxpressTotal = ponyxpressTests.length;
  
  if (ponyxpressPassed === ponyxpressTotal) {
    log(`  📮 PonyXpress Platform: FULLY OPERATIONAL (${ponyxpressPassed}/${ponyxpressTotal})`, 'green');
  } else {
    log(`  📮 PonyXpress Platform: PARTIAL (${ponyxpressPassed}/${ponyxpressTotal})`, 'yellow');
  }
  
  // Save detailed report
  const reportData = {
    timestamp: new Date().toISOString(),
    totalDuration,
    summary: {
      passed: testResults.passed,
      failed: testResults.failed,
      warnings: testResults.warnings,
      total: testResults.tests.length
    },
    tests: testResults.tests,
    platforms: {
      fairflow: {
        passed: fairflowPassed,
        total: fairflowTotal,
        status: fairflowPassed === fairflowTotal ? 'OPERATIONAL' : 'PARTIAL'
      },
      ponyxpress: {
        passed: ponyxpressPassed,
        total: ponyxpressTotal,
        status: ponyxpressPassed === ponyxpressTotal ? 'OPERATIONAL' : 'PARTIAL'
      }
    }
  };
  
  fs.writeFileSync('comprehensive-runtime-test-report.json', JSON.stringify(reportData, null, 2));
  log(`\n📄 Detailed report saved to comprehensive-runtime-test-report.json`, 'blue');
  
  // Exit with appropriate code
  process.exit(testResults.failed > 0 ? 1 : 0);
}

// Handle process termination
process.on('SIGINT', () => {
  log('\n🛑 Test suite interrupted by user', 'yellow');
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  error(`Uncaught exception: ${error.message}`);
  process.exit(1);
});

// Run the tests
if (require.main === module) {
  runAllTests().catch(err => {
    error(`Test suite failed: ${err.message}`);
    process.exit(1);
  });
}

module.exports = { runAllTests };
