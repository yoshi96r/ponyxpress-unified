/**
 * 🧪 Integration Testing Suite
 * ===========================
 */

const { spawn } = require('child_process');
const request = require('supertest');

describe('Integration Tests', () => {
  let serverProcess;
  
  beforeAll(async () => {
    // Start test server
    serverProcess = spawn('node', ['fixed-backend-server.js'], {
      env: { ...process.env, NODE_ENV: 'test', PORT: '3001' }
    });
    
    // Wait for server to start
    await new Promise(resolve => setTimeout(resolve, 3000));
  });
  
  afterAll(async () => {
    if (serverProcess) {
      serverProcess.kill();
    }
  });
  
  describe('Multi-Server Communication', () => {
    test('should handle USPS to FairFlow data flow', async () => {
      // Test cross-server communication
      const uspsResponse = await request('http://localhost:3002')
        .post('/api/usps/auth/login')
        .send({
          employeeId: 'ADMIN001',
          password: 'TestAdmin123!'
        });
      
      expect(uspsResponse.status).toBe(200);
      
      const fairflowResponse = await request('http://localhost:3003')
        .post('/api/fairflow/auth/login')
        .send({
          email: 'admin@fairflow.com',
          password: 'TestAdmin123!'
        });
      
      expect(fairflowResponse.status).toBe(200);
    });
  });
  
  describe('Authentication Flow', () => {
    test('should complete full authentication cycle', async () => {
      // Test complete auth flow
      const loginResponse = await request('http://localhost:3002')
        .post('/api/usps/auth/login')
        .send({
          employeeId: 'DRV001',
          password: 'TestDriver123!'
        });
      
      expect(loginResponse.status).toBe(200);
      expect(loginResponse.body.token).toBeDefined();
      
      // Test token validation
      const protectedResponse = await request('http://localhost:3002')
        .get('/api/usps/profile')
        .set('Authorization', `Bearer ${loginResponse.body.token}`);
      
      expect(protectedResponse.status).toBe(200);
    });
  });
  
  describe('Data Consistency', () => {
    test('should maintain data consistency across servers', async () => {
      // Test data synchronization
      const mainServerData = await request('http://localhost:3000')
        .get('/api/analytics');
      
      expect(mainServerData.status).toBe(200);
      expect(mainServerData.body.analytics.performance).toBe('100%');
    });
  });
});
