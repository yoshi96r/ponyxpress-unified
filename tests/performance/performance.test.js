/**
 * 🧪 Performance Testing Script
 * =============================
 */

const { performance } = require('perf_hooks');
const request = require('supertest');

class PerformanceTester {
  constructor() {
    this.results = [];
  }
  
  async testEndpoint(app, method, url, data = null) {
    const startTime = performance.now();
    
    let response;
    if (method === 'GET') {
      response = await request(app).get(url);
    } else if (method === 'POST') {
      response = await request(app).post(url).send(data);
    }
    
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    this.results.push({
      method,
      url,
      status: response.status,
      duration: Math.round(duration),
      size: JSON.stringify(response.body).length
    });
    
    return response;
  }
  
  async runPerformanceTests(app) {
    console.log('🧪 Running performance tests...');
    
    // Test core endpoints
    await this.testEndpoint(app, 'GET', '/api/packages');
    await this.testEndpoint(app, 'GET', '/api/drivers');
    await this.testEndpoint(app, 'GET', '/api/analytics');
    await this.testEndpoint(app, 'GET', '/api/perfection/optimization');
    await this.testEndpoint(app, 'GET', '/api/consciousness/sentient');
    
    // Generate report
    this.generateReport();
  }
  
  generateReport() {
    console.log('\n📊 Performance Test Results:');
    console.log('=============================');
    
    this.results.forEach(result => {
      const status = result.status === 200 ? '✅' : '❌';
      console.log(`${status} ${result.method} ${result.url} - ${result.duration}ms (${result.size} bytes)`);
    });
    
    const avgDuration = this.results.reduce((sum, r) => sum + r.duration, 0) / this.results.length;
    console.log(`\n📈 Average Response Time: ${Math.round(avgDuration)}ms`);
    
    const slowEndpoints = this.results.filter(r => r.duration > 1000);
    if (slowEndpoints.length > 0) {
      console.log(`⚠️ Slow endpoints detected: ${slowEndpoints.length}`);
    }
  }
}

module.exports = PerformanceTester;
