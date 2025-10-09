// Jest environment setup - runs before all tests
// Set NODE_ENV to test to prevent server startup
process.env.NODE_ENV = 'test';

// Set other test environment variables
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.DATABASE_URL = 'test://localhost/test';
process.env.REDIS_URL = 'redis://localhost:6379/test';
process.env.PORT = '3001';

// Disable console logs during tests (optional)
// console.log = jest.fn();
// console.warn = jest.fn();
// console.error = jest.fn();
