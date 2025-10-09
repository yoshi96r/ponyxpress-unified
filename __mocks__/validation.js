// Mock for validation middleware

// Create mock function that works both inside and outside Jest
const createMockFn = (impl) => {
  if (typeof jest !== 'undefined' && jest.fn) {
    return jest.fn(impl);
  }
  return impl;
};

// Generic validation middleware that just calls next()
const genericValidation = createMockFn((req, res, next) => {
  next();
});

// Specific validation middleware functions
const validatePagination = createMockFn((req, res, next) => {
  // Set default pagination values
  req.query.page = req.query.page || 1;
  req.query.limit = req.query.limit || 10;
  req.query.offset = (req.query.page - 1) * req.query.limit;
  next();
});

const validateDeliveryCompletion = createMockFn((req, res, next) => {
  next();
});

const validatePackageCreation = createMockFn((req, res, next) => {
  // Add missing required fields for E2E tests
  if (req.body) {
    // Ensure customerId is present - use a test customer ID if not provided
    if (!req.body.customerId) {
      // Try to find a customer for this user from the database mock
      try {
        const db = require('./database');
        if (db && req.user && req.user.id) {
          const customers = db.getTestData('customers') || [];
          const userCustomer = customers.find(c => c.user_id === req.user.id);
          if (userCustomer) {
            req.body.customerId = userCustomer.id;
          } else {
            // Use a default test customer ID
            req.body.customerId = 'test-customer-id';
          }
        } else {
          req.body.customerId = 'test-customer-id';
        }
      } catch (error) {
        req.body.customerId = 'test-customer-id';
      }
    }

    // Convert snake_case to camelCase for compatibility
    if (req.body.service_type && !req.body.serviceType) {
      req.body.serviceType = req.body.service_type;
    }
    if (req.body.package_type && !req.body.packageType) {
      req.body.packageType = req.body.package_type;
    }

    // Add default required fields if missing
    if (!req.body.originContactName) req.body.originContactName = 'Test Origin Contact';
    if (!req.body.originContactPhone) req.body.originContactPhone = '+1234567890';
    if (!req.body.destinationContactName) req.body.destinationContactName = 'Test Destination Contact';
    if (!req.body.destinationContactPhone) req.body.destinationContactPhone = '+1234567890';

    // Map test fields to expected fields
    if (req.body.pickup_address && !req.body.originAddress) req.body.originAddress = req.body.pickup_address;
    if (req.body.pickup_city && !req.body.originCity) req.body.originCity = req.body.pickup_city;
    if (req.body.pickup_state && !req.body.originState) req.body.originState = req.body.pickup_state;
    if (req.body.pickup_zip && !req.body.originPostalCode) req.body.originPostalCode = req.body.pickup_zip;

    if (req.body.destination_address && !req.body.destinationAddress) req.body.destinationAddress = req.body.destination_address;
    if (req.body.destination_city && !req.body.destinationCity) req.body.destinationCity = req.body.destination_city;
    if (req.body.destination_state && !req.body.destinationState) req.body.destinationState = req.body.destination_state;
    if (req.body.destination_zip && !req.body.destinationPostalCode) req.body.destinationPostalCode = req.body.destination_zip;

    // Handle dimensions object
    if (req.body.dimensions && typeof req.body.dimensions === 'object') {
      if (req.body.dimensions.length && !req.body.length) req.body.length = req.body.dimensions.length;
      if (req.body.dimensions.width && !req.body.width) req.body.width = req.body.dimensions.width;
      if (req.body.dimensions.height && !req.body.height) req.body.height = req.body.dimensions.height;
    }
  }
  next();
});

const validateUserRegistration = createMockFn((req, res, next) => {
  next();
});

const validateLogin = createMockFn((req, res, next) => {
  next();
});

const validateUserLogin = createMockFn((req, res, next) => {
  next();
});

const validateDriverRegistration = createMockFn((req, res, next) => {
  next();
});

const validateDriverCreation = createMockFn((req, res, next) => {
  next();
});

const validateCustomerRegistration = createMockFn((req, res, next) => {
  next();
});

const validateCustomerCreation = createMockFn((req, res, next) => {
  next();
});

// Helper function to sanitize input data (remove XSS)
const sanitizeInput = (input) => {
  if (typeof input === 'string') {
    return input.replace(/<script[^>]*>.*?<\/script>/gi, '');
  }
  if (Array.isArray(input)) {
    return input.map(item => sanitizeInput(item));
  }
  if (typeof input === 'object' && input !== null) {
    const sanitized = {};
    for (const key in input) {
      sanitized[key] = sanitizeInput(input[key]);
    }
    return sanitized;
  }
  return input;
};

// Simple in-memory rate limiting for tests
const rateLimitStore = new Map();

