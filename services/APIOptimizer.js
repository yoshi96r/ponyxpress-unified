/**
 * ⚡ API Response Optimizer
 * ========================
 */

const compression = require('compression');
const helmet = require('helmet');

class APIOptimizer {
  // Compression middleware
  getCompressionMiddleware() {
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

  // Response optimization middleware
  optimizeResponse() {
    return (req, res, next) => {
      // Set cache headers for static content
      if (req.url.match(/\.(css|js|png|jpg|jpeg|gif|ico|svg)$/)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000'); // 1 year
      }
      
      // Set security headers
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('X-XSS-Protection', '1; mode=block');
      
      // Enable keep-alive
      res.setHeader('Connection', 'keep-alive');
      
      next();
    };
  }

  // JSON response optimization
  optimizeJSONResponse(data) {
    // Remove null values
    const removeNulls = (obj) => {
      if (Array.isArray(obj)) {
        return obj.map(removeNulls);
      } else if (obj !== null && typeof obj === 'object') {
        return Object.entries(obj)
          .filter(([_, value]) => value !== null)
          .reduce((acc, [key, value]) => {
            acc[key] = removeNulls(value);
            return acc;
          }, {});
      }
      return obj;
    };
    
    return removeNulls(data);
  }

  // Pagination optimization
  createOptimizedPagination(query, page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    const maxLimit = 100;
    const safeLimit = Math.min(limit, maxLimit);
    
    return {
      query: query + ` LIMIT ${safeLimit} OFFSET ${offset}`,
      pagination: {
        page: parseInt(page),
        limit: safeLimit,
        offset
      }
    };
  }

  // Response time monitoring
  responseTimeMiddleware() {
    return (req, res, next) => {
      const startTime = Date.now();
      
      res.on('finish', () => {
        const responseTime = Date.now() - startTime;
        res.setHeader('X-Response-Time', `${responseTime}ms`);
        
        if (responseTime > 1000) {
          console.warn(`🐌 Slow API response: ${req.method} ${req.url} took ${responseTime}ms`);
        }
      });
      
      next();
    };
  }
}

module.exports = new APIOptimizer();
