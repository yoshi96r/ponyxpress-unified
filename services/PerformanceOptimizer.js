/**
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
          console.log(`🐌 Slow request: ${req.method} ${req.url} - ${duration.toFixed(2)}ms`);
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
        console.log(`⚠️ High memory usage: ${(memUsage.heapUsed / 1024 / 1024).toFixed(2)}MB`);
      }
      
      if (this.metrics.cpuUsage > 80) {
        console.log(`⚠️ High CPU usage: ${this.metrics.cpuUsage.toFixed(2)}%`);
      }
    }, 30000); // Check every 30 seconds
  }

  // Cluster mode for production
  setupClusterMode() {
    const numCPUs = os.cpus().length;
    
    if (cluster.isMaster) {
      console.log(`🚀 Master process ${process.pid} is running`);
      console.log(`🔧 Starting ${numCPUs} worker processes...`);
      
      // Fork workers
      for (let i = 0; i < numCPUs; i++) {
        cluster.fork();
      }
      
      cluster.on('exit', (worker, code, signal) => {
        console.log(`💀 Worker ${worker.process.pid} died. Restarting...`);
        cluster.fork();
      });
      
      return false; // Don't start server in master process
    } else {
      console.log(`👷 Worker ${process.pid} started`);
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
          uptime: `${Math.floor(uptime / 1000)}s`,
          requests: this.metrics.requests,
          responses: this.metrics.responses,
          errors: this.metrics.errors,
          error_rate: `${((this.metrics.errors / this.metrics.responses) * 100).toFixed(2)}%`,
          average_response_time: `${this.metrics.averageResponseTime.toFixed(2)}ms`,
          memory_usage: {
            heap_used: `${(memUsage.heapUsed / 1024 / 1024).toFixed(2)}MB`,
            heap_total: `${(memUsage.heapTotal / 1024 / 1024).toFixed(2)}MB`,
            external: `${(memUsage.external / 1024 / 1024).toFixed(2)}MB`,
            rss: `${(memUsage.rss / 1024 / 1024).toFixed(2)}MB`
          },
          cpu_usage: `${this.metrics.cpuUsage.toFixed(2)}%`,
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
      .replace(/SELECT \*/g, 'SELECT') // Avoid SELECT *
      .trim();
    
    // Log slow queries
    const startTime = Date.now();
    
    return {
      query: optimizedQuery,
      params,
      onComplete: () => {
        const duration = Date.now() - startTime;
        if (duration > 100) {
          console.log(`🐌 Slow query (${duration}ms): ${optimizedQuery.substring(0, 100)}...`);
        }
      }
    };
  }
}

module.exports = new PerformanceOptimizer();
