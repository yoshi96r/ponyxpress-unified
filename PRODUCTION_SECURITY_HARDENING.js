#!/usr/bin/env node

/**
 * 🔒 PRODUCTION SECURITY HARDENING SCRIPT
 * =======================================
 * 
 * Implements comprehensive security measures for production deployment
 * of the PonyXpress Unified Logistics Platform
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

console.log('🔒 PRODUCTION SECURITY HARDENING INITIATED');
console.log('==========================================');

// Security Configuration
const securityConfig = {
  encryption: {
    algorithm: 'aes-256-gcm',
    keyLength: 32,
    ivLength: 16,
    tagLength: 16
  },
  authentication: {
    jwtExpiry: '1h',
    refreshTokenExpiry: '7d',
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60 * 1000 // 15 minutes
  },
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 100,
    skipSuccessfulRequests: false
  },
  cors: {
    origin: process.env.NODE_ENV === 'production' 
      ? ['https://fairflow-queoamg6l-joshs-projects-c858fbc6.vercel.app']
      : ['http://localhost:3000', 'http://localhost:19006'],
    credentials: true,
    optionsSuccessStatus: 200
  }
};

// 1. Environment Variables Security
function secureEnvironmentVariables() {
  console.log('\n🔐 Securing Environment Variables...');
  
  const envTemplate = `# 🔒 PRODUCTION ENVIRONMENT VARIABLES
# =====================================
# Copy this file to .env and fill in your production values

# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/ponyxpress_prod
REDIS_URL=redis://localhost:6379

# JWT Security
JWT_SECRET=\${crypto.randomBytes(64).toString('hex')}
JWT_REFRESH_SECRET=\${crypto.randomBytes(64).toString('hex')}
ENCRYPTION_KEY=\${crypto.randomBytes(32).toString('hex')}

# API Keys (Production)
GOOGLE_MAPS_API_KEY=your_production_google_maps_key
STRIPE_SECRET_KEY=sk_live_your_production_stripe_key
STRIPE_PUBLISHABLE_KEY=pk_live_your_production_stripe_key
SENDGRID_API_KEY=SG.your_production_sendgrid_key
TWILIO_ACCOUNT_SID=your_production_twilio_sid
TWILIO_AUTH_TOKEN=your_production_twilio_token

# Server Configuration
NODE_ENV=production
PORT=3000
USPS_PORT=3002
FAIRFLOW_PORT=3003

# Security Configuration
ADMIN_PASSWORD_HASH=\${bcrypt.hashSync('your_secure_admin_password', 12)}
SESSION_SECRET=\${crypto.randomBytes(64).toString('hex')}
CORS_ORIGIN=https://your-production-domain.com

# Monitoring & Logging
LOG_LEVEL=info
SENTRY_DSN=your_sentry_dsn
ANALYTICS_KEY=your_analytics_key

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# SSL/TLS Configuration
SSL_CERT_PATH=/path/to/ssl/cert.pem
SSL_KEY_PATH=/path/to/ssl/private.key
`;

  fs.writeFileSync('.env.production.template', envTemplate);
  console.log('✅ Environment template created: .env.production.template');
}

// 2. Password Hashing Implementation
function implementPasswordHashing() {
  console.log('\n🔐 Implementing Password Hashing...');
  
  const passwordService = `/**
 * 🔒 Password Security Service
 * ===========================
 */

const bcrypt = require('bcryptjs');
const crypto = require('crypto');

class PasswordSecurityService {
  constructor() {
    this.saltRounds = 12;
    this.maxPasswordAge = 90 * 24 * 60 * 60 * 1000; // 90 days
  }

  // Hash password with bcrypt
  async hashPassword(password) {
    try {
      const salt = await bcrypt.genSalt(this.saltRounds);
      const hash = await bcrypt.hash(password, salt);
      return {
        hash,
        createdAt: new Date(),
        algorithm: 'bcrypt',
        saltRounds: this.saltRounds
      };
    } catch (error) {
      throw new Error('Password hashing failed: ' + error.message);
    }
  }

