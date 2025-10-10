/**
 * ⚡ Memory Management Service
 * ===========================
 */

class MemoryManager {
  constructor() {
    this.memoryCache = new Map();
    this.maxCacheSize = 1000;
    this.gcInterval = 5 * 60 * 1000; // 5 minutes
    
    // Start garbage collection
    this.startGarbageCollection();
  }

  // In-memory cache with LRU eviction
  set(key, value, ttl = 300000) { // 5 minutes default
    if (this.memoryCache.size >= this.maxCacheSize) {
      // Remove oldest entry
      const firstKey = this.memoryCache.keys().next().value;
      this.memoryCache.delete(firstKey);
    }
    
    this.memoryCache.set(key, {
      value,
      timestamp: Date.now(),
      ttl
    });
  }

  get(key) {
    const item = this.memoryCache.get(key);
    
    if (!item) return null;
    
    // Check if expired
    if (Date.now() - item.timestamp > item.ttl) {
      this.memoryCache.delete(key);
      return null;
    }
    
    // Move to end (LRU)
    this.memoryCache.delete(key);
    this.memoryCache.set(key, item);
    
    return item.value;
  }

  // Garbage collection
  startGarbageCollection() {
    setInterval(() => {
      this.cleanExpiredEntries();
      this.logMemoryUsage();
    }, this.gcInterval);
  }

  cleanExpiredEntries() {
    const now = Date.now();
    let cleaned = 0;
    
    for (const [key, item] of this.memoryCache.entries()) {
      if (now - item.timestamp > item.ttl) {
        this.memoryCache.delete(key);
        cleaned++;
      }
    }
    
    if (cleaned > 0) {
      console.log(`🧹 Cleaned ${cleaned} expired cache entries`);
    }
  }

  logMemoryUsage() {
    const usage = process.memoryUsage();
    const formatBytes = (bytes) => (bytes / 1024 / 1024).toFixed(2) + ' MB';
    
    console.log(`📊 Memory Usage: RSS: ${formatBytes(usage.rss)}, Heap: ${formatBytes(usage.heapUsed)}/${formatBytes(usage.heapTotal)}`);
    
    // Alert if memory usage is high
    if (usage.heapUsed / usage.heapTotal > 0.9) {
      console.warn('⚠️ High memory usage detected!');
    }
  }

  // Force garbage collection (if available)
  forceGC() {
    if (global.gc) {
      global.gc();
      console.log('🧹 Forced garbage collection');
    }
  }

  // Get cache statistics
  getCacheStats() {
    return {
      size: this.memoryCache.size,
      maxSize: this.maxCacheSize,
      usage: `${((this.memoryCache.size / this.maxCacheSize) * 100).toFixed(1)}%`
    };
  }
}

module.exports = new MemoryManager();
