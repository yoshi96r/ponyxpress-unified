// Mock for server.js to avoid async/await syntax errors
const express = require('express');
const { createServer } = require('http');

// Create mock function that works both inside and outside Jest
const createMockFn = (impl) => {
  if (typeof jest !== 'undefined' && jest.fn) {
    return jest.fn(impl);
  }
  return impl;
};

// Create a mock Express app with all necessary middleware and routes
const mockApp = express();

// Add address method for supertest compatibility
mockApp.address = createMockFn(() => ({
  address: '127.0.0.1',
  family: 'IPv4',
  port: 3001
}));

// Add basic middleware mocks
mockApp.use(express.json());
mockApp.use(express.urlencoded({ extended: true }));

// Mock server object
const mockServer = createServer(mockApp);
mockServer.listen = createMockFn((port, callback) => {
  if (callback) callback();
  return {
    close: createMockFn((callback) => {
      if (callback) callback();
    })
  };
});
mockServer.close = createMockFn((callback) => {
  if (callback) callback();
});

// Mock Socket.IO
const mockIo = {
  on: createMockFn(() => {}),
  emit: createMockFn(() => {}),
  to: createMockFn(() => mockIo),
  in: createMockFn(() => mockIo),
  use: createMockFn(() => {}),
  engine: {
    generateId: createMockFn(() => 'mock-socket-id')
  }
};

// Mock all the routes that might be imported by tests
const mockRoutes = [
  '/api/auth', '/api/packages', '/api/deliveries', '/api/customers',
  '/api/drivers', '/api/routes', '/api/invoices', '/api/payments',
  '/api/tracking', '/api/analytics', '/api/uploads', '/api/live-tracking',
  '/api/eta', '/api/notifications', '/api/chat', '/api/geofencing',
  '/api/dashboard', '/api/search', '/api/batch', '/api/webhooks',
  '/api/ai', '/api/ai/natural-language', '/api/ai/computer-vision',
  '/api/ai/predictive-analytics', '/api/ai/performance'
];

// Add mock routes to the app
mockRoutes.forEach(route => {
  mockApp.use(route, (req, res, next) => {
    res.status(200).json({ message: 'Mock response', route });
  });
});

// Mock the server module exports
module.exports = {
  app: mockApp,
  server: mockServer,
  io: mockIo,
  startServer: createMockFn(async () => {
    return mockServer;
  }),
  stopServer: createMockFn(async () => {
    return undefined;
  })
};
