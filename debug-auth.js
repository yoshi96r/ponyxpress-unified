#!/usr/bin/env node

// Debug authentication directly
const testUsers = {
  usps: {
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
    }
  }
};

console.log('🔍 Debug Authentication');
console.log('='.repeat(50));

// Test USPS authentication
console.log('\n📮 USPS Users:');
Object.keys(testUsers.usps).forEach(key => {
  const user = testUsers.usps[key];
  console.log(`Key: "${key}" -> Employee ID: "${user.employeeId}", Role: ${user.role}`);
});

// Test specific lookups
console.log('\n🔍 Testing USPS Lookups:');
const testEmployeeIds = ['ADMIN001', 'DRV001', 'DISP001', 'SUP001', 'WH001'];
testEmployeeIds.forEach(empId => {
  const user = testUsers.usps[empId];
  if (user) {
    console.log(`✅ ${empId}: Found - ${user.name} (${user.role})`);
  } else {
    console.log(`❌ ${empId}: Not found`);
  }
});

console.log('\n🚀 FairFlow Users:');
Object.keys(testUsers.fairflow).forEach(key => {
  const user = testUsers.fairflow[key];
  console.log(`Key: "${key}" -> Email: "${user.email}", Role: ${user.role}`);
});

// Test specific lookups
console.log('\n🔍 Testing FairFlow Lookups:');
const testEmails = ['admin@fairflow.com', 'customer@fairflow.com', 'driver@fairflow.com', 'dispatcher@fairflow.com', 'business@fairflow.com', 'support@fairflow.com'];
testEmails.forEach(email => {
  const user = testUsers.fairflow[email];
  if (user) {
    console.log(`✅ ${email}: Found - ${user.name} (${user.role})`);
  } else {
    console.log(`❌ ${email}: Not found`);
  }
});

// Test authentication logic
console.log('\n🔐 Testing Authentication Logic:');

function testUSPSAuth(employeeId, password) {
  const user = testUsers.usps[employeeId];
  if (user && user.password === password) {
    return { success: true, user };
  } else {
    return { success: false, error: 'Invalid employee ID or password' };
  }
}

function testFairFlowAuth(email, password) {
  const user = testUsers.fairflow[email];
  if (user && user.password === password) {
    return { success: true, user };
  } else {
    return { success: false, error: 'Invalid email or password' };
  }
}

// Test USPS auth
console.log('\nUSPS Authentication Tests:');
const uspsTests = [
  { employeeId: 'ADMIN001', password: 'TestAdmin123!' },
  { employeeId: 'DRV001', password: 'TestDriver123!' },
  { employeeId: 'DISP001', password: 'TestDispatcher123!' },
  { employeeId: 'SUP001', password: 'TestSupervisor123!' },
  { employeeId: 'WH001', password: 'TestWarehouse123!' }
];

uspsTests.forEach(test => {
  const result = testUSPSAuth(test.employeeId, test.password);
  if (result.success) {
    console.log(`✅ ${test.employeeId}: ${result.user.name} (${result.user.role})`);
  } else {
    console.log(`❌ ${test.employeeId}: ${result.error}`);
  }
});

// Test FairFlow auth
console.log('\nFairFlow Authentication Tests:');
const fairflowTests = [
  { email: 'admin@fairflow.com', password: 'TestAdmin123!' },
  { email: 'customer@fairflow.com', password: 'TestCustomer123!' },
  { email: 'driver@fairflow.com', password: 'TestDriver123!' },
  { email: 'dispatcher@fairflow.com', password: 'TestDispatcher123!' },
  { email: 'business@fairflow.com', password: 'TestBusiness123!' },
  { email: 'support@fairflow.com', password: 'TestSupport123!' }
];

fairflowTests.forEach(test => {
  const result = testFairFlowAuth(test.email, test.password);
  if (result.success) {
    console.log(`✅ ${test.email}: ${result.user.name} (${result.user.role})`);
  } else {
    console.log(`❌ ${test.email}: ${result.error}`);
  }
});

console.log('\n✨ Debug complete!');
