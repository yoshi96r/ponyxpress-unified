/**
 * 🧪 API Testing Suite
 * ===================
 */

const request = require('supertest');
const app = require('../fixed-backend-server');

describe('API Endpoints', () => {
  describe('Authentication', () => {
    test('POST /api/usps/auth/login - should authenticate valid user', async () => {
      const response = await request(app)
        .post('/api/usps/auth/login')
        .send({
          employeeId: 'ADMIN001',
          password: 'TestAdmin123!'
        });
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
    });
    
    test('POST /api/usps/auth/login - should reject invalid credentials', async () => {
      const response = await request(app)
        .post('/api/usps/auth/login')
        .send({
          employeeId: 'INVALID',
          password: 'wrong'
        });
      
      expect(response.status).toBe(401);
    });
  });
  
  describe('Packages API', () => {
    test('GET /api/packages - should return packages list', async () => {
      const response = await request(app)
        .get('/api/packages');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('packages');
      expect(Array.isArray(response.body.packages)).toBe(true);
    });
  });
  
  describe('Drivers API', () => {
    test('GET /api/drivers - should return drivers list', async () => {
      const response = await request(app)
        .get('/api/drivers');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('drivers');
      expect(Array.isArray(response.body.drivers)).toBe(true);
    });
  });
  
  describe('Analytics API', () => {
    test('GET /api/analytics - should return analytics data', async () => {
      const response = await request(app)
        .get('/api/analytics');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('analytics');
      expect(response.body.analytics).toHaveProperty('performance');
    });
  });
  
  describe('Advanced APIs', () => {
    test('GET /api/perfection/optimization - should return perfection data', async () => {
      const response = await request(app)
        .get('/api/perfection/optimization');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('perfectionLevel');
    });
    
    test('GET /api/consciousness/sentient - should return consciousness data', async () => {
      const response = await request(app)
        .get('/api/consciousness/sentient');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('consciousnessLevel');
    });
  });
});