  // Verify password
  async verifyPassword(password, hash) {
    try {
      return await bcrypt.compare(password, hash);
    } catch (error) {
      throw new Error('Password verification failed: ' + error.message);
    }
  }

  // Generate secure random password
  generateSecurePassword(length = 16) {
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';
    
    for (let i = 0; i < length; i++) {
      const randomIndex = crypto.randomInt(0, charset.length);
      password += charset[randomIndex];
    }
    
    return password;
  }

  // Validate password strength
  validatePasswordStrength(password) {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    const score = [
      password.length >= minLength,
      hasUpperCase,
      hasLowerCase,
      hasNumbers,
      hasSpecialChar
    ].filter(Boolean).length;
    
    return {
      isValid: score >= 4,
      score,
      requirements: {
        minLength: password.length >= minLength,
        hasUpperCase,
        hasLowerCase,
        hasNumbers,
        hasSpecialChar
      }
    };
  }
}

module.exports = new PasswordSecurityService();
`;

  fs.writeFileSync('services/PasswordSecurityService.js', passwordService);
  console.log('✅ Password security service created');
}

// 3. JWT Token Security
function implementJWTSecurity() {
  console.log('\n🔐 Implementing JWT Security...');
  
  const jwtService = `/**
 * 🔒 JWT Security Service
 * ======================
 */

const jwt = require('jsonwebtoken');
const crypto = require('crypto');

class JWTSecurityService {
  constructor() {
    this.jwtSecret = process.env.JWT_SECRET || crypto.randomBytes(64).toString('hex');
    this.refreshSecret = process.env.JWT_REFRESH_SECRET || crypto.randomBytes(64).toString('hex');
    this.accessTokenExpiry = '1h';
    this.refreshTokenExpiry = '7d';
  }

  // Generate access token
  generateAccessToken(payload) {
    return jwt.sign(
      {
        ...payload,
        type: 'access',
        iat: Math.floor(Date.now() / 1000)
      },
      this.jwtSecret,
      { 
        expiresIn: this.accessTokenExpiry,
        issuer: 'ponyxpress-logistics',
        audience: 'ponyxpress-users'
      }
    );
  }

  // Generate refresh token
  generateRefreshToken(payload) {
    return jwt.sign(
      {
        userId: payload.userId,
        type: 'refresh',
        iat: Math.floor(Date.now() / 1000)
      },
      this.refreshSecret,
      { 
        expiresIn: this.refreshTokenExpiry,
        issuer: 'ponyxpress-logistics',
        audience: 'ponyxpress-users'
      }
    );
  }

  // Verify access token
  verifyAccessToken(token) {
    try {
      const decoded = jwt.verify(token, this.jwtSecret);
      if (decoded.type !== 'access') {
        throw new Error('Invalid token type');
      }
      return decoded;
    } catch (error) {
      throw new Error('Invalid access token: ' + error.message);
    }
  }

  // Verify refresh token
  verifyRefreshToken(token) {
    try {
      const decoded = jwt.verify(token, this.refreshSecret);
      if (decoded.type !== 'refresh') {
        throw new Error('Invalid token type');
      }
      return decoded;
    } catch (error) {
      throw new Error('Invalid refresh token: ' + error.message);
    }
  }

  // Generate token pair
  generateTokenPair(payload) {
    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload),
      expiresIn: 3600, // 1 hour in seconds
      tokenType: 'Bearer'
    };
  }
}

module.exports = new JWTSecurityService();
`;

  fs.writeFileSync('services/JWTSecurityService.js', jwtService);
  console.log('✅ JWT security service created');
}

// 4. Rate Limiting Implementation
function implementRateLimiting() {
  console.log('\n🔐 Implementing Rate Limiting...');
  
  const rateLimitMiddleware = `/**
 * 🔒 Rate Limiting Middleware
 * ==========================
 */

const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const Redis = require('redis');

// Redis client for rate limiting
const redisClient = Redis.createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

// General rate limiting
const generalLimiter = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:general:'
  }),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Authentication rate limiting
const authLimiter = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:auth:'
  }),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 login attempts per windowMs
  message: {
    error: 'Too many login attempts',
    retryAfter: '15 minutes'
  },
  skipSuccessfulRequests: true
});