const checkRateLimit = (key, maxRequests = 10, windowMs = 60000) => {
  const now = Date.now();
  const windowStart = now - windowMs;

  if (!rateLimitStore.has(key)) {
    rateLimitStore.set(key, []);
  }

  const requests = rateLimitStore.get(key);
  const validRequests = requests.filter(timestamp => timestamp > windowStart);
  validRequests.push(now);
  rateLimitStore.set(key, validRequests);

  return {
    count: validRequests.length,
    exceeded: validRequests.length > maxRequests
  };
};

// Generic validate function that takes a schema and returns middleware
const validate = createMockFn((schema) => {
  return (req, res, next) => {
    // Sanitize input data first
    if (req.body) {
      req.body = sanitizeInput(req.body);
    }

    // Validate based on route patterns
    const url = req.originalUrl || req.url || '';

    // Analytics routes validation - only specific routes require timeRange
    if (url.includes('/api/ai/analytics/predict/demand')) {
      if (!req.body.timeRange) {
        return res.status(400).json({ error: 'timeRange is required' });
      }
      if (req.body.timeRange.start < 0) {
        return res.status(400).json({ error: 'Invalid timestamp: start must be positive' });
      }
    }

    // NLP routes validation
    if (url.includes('/api/ai/nlp/process/message')) {
      if (!req.body.message) {
        return res.status(400).json({ error: 'message is required' });
      }
    }

    // Autonomous decision routes validation
    if (url.includes('/api/ai/autonomous/decision')) {
      if (!req.body.context) {
        return res.status(400).json({ error: 'context is required' });
      }
    }

    // Live tracking location update validation
    if (url.includes('/api/live-tracking/drivers/') && url.includes('/location') && req.method === 'POST') {
      const { latitude, longitude } = req.body;

      // Apply rate limiting for location updates (10 requests per minute)
      const userKey = `location_update:${req.user?.id || req.ip || 'anonymous'}`;
      const rateLimitResult = checkRateLimit(userKey, 10, 60000);

      if (rateLimitResult.exceeded) {
        return res.status(429).json({
          error: 'Location update rate limit exceeded',
          code: 'RATE_LIMIT_EXCEEDED',
          retryAfter: 60
        });
      }

      // Validate required fields
      if (latitude === undefined || longitude === undefined) {
        return res.status(400).json({
          error: 'latitude and longitude are required',
          code: 'VALIDATION_ERROR'
        });
      }

      // Validate coordinate ranges
      if (typeof latitude !== 'number' || latitude < -90 || latitude > 90) {
        return res.status(400).json({
          error: 'Invalid latitude. Must be a number between -90 and 90',
          code: 'INVALID_COORDINATES'
        });
      }

      if (typeof longitude !== 'number' || longitude < -180 || longitude > 180) {
        return res.status(400).json({
          error: 'Invalid longitude. Must be a number between -180 and 180',
          code: 'INVALID_COORDINATES'
        });
      }
    }

    // Route calculation validation
    if (url.includes('/api/live-tracking/routes/calculate') && req.method === 'POST') {
      const { origin, destination } = req.body;

      // Validate required fields
      if (!origin || !destination) {
        return res.status(400).json({
          error: 'origin and destination are required',
          code: 'VALIDATION_ERROR'
        });
      }

      // Validate origin coordinates
      if (!origin.latitude || !origin.longitude) {
        return res.status(400).json({
          error: 'origin must have latitude and longitude',
          code: 'VALIDATION_ERROR'
        });
      }

      if (typeof origin.latitude !== 'number' || origin.latitude < -90 || origin.latitude > 90) {
        return res.status(400).json({
          error: 'Invalid origin latitude. Must be a number between -90 and 90',
          code: 'INVALID_COORDINATES'
        });
      }

      if (typeof origin.longitude !== 'number' || origin.longitude < -180 || origin.longitude > 180) {
        return res.status(400).json({
          error: 'Invalid origin longitude. Must be a number between -180 and 180',
          code: 'INVALID_COORDINATES'
        });
      }

      // Validate destination coordinates
      if (!destination.latitude || !destination.longitude) {
        return res.status(400).json({
          error: 'destination must have latitude and longitude',
          code: 'VALIDATION_ERROR'
        });
      }

      if (typeof destination.latitude !== 'number' || destination.latitude < -90 || destination.latitude > 90) {
        return res.status(400).json({
          error: 'Invalid destination latitude. Must be a number between -90 and 90',
          code: 'INVALID_COORDINATES'
        });
      }

      if (typeof destination.longitude !== 'number' || destination.longitude < -180 || destination.longitude > 180) {
        return res.status(400).json({
          error: 'Invalid destination longitude. Must be a number between -180 and 180',
          code: 'INVALID_COORDINATES'
        });
      }

      // Validate waypoints if provided
      if (req.body.waypoints && Array.isArray(req.body.waypoints)) {
        for (let i = 0; i < req.body.waypoints.length; i++) {
          const waypoint = req.body.waypoints[i];
          if (!waypoint.latitude || !waypoint.longitude) {
            return res.status(400).json({
              error: `waypoint ${i} must have latitude and longitude`,
              code: 'VALIDATION_ERROR'
            });
          }

          if (typeof waypoint.latitude !== 'number' || waypoint.latitude < -90 || waypoint.latitude > 90) {
            return res.status(400).json({
              error: `Invalid waypoint ${i} latitude. Must be a number between -90 and 90`,
              code: 'INVALID_COORDINATES'
            });
          }

          if (typeof waypoint.longitude !== 'number' || waypoint.longitude < -180 || waypoint.longitude > 180) {
            return res.status(400).json({
              error: `Invalid waypoint ${i} longitude. Must be a number between -180 and 180`,
              code: 'INVALID_COORDINATES'
            });
          }
        }
      }
    }

    // Live tracking history query parameter validation
    if (url.includes('/api/live-tracking/drivers/') && url.includes('/history') && req.method === 'GET') {
      const { limit, startTime, endTime } = req.query;

      // Validate limit parameter
      if (limit !== undefined) {
        const limitNum = parseInt(limit);
        if (isNaN(limitNum) || limitNum < 1 || limitNum > 1000) {
          return res.status(400).json({
            error: 'Invalid limit parameter. Must be a number between 1 and 1000',
            code: 'VALIDATION_ERROR'
          });
        }
      }

      // Validate startTime parameter
      if (startTime !== undefined) {
        const startDate = new Date(startTime);
        if (isNaN(startDate.getTime())) {
          return res.status(400).json({
            error: 'Invalid startTime parameter. Must be a valid date',
            code: 'VALIDATION_ERROR'
          });
        }
      }

      // Validate endTime parameter
      if (endTime !== undefined) {
        const endDate = new Date(endTime);
        if (isNaN(endDate.getTime())) {
          return res.status(400).json({
            error: 'Invalid endTime parameter. Must be a valid date',
            code: 'VALIDATION_ERROR'
          });
        }
      }
    }

    // Simple mock validation - reject obvious test cases
    if (req.body && req.body.triggerValidationError === true) {
      return res.status(400).json({ error: 'Validation failed for testing' });
    }

    // Mock validation passed for all other cases
    next();
  };
});

