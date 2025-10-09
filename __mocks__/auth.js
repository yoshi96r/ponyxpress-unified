// Mock for auth middleware to prevent middleware function errors

// Create mock function that works both inside and outside Jest
const createMockFn = (impl) => {
  if (typeof jest !== 'undefined' && jest.fn) {
    return jest.fn(impl);
  }
  return impl;
};

// Mock auth middleware function
const authMiddleware = createMockFn((req, res, next) => {
  const authHeader = req.headers.authorization;

  // Check if this is a protected API route that requires authentication
  const isProtectedRoute = req.originalUrl && (
    req.originalUrl.includes('/api/ai/analytics/') ||
    req.originalUrl.includes('/api/ai/autonomous/') ||
    req.originalUrl.includes('/api/ai/nlp/') && req.method !== 'GET' ||
    req.originalUrl.includes('/api/live-tracking/')
  );

  // If it's a protected route and no auth header, reject
  if (isProtectedRoute && !authHeader) {
    return res.status(401).json({ error: 'Authorization header required' });
  }

  // If auth header is provided, validate it
  if (authHeader) {
    // Check for valid Bearer token format
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Invalid authorization header format' });
    }

    const token = authHeader.substring(7);

    // Mock token validation - reject specific test tokens
    if (token === 'invalid-token') {
      return res.status(401).json({ error: 'Invalid JWT token' });
    }
    if (token === 'expired-token') {
      return res.status(401).json({ error: 'JWT token expired' });
    }

    // Try to decode JWT token for role-based testing
    try {
      // Use jsonwebtoken if available (in test environment)
      if (typeof require !== 'undefined') {
        try {
          const jwt = require('jsonwebtoken');
          const decoded = jwt.verify(token, process.env.JWT_SECRET || 'test-secret');

          // Use the actual user data from the token
          req.user = {
            id: decoded.userId || decoded.id || 'test-user-id',
            email: decoded.email || 'test@example.com',
            role: decoded.role || 'user',
            permissions: decoded.permissions || ['read']
          };
        } catch (jwtError) {
          // If JWT verification fails (expired, invalid, etc.)
          return res.status(401).json({ error: 'Invalid or expired JWT token' });
        }
      } else {
        // Fallback for non-JWT environments
        req.user = {
          id: 'test-user-id',
          email: 'test@example.com',
          role: 'admin',
          permissions: ['read', 'write', 'admin']
        };
      }
    } catch (error) {
      // If JWT library not available, use mock user
      req.user = {
        id: 'test-user-id',
        email: 'test@example.com',
        role: 'admin',
        permissions: ['read', 'write', 'admin']
      };
    }
  } else {
    // No auth header - set user to null for unauthenticated requests
    req.user = null;
  }

  // Add mock token
  req.token = authHeader ? authHeader.substring(7) : 'mock-jwt-token';

  // Call next to continue
  next();
});

// Mock auth functions
const generateToken = createMockFn((user) => {
  return 'mock-jwt-token';
});

const verifyToken = createMockFn((token) => {
  return {
    id: 'test-user-id',
    email: 'test@example.com',
    role: 'admin'
  };
});

const requireAuth = createMockFn((req, res, next) => {
  authMiddleware(req, res, next);
});

const requireRole = createMockFn((role) => {
  return (req, res, next) => {
    authMiddleware(req, res, next);
  };
});

const requirePermission = createMockFn((permission) => {
  return (req, res, next) => {
    authMiddleware(req, res, next);
  };
});

const authorize = createMockFn((roles = []) => {
  return (req, res, next) => {
    // First run auth middleware to set up user
    authMiddleware(req, res, (err) => {
      if (err) return next(err);

      // Check if user is authenticated (should be set by authMiddleware)
      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      // Check if user has required role
      if (roles.length > 0 && !roles.includes(req.user.role)) {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }

      next();
    });
  };
});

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

const optionalAuth = createMockFn((req, res, next) => {
  // Optional auth - don't require authentication but add user if available
  req.user = req.user || null;
  next();
});

// Export the auth middleware as default and named exports
module.exports = authMiddleware;
module.exports.authMiddleware = authMiddleware;
module.exports.generateToken = generateToken;
module.exports.verifyToken = verifyToken;
module.exports.requireAuth = requireAuth;
module.exports.requireRole = requireRole;
module.exports.requirePermission = requirePermission;
module.exports.authorize = authorize;
module.exports.driverAccess = driverAccess;
module.exports.customerAccess = customerAccess;
module.exports.adminAccess = adminAccess;
module.exports.optionalAuth = optionalAuth;
