// Mock enhanced rate limiting middleware for testing

// In-memory store for rate limiting in tests
const rateLimitStore = new Map();

// Helper to generate rate limit key
const generateKey = (req, configName) => {
  const ip = req.ip || req.connection.remoteAddress || '127.0.0.1';
  const userId = req.user?.id || 'anonymous';
  return `${configName}:${ip}:${userId}`;
};

// Mock rate limit check
const checkRateLimit = (key, config) => {
  const now = Date.now();
  const windowStart = now - config.windowMs;
  
  if (!rateLimitStore.has(key)) {
    rateLimitStore.set(key, []);
  }
  
  const requests = rateLimitStore.get(key);
  
  // Remove old requests outside the window
  const validRequests = requests.filter(timestamp => timestamp > windowStart);
  
  // Add current request
  validRequests.push(now);
  
  // Update store
  rateLimitStore.set(key, validRequests);
  
  return {
    count: validRequests.length,
    exceeded: validRequests.length > config.max
  };
};

// Mock rate limit configurations
const configs = {
  default: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: 'Too many requests, please try again later'
  },
  auth: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5,
    message: 'Too many authentication attempts, please try again later'
  },
  api: {
    windowMs: 60 * 1000, // 1 minute
    max: 60,
    message: 'API rate limit exceeded'
  },
  upload: {
    windowMs: 60 * 1000, // 1 minute
    max: 10,
    message: 'Upload rate limit exceeded'
  },
  webhook: {
    windowMs: 60 * 1000, // 1 minute
    max: 100,
    message: 'Webhook rate limit exceeded'
  },
  location: {
    windowMs: 60 * 1000, // 1 minute
    max: 10, // Allow only 10 location updates per minute for testing
    message: 'Location update rate limit exceeded'
  }
};

// Create rate limit middleware
const createRateLimit = (configName = 'default', customConfig = {}) => {
  const config = { ...configs[configName], ...customConfig };
  
  return (req, res, next) => {
    try {
      const key = generateKey(req, configName);
      const result = checkRateLimit(key, config);
      
      // Set rate limit headers
      res.set({
        'X-RateLimit-Limit': config.max,
        'X-RateLimit-Remaining': Math.max(0, config.max - result.count),
        'X-RateLimit-Reset': new Date(Date.now() + config.windowMs).toISOString(),
        'X-RateLimit-Window': config.windowMs
      });
      
      if (result.exceeded) {
        return res.status(429).json({
          error: config.message,
          code: 'RATE_LIMIT_EXCEEDED',
          retryAfter: Math.ceil(config.windowMs / 1000)
        });
      }
      
      next();
    } catch (error) {
      // If rate limiting fails, allow the request to proceed
      next();
    }
  };
};

// Create enhanced rate limit with whitelist support
const createEnhancedRateLimit = (configName = 'default', customConfig = {}) => {
  const rateLimitMiddleware = createRateLimit(configName, customConfig);
  
  return (req, res, next) => {
    // Skip rate limiting for whitelisted users/IPs
    if (req.rateLimitWhitelisted) {
      return next();
    }
    
    return rateLimitMiddleware(req, res, next);
  };
};

// Whitelist middleware
const whitelistMiddleware = (req, res, next) => {
  // In tests, we can mark certain requests as whitelisted
  if (req.headers['x-test-whitelist'] === 'true') {
    req.rateLimitWhitelisted = true;
  }
  next();
};

// Rate limit by user
const rateLimitByUser = (max, windowMinutes) => {
  return createRateLimit('default', {
    max: max,
    windowMs: windowMinutes * 60 * 1000,
    message: `Too many requests, please try again in ${windowMinutes} minutes`
  });
};

// Reset rate limit store (for testing)
const resetRateLimitStore = () => {
  rateLimitStore.clear();
};

module.exports = {
  // Basic rate limiters
  defaultRateLimit: createRateLimit('default'),
  authRateLimit: createRateLimit('auth'),
  apiRateLimit: createRateLimit('api'),
  uploadRateLimit: createRateLimit('upload'),
  webhookRateLimit: createRateLimit('webhook'),
  
  // Enhanced rate limiters with whitelist support
  enhancedApiRateLimit: createEnhancedRateLimit('api'),
  enhancedAuthRateLimit: createEnhancedRateLimit('auth'),
  
  // Whitelist middleware
  whitelistMiddleware,
  
  // Custom rate limiter by user
  rateLimitByUser,
  
  // Location-specific rate limiter for testing
  locationRateLimit: createRateLimit('location'),
  
  // Test utilities
  resetRateLimitStore,
  
  // Service mock
  service: {
    createRateLimit,
    createEnhancedRateLimit,
    configs
  }
};