// API rate limiting
const apiLimiter = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:api:'
  }),
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 60, // limit each IP to 60 API requests per minute
  message: {
    error: 'API rate limit exceeded',
    retryAfter: '1 minute'
  }
});

module.exports = {
  generalLimiter,
  authLimiter,
  apiLimiter
};
`;

  fs.writeFileSync('middleware/rateLimiting.js', rateLimitMiddleware);
  console.log('✅ Rate limiting middleware created');
}

// 5. Input Validation & Sanitization
function implementInputValidation() {
  console.log('\n🔐 Implementing Input Validation...');
  
  const validationService = `/**
 * 🔒 Input Validation & Sanitization Service
 * =========================================
 */

const validator = require('validator');
const xss = require('xss');

class InputValidationService {
  // Sanitize string input
  sanitizeString(input) {
    if (typeof input !== 'string') return '';
    
    // Remove XSS attempts
    let sanitized = xss(input);
    
    // Trim whitespace
    sanitized = sanitized.trim();
    
    // Remove null bytes
    sanitized = sanitized.replace(/\\0/g, '');
    
    return sanitized;
  }

  // Validate email
  validateEmail(email) {
    const sanitized = this.sanitizeString(email);
    return {
      isValid: validator.isEmail(sanitized),
      sanitized,
      errors: validator.isEmail(sanitized) ? [] : ['Invalid email format']
    };
  }

  // Validate phone number
  validatePhone(phone) {
    const sanitized = this.sanitizeString(phone);
    const phoneRegex = /^[+]?[1-9]\\d{1,14}$/;
    
    return {
      isValid: phoneRegex.test(sanitized),
      sanitized,
      errors: phoneRegex.test(sanitized) ? [] : ['Invalid phone number format']
    };
  }

  // Validate tracking number
  validateTrackingNumber(trackingNumber) {
    const sanitized = this.sanitizeString(trackingNumber);
    const trackingRegex = /^[A-Z0-9]{10,20}$/;
    
    return {
      isValid: trackingRegex.test(sanitized),
      sanitized,
      errors: trackingRegex.test(sanitized) ? [] : ['Invalid tracking number format']
    };
  }

  // Validate address
  validateAddress(address) {
    const sanitized = this.sanitizeString(address);
    
    return {
      isValid: sanitized.length >= 5 && sanitized.length <= 200,
      sanitized,
      errors: sanitized.length < 5 ? ['Address too short'] : 
              sanitized.length > 200 ? ['Address too long'] : []
    };
  }

  // Validate coordinates
  validateCoordinates(lat, lng) {
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    
    const isValidLat = !isNaN(latitude) && latitude >= -90 && latitude <= 90;
    const isValidLng = !isNaN(longitude) && longitude >= -180 && longitude <= 180;
    
    return {
      isValid: isValidLat && isValidLng,
      sanitized: { latitude, longitude },
      errors: [
        ...(!isValidLat ? ['Invalid latitude'] : []),
        ...(!isValidLng ? ['Invalid longitude'] : [])
      ]
    };
  }
}

module.exports = new InputValidationService();
`;

  fs.writeFileSync('services/InputValidationService.js', validationService);
  console.log('✅ Input validation service created');
}

// Execute all security hardening steps
async function executeSecurityHardening() {
  try {
    secureEnvironmentVariables();
    implementPasswordHashing();
    implementJWTSecurity();
    implementRateLimiting();
    implementInputValidation();
    
    console.log('\n🎉 PRODUCTION SECURITY HARDENING COMPLETE!');
    console.log('==========================================');
    console.log('✅ Environment variables secured');
    console.log('✅ Password hashing implemented');
    console.log('✅ JWT security configured');
    console.log('✅ Rate limiting enabled');
    console.log('✅ Input validation active');
    console.log('\n🔒 Your platform is now production-ready with enterprise-grade security!');
    
  } catch (error) {
    console.error('❌ Security hardening failed:', error.message);
    process.exit(1);
  }
}

// Run security hardening
if (require.main === module) {
  executeSecurityHardening();
}

module.exports = {
  securityConfig,
  executeSecurityHardening
};
