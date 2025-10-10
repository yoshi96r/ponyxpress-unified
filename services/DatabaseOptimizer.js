/**
 * ⚡ Database Query Optimizer
 * ==========================
 */

class DatabaseOptimizer {
  constructor() {
    this.queryCache = new Map();
    this.slowQueryThreshold = 1000; // 1 second
  }

  // Optimize SELECT queries
  optimizeSelectQuery(query, params) {
    // Add LIMIT if not present
    if (!query.toLowerCase().includes('limit') && !query.toLowerCase().includes('count(')) {
      query += ' LIMIT 1000';
    }
    
    // Add indexes hint for common patterns
    if (query.includes('WHERE') && query.includes('ORDER BY')) {
      // Suggest composite index
      console.log('💡 Consider adding composite index for this query');
    }
    
    return { query, params };
  }

  // Batch operations
  createBatchInsert(tableName, records, batchSize = 100) {
    const batches = [];
    
    for (let i = 0; i < records.length; i += batchSize) {
      const batch = records.slice(i, i + batchSize);
      batches.push(batch);
    }
    
    return batches.map(batch => ({
      query: `INSERT INTO ${tableName} (${Object.keys(batch[0]).join(', ')}) VALUES ${
        batch.map(() => `(${Object.keys(batch[0]).map(() => '?').join(', ')})`).join(', ')
      }`,
      params: batch.flatMap(record => Object.values(record))
    }));
  }

  // Query performance monitoring
  async executeWithMonitoring(queryFunction, queryName) {
    const startTime = Date.now();
    
    try {
      const result = await queryFunction();
      const executionTime = Date.now() - startTime;
      
      if (executionTime > this.slowQueryThreshold) {
        console.warn(`🐌 Slow query detected: ${queryName} took ${executionTime}ms`);
      }
      
      return result;
    } catch (error) {
      console.error(`❌ Query failed: ${queryName}`, error);
      throw error;
    }
  }

  // Connection pool optimization
  getOptimizedPoolConfig() {
    return {
      min: 2,
      max: process.env.NODE_ENV === 'production' ? 20 : 10,
      acquireTimeoutMillis: 30000,
      idleTimeoutMillis: 30000,
      createTimeoutMillis: 30000,
      destroyTimeoutMillis: 5000,
      reapIntervalMillis: 1000,
      createRetryIntervalMillis: 200
    };
  }

  // Index suggestions
  suggestIndexes(tableName, commonQueries) {
    const suggestions = [];
    
    commonQueries.forEach(query => {
      if (query.includes('WHERE')) {
        const whereClause = query.split('WHERE')[1].split('ORDER BY')[0];
        suggestions.push(`CREATE INDEX idx_${tableName}_optimized ON ${tableName} (${whereClause})`);
      }
    });
    
    return suggestions;
  }
}

module.exports = new DatabaseOptimizer();
