// Comprehensive middleware mocks for Jest tests

// Create mock function that works both inside and outside Jest
const createMockFn = (impl) => {
  if (typeof jest !== 'undefined' && jest.fn) {
    return jest.fn(impl);
  }
  return impl;
};

// Generic middleware function that just calls next()
const genericMiddleware = createMockFn((req, res, next) => {
  next();
});

// Auth middleware with user injection
const authMiddleware = createMockFn((req, res, next) => {
  req.user = {
    id: 'test-user-id',
    email: 'test@example.com',
    role: 'admin',
    permissions: ['read', 'write', 'admin']
  };
  req.token = 'mock-jwt-token';
  next();
});

// Role-based access middleware
const driverAccess = createMockFn((req, res, next) => {
  req.user = req.user || { id: 'test-driver-id', role: 'driver' };
  next();
});

const customerAccess = createMockFn((req, res, next) => {
  req.user = req.user || { id: 'test-customer-id', role: 'customer' };
  next();
});

const adminAccess = createMockFn((req, res, next) => {
  req.user = req.user || { id: 'test-admin-id', role: 'admin' };
  next();
});

// Validation middleware
const validateDeliveryCompletion = createMockFn((req, res, next) => {
  next();
});

const validatePackageCreation = createMockFn((req, res, next) => {
  next();
});

const validateUserRegistration = createMockFn((req, res, next) => {
  next();
});

const validateLogin = createMockFn((req, res, next) => {
  next();
});

// Async handler wrapper
const asyncHandler = createMockFn((fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
});

// Error handler
const errorHandler = createMockFn((err, req, res, next) => {
  res.status(500).json({ error: 'Mock error handler', message: err.message });
});

// Request logger
const requestLogger = createMockFn((req, res, next) => {
  next();
});

// Rate limiting
const enhancedRateLimit = createMockFn((req, res, next) => {
  next();
});

// File upload middleware
const uploadMiddleware = createMockFn((req, res, next) => {
  req.files = req.files || [];
  next();
});

// CORS middleware
const corsMiddleware = createMockFn((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

// Export all middleware functions
module.exports = {
  // Generic
  genericMiddleware,
  
  // Auth
  authMiddleware,
  driverAccess,
  customerAccess,
  adminAccess,
  
  // Validation
  validateDeliveryCompletion,
  validatePackageCreation,
  validateUserRegistration,
  validateLogin,
  
  // Utilities
  asyncHandler,
  errorHandler,
  requestLogger,
  enhancedRateLimit,
  uploadMiddleware,
  corsMiddleware
};