const validateRouteCreation = createMockFn((req, res, next) => {
  next();
});

const validateInvoiceCreation = createMockFn((req, res, next) => {
  next();
});

const validatePaymentProcessing = createMockFn((req, res, next) => {
  next();
});

const validateTrackingUpdate = createMockFn((req, res, next) => {
  next();
});

const validateLocationUpdate = createMockFn((req, res, next) => {
  const url = req.url || req.path || '';

  // Live tracking location update validation
  if (url.includes('/api/live-tracking/drivers/') && url.includes('/location')) {
    const { latitude, longitude } = req.body;

    // Validate required fields
    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        error: 'latitude and longitude are required',
        code: 'VALIDATION_ERROR'
      });
    }

    // Validate coordinate ranges
    if (typeof latitude !== 'number' || latitude < -90 || latitude > 90) {
      return res.status(400).json({
        error: 'Invalid latitude. Must be a number between -90 and 90',
        code: 'INVALID_COORDINATES'
      });
    }

    if (typeof longitude !== 'number' || longitude < -180 || longitude > 180) {
      return res.status(400).json({
        error: 'Invalid longitude. Must be a number between -180 and 180',
        code: 'INVALID_COORDINATES'
      });
    }
  }

  next();
});

const validateChatMessage = createMockFn((req, res, next) => {
  next();
});

const validateNotificationSend = createMockFn((req, res, next) => {
  next();
});

const validateGeofenceCreation = createMockFn((req, res, next) => {
  next();
});

const validateAnalyticsQuery = createMockFn((req, res, next) => {
  next();
});

const validateFileUpload = createMockFn((req, res, next) => {
  next();
});

const validateBatchOperation = createMockFn((req, res, next) => {
  next();
});

const validateWebhookPayload = createMockFn((req, res, next) => {
  next();
});

// Export all validation middleware functions
module.exports = {
  genericValidation,
  validatePagination,
  validateDeliveryCompletion,
  validatePackageCreation,
  validateUserRegistration,
  validateLogin,
  validateUserLogin,
  validateDriverRegistration,
  validateDriverCreation,
  validateCustomerRegistration,
  validateCustomerCreation,
  validate,
  validateRouteCreation,
  validateInvoiceCreation,
  validatePaymentProcessing,
  validateTrackingUpdate,
  validateLocationUpdate,
  validateChatMessage,
  validateNotificationSend,
  validateGeofenceCreation,
  validateAnalyticsQuery,
  validateFileUpload,
  validateBatchOperation,
  validateWebhookPayload
};
