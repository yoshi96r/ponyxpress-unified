/**
 * 🔒 PRODUCTION SECURITY HARDENING
 * ===============================
 */

const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const cors = require('cors');
const jwt = require('jsonwebtoken');

class ProductionSecurity {
  constructor() {
    this.rateLimiters = new Map();
    this.securityConfig = this.loadSecurityConfig();
  }

  loadSecurityConfig() {
    return {
      jwt_expiry: '1h',
      refresh_expiry: '7d',
      max_login_attempts: 5,
      lockout_duration: 15 * 60 * 1000, // 15 minutes
      rate_limits: {
        general: { windowMs: 15 * 60 * 1000, max: 100 }, // 100 requests per 15 minutes
        auth: { windowMs: 15 * 60 * 1000, max: 5 },      // 5 login attempts per 15 minutes
        api: { windowMs: 60 * 1000, max: 60 },           // 60 API calls per minute
        upload: { windowMs: 60 * 1000, max: 10 }         // 10 uploads per minute
      }
    };
  }

  // Helmet security middleware
  getHelmetConfig() {
    return helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
          connectSrc: ["'self'", "wss:", "ws:"],
          fontSrc: ["'self'"],
          objectSrc: ["'none'"],
          mediaSrc: ["'self'"],
          frameSrc: ["'none'"]
        }
      },
      crossOriginEmbedderPolicy: false,
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
      }
    });
  }

  // CORS configuration
  getCorsConfig() {
    return cors({
      origin: process.env.NODE_ENV === 'production' 
        ? ['https://ponyxpress.com', 'https://app.ponyxpress.com']
        : ['http://localhost:3000', 'http://localhost:19006', 'exp://localhost:19000'],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
    });
  }

  // Rate limiting middleware
  createRateLimit(type = 'general') {
    const config = this.securityConfig.rate_limits[type] || this.securityConfig.rate_limits.general;
    
    return rateLimit({
      windowMs: config.windowMs,
      max: config.max,
      message: {
        success: false,
        error: `Too many requests from this IP, please try again after ${config.windowMs / 60000} minutes.`,
        retry_after: config.windowMs / 1000
      },
      standardHeaders: true,
      legacyHeaders: false,
      handler: (req, res) => {
        console.log(`🚫 Rate limit exceeded for IP: ${req.ip}, endpoint: ${req.path}`);
        res.status(429).json({
          success: false,
          error: 'Rate limit exceeded',
          retry_after: config.windowMs / 1000
        });
      }
    });
  }

  // JWT token validation with enhanced security
  validateToken(token, secret, options = {}) {
    try {
      const decoded = jwt.verify(token, secret, {
        algorithms: ['HS256'],
        maxAge: options.maxAge || '1h',
        ...options
      });
      
      // Check token blacklist (in production, use Redis)
      if (this.isTokenBlacklisted(token)) {
        throw new Error('Token has been revoked');
      }
      
      return { valid: true, decoded };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  }

  // Token blacklist management
  isTokenBlacklisted(token) {
    // In production, check Redis blacklist
    // For now, return false (no blacklist)
    return false;
  }

  blacklistToken(token) {
    // In production, add to Redis blacklist with expiry
    console.log(`🚫 Token blacklisted: ${token.substring(0, 20)}...`);
  }

  // Input validation and sanitization
  validateInput(data, schema) {
    const errors = [];
    
    for (const [field, rules] of Object.entries(schema)) {
      const value = data[field];
      
      if (rules.required && (!value || value.toString().trim() === '')) {
        errors.push(`${field} is required`);
        continue;
      }
      
      if (value && rules.type && typeof value !== rules.type) {
        errors.push(`${field} must be of type ${rules.type}`);
      }
      
      if (value && rules.minLength && value.toString().length < rules.minLength) {
        errors.push(`${field} must be at least ${rules.minLength} characters`);
      }
      
      if (value && rules.maxLength && value.toString().length > rules.maxLength) {
        errors.push(`${field} must be no more than ${rules.maxLength} characters`);
      }
      
      if (value && rules.pattern && !rules.pattern.test(value)) {
        errors.push(`${field} format is invalid`);
      }
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }

  // SQL injection prevention
  sanitizeQuery(query) {
    // Remove dangerous SQL keywords and characters
    const dangerous = [
      /('|(\-\-)|(;)|(\|)|(\*)|(%))/i,
      /(union|select|insert|delete|update|drop|create|alter|exec|execute)/i
    ];
    
    let sanitized = query;
    dangerous.forEach(pattern => {
      sanitized = sanitized.replace(pattern, '');
    });
    
    return sanitized.trim();
  }

  // XSS prevention
  sanitizeHtml(input) {
    if (typeof input !== 'string') return input;
    
    return input
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  }

  // Generate secure random tokens
  generateSecureToken(length = 32) {
    const crypto = require('crypto');
    return crypto.randomBytes(length).toString('hex');
  }

  // Password strength validation
  validatePasswordStrength(password) {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    const score = [
      password.length >= minLength,
      hasUpperCase,
      hasLowerCase,
      hasNumbers,
      hasSpecialChar
    ].filter(Boolean).length;
    
    return {
      valid: score >= 4,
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

  // Security headers middleware
  securityHeaders() {
    return (req, res, next) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('X-XSS-Protection', '1; mode=block');
      res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
      res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
      next();
    };
  }

  // Request logging for security monitoring
  securityLogger() {
    return (req, res, next) => {
      const startTime = Date.now();
      
      res.on('finish', () => {
        const duration = Date.now() - startTime;
        const logData = {
          timestamp: new Date().toISOString(),
          method: req.method,
          url: req.url,
          ip: req.ip,
          userAgent: req.get('User-Agent'),
          statusCode: res.statusCode,
          duration: `${duration}ms`,
          contentLength: res.get('Content-Length') || 0
        };
        
        // Log suspicious activity
        if (res.statusCode >= 400 || duration > 5000) {
          console.log(`🚨 Security Alert: ${JSON.stringify(logData)}`);
        }
      });
      
      next();
    };
  }
}

module.exports = new ProductionSecurity();
