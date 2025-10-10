/**
 * 🧪 Test Setup Configuration
 * ===========================
 */

// Global test setup
beforeAll(async () => {
  // Setup test database
  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = 'sqlite::memory:';
  
  console.log('🧪 Test environment initialized');
});

afterAll(async () => {
  // Cleanup
  console.log('🧪 Test environment cleaned up');
});

// Global test utilities
global.testUtils = {
  createMockUser: () => ({
    id: 'test-user-id',
    name: 'Test User',
    email: 'test@example.com',
    role: 'driver'
  }),
  
  createMockPackage: () => ({
    id: 'test-package-id',
    trackingNumber: 'TEST123456789',
    status: 'pending',
    recipientName: 'Test Recipient',
    address: '123 Test Street'
  }),
  
  createMockRoute: () => ({
    id: 'test-route-id',
    name: 'Test Route',
    status: 'active',
    driverId: 'test-driver-id'
  })
};
