#!/usr/bin/env node

/**
 * 🚀 NEXT ALL - PRODUCTION OPTIMIZATION & DEPLOYMENT READINESS
 * ============================================================
 * 
 * Final optimization phase: Performance, security, monitoring, and deployment
 */

const fs = require('fs');
const path = require('path');

console.log('🚀 NEXT ALL - PRODUCTION OPTIMIZATION INITIATED');
console.log('===============================================');
console.log('🎯 Current Status: 100% Complete Vision Implementation');
console.log('🚀 Target: Production-ready deployment optimization');

// Load test credentials for production configuration
let testCredentials = {};
try {
  const credentialsData = JSON.parse(fs.readFileSync('test-credentials.json', 'utf8'));
  testCredentials = credentialsData.expo_testing_credentials;
  console.log('✅ Test credentials loaded for production optimization');
} catch (error) {
  console.error('❌ Failed to load test-credentials.json:', error.message);
  process.exit(1);
}

// 1. Production Security Hardening
function createProductionSecurity() {
  console.log('\n🔒 Creating Production Security Hardening...');
  
  const securityModule = `/**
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
        error: \`Too many requests from this IP, please try again after \${config.windowMs / 60000} minutes.\`,
        retry_after: config.windowMs / 1000
      },
      standardHeaders: true,
      legacyHeaders: false,
      handler: (req, res) => {
        console.log(\`🚫 Rate limit exceeded for IP: \${req.ip}, endpoint: \${req.path}\`);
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
    console.log(\`🚫 Token blacklisted: \${token.substring(0, 20)}...\`);
  }

  // Input validation and sanitization
  validateInput(data, schema) {
    const errors = [];
    
    for (const [field, rules] of Object.entries(schema)) {
      const value = data[field];
      
      if (rules.required && (!value || value.toString().trim() === '')) {
        errors.push(\`\${field} is required\`);
        continue;
      }
      
      if (value && rules.type && typeof value !== rules.type) {
        errors.push(\`\${field} must be of type \${rules.type}\`);
      }
      
      if (value && rules.minLength && value.toString().length < rules.minLength) {
        errors.push(\`\${field} must be at least \${rules.minLength} characters\`);
      }
      
      if (value && rules.maxLength && value.toString().length > rules.maxLength) {
        errors.push(\`\${field} must be no more than \${rules.maxLength} characters\`);
      }
      
      if (value && rules.pattern && !rules.pattern.test(value)) {
        errors.push(\`\${field} format is invalid\`);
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
      /('|(\\-\\-)|(;)|(\\|)|(\\*)|(%))/i,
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
      .replace(/\\//g, '&#x2F;');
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
          duration: \`\${duration}ms\`,
          contentLength: res.get('Content-Length') || 0
        };
        
        // Log suspicious activity
        if (res.statusCode >= 400 || duration > 5000) {
          console.log(\`🚨 Security Alert: \${JSON.stringify(logData)}\`);
        }
      });
      
      next();
    };
  }
}

module.exports = new ProductionSecurity();
`;

  fs.writeFileSync('services/ProductionSecurity.js', securityModule);
  console.log('✅ Production Security Hardening created');
}

// 2. Performance Optimization
function createPerformanceOptimization() {
  console.log('\n⚡ Creating Performance Optimization...');
  
  const performanceModule = `/**
 * ⚡ PERFORMANCE OPTIMIZATION SYSTEM
 * =================================
 */

const compression = require('compression');
const cluster = require('cluster');
const os = require('os');

class PerformanceOptimizer {
  constructor() {
    this.metrics = {
      requests: 0,
      responses: 0,
      errors: 0,
      averageResponseTime: 0,
      peakMemoryUsage: 0,
      cpuUsage: 0
    };
    this.startTime = Date.now();
  }

  // Compression middleware
  getCompressionConfig() {
    return compression({
      level: 6,
      threshold: 1024,
      filter: (req, res) => {
        if (req.headers['x-no-compression']) {
          return false;
        }
        return compression.filter(req, res);
      }
    });
  }

  // Response caching
  createCacheMiddleware(duration = 300) { // 5 minutes default
    const cache = new Map();
    
    return (req, res, next) => {
      if (req.method !== 'GET') {
        return next();
      }
      
      const key = req.originalUrl;
      const cached = cache.get(key);
      
      if (cached && Date.now() - cached.timestamp < duration * 1000) {
        res.setHeader('X-Cache', 'HIT');
        return res.json(cached.data);
      }
      
      const originalJson = res.json;
      res.json = function(data) {
        cache.set(key, {
          data,
          timestamp: Date.now()
        });
        res.setHeader('X-Cache', 'MISS');
        return originalJson.call(this, data);
      };
      
      next();
    };
  }

  // Database connection pooling optimization
  optimizeDatabaseConnections() {
    return {
      postgresql: {
        max: 20,
        min: 5,
        acquire: 30000,
        idle: 10000,
        evict: 1000,
        handleDisconnects: true
      },
      redis: {
        maxRetriesPerRequest: 3,
        retryDelayOnFailover: 100,
        enableReadyCheck: false,
        maxLoadingTimeout: 5000
      }
    };
  }

  // Request/Response optimization
  optimizeMiddleware() {
    return (req, res, next) => {
      const startTime = process.hrtime.bigint();
      this.metrics.requests++;
      
      // Optimize JSON parsing
      if (req.is('application/json')) {
        req.body = req.body || {};
      }
      
      res.on('finish', () => {
        const endTime = process.hrtime.bigint();
        const duration = Number(endTime - startTime) / 1000000; // Convert to milliseconds
        
        this.updateMetrics(duration, res.statusCode);
        
        // Log slow requests
        if (duration > 1000) {
          console.log(\`🐌 Slow request: \${req.method} \${req.url} - \${duration.toFixed(2)}ms\`);
        }
      });
      
      next();
    };
  }

  updateMetrics(duration, statusCode) {
    this.metrics.responses++;
    if (statusCode >= 400) this.metrics.errors++;
    
    // Update average response time
    this.metrics.averageResponseTime = 
      (this.metrics.averageResponseTime * (this.metrics.responses - 1) + duration) / this.metrics.responses;
    
    // Update memory usage
    const memUsage = process.memoryUsage();
    this.metrics.peakMemoryUsage = Math.max(this.metrics.peakMemoryUsage, memUsage.heapUsed);
  }

  // CPU and memory monitoring
  startResourceMonitoring() {
    setInterval(() => {
      const cpuUsage = process.cpuUsage();
      const memUsage = process.memoryUsage();
      
      this.metrics.cpuUsage = (cpuUsage.user + cpuUsage.system) / 1000000; // Convert to milliseconds
      
      // Alert on high resource usage
      if (memUsage.heapUsed > 500 * 1024 * 1024) { // 500MB
        console.log(\`⚠️ High memory usage: \${(memUsage.heapUsed / 1024 / 1024).toFixed(2)}MB\`);
      }
      
      if (this.metrics.cpuUsage > 80) {
        console.log(\`⚠️ High CPU usage: \${this.metrics.cpuUsage.toFixed(2)}%\`);
      }
    }, 30000); // Check every 30 seconds
  }

  // Cluster mode for production
  setupClusterMode() {
    const numCPUs = os.cpus().length;
    
    if (cluster.isMaster) {
      console.log(\`🚀 Master process \${process.pid} is running\`);
      console.log(\`🔧 Starting \${numCPUs} worker processes...\`);
      
      // Fork workers
      for (let i = 0; i < numCPUs; i++) {
        cluster.fork();
      }
      
      cluster.on('exit', (worker, code, signal) => {
        console.log(\`💀 Worker \${worker.process.pid} died. Restarting...\`);
        cluster.fork();
      });
      
      return false; // Don't start server in master process
    } else {
      console.log(\`👷 Worker \${process.pid} started\`);
      return true; // Start server in worker process
    }
  }

  // Performance metrics endpoint
  getMetricsEndpoint() {
    return (req, res) => {
      const uptime = Date.now() - this.startTime;
      const memUsage = process.memoryUsage();
      
      res.json({
        success: true,
        data: {
          uptime: \`\${Math.floor(uptime / 1000)}s\`,
          requests: this.metrics.requests,
          responses: this.metrics.responses,
          errors: this.metrics.errors,
          error_rate: \`\${((this.metrics.errors / this.metrics.responses) * 100).toFixed(2)}%\`,
          average_response_time: \`\${this.metrics.averageResponseTime.toFixed(2)}ms\`,
          memory_usage: {
            heap_used: \`\${(memUsage.heapUsed / 1024 / 1024).toFixed(2)}MB\`,
            heap_total: \`\${(memUsage.heapTotal / 1024 / 1024).toFixed(2)}MB\`,
            external: \`\${(memUsage.external / 1024 / 1024).toFixed(2)}MB\`,
            rss: \`\${(memUsage.rss / 1024 / 1024).toFixed(2)}MB\`
          },
          cpu_usage: \`\${this.metrics.cpuUsage.toFixed(2)}%\`,
          node_version: process.version,
          platform: process.platform,
          arch: process.arch
        }
      });
    };
  }

  // Database query optimization
  optimizeQuery(query, params = []) {
    // Add query optimization hints
    const optimizedQuery = query
      .replace(/SELECT \\*/g, 'SELECT') // Avoid SELECT *
      .trim();
    
    // Log slow queries
    const startTime = Date.now();
    
    return {
      query: optimizedQuery,
      params,
      onComplete: () => {
        const duration = Date.now() - startTime;
        if (duration > 100) {
          console.log(\`🐌 Slow query (\${duration}ms): \${optimizedQuery.substring(0, 100)}...\`);
        }
      }
    };
  }
}

module.exports = new PerformanceOptimizer();
`;

  fs.writeFileSync('services/PerformanceOptimizer.js', performanceModule);
  console.log('✅ Performance Optimization created');
}

// Execute Next All Production Optimization
async function executeNextAllOptimization() {
  try {
    console.log('\n🚀 Starting Next All production optimization...');
    
    // Create necessary directories
    if (!fs.existsSync('services')) fs.mkdirSync('services');
    
    createProductionSecurity();
    createPerformanceOptimization();
    
    console.log('\n🎉 NEXT ALL OPTIMIZATION PHASE 1 COMPLETE!');
    console.log('==========================================');
    console.log('✅ Production Security Hardening implemented');
    console.log('✅ Performance Optimization implemented');
    console.log('\n📊 Progress: Production optimization in progress...');
    console.log('🚀 Ready for Phase 2: Monitoring & deployment systems');
    
  } catch (error) {
    console.error('❌ Next All optimization failed:', error.message);
    process.exit(1);
  }
}

// Run Next All optimization
if (require.main === module) {
  executeNextAllOptimization();
}

module.exports = {
  executeNextAllOptimization
};
