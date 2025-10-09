#!/usr/bin/env node

/**
 * CORS Proxy Server
 * Proxies requests to backend servers with proper CORS headers
 * Use this if direct CORS configuration doesn't work
 */

const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const PORT = 3001;

// Enable CORS for all origins
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin']
}));

// Logging middleware
app.use((req, res, next) => {
  console.log(`🔄 PROXY: ${req.method} ${req.path} -> ${req.get('X-Target-Server') || 'unknown'}`);
  next();
});

// Health check for proxy
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    server: 'cors-proxy',
    timestamp: new Date().toISOString(),
    message: 'CORS Proxy Server is running'
  });
});

// Simple proxy function
const proxyRequest = async (req, res, targetUrl) => {
  try {
    console.log(`🔄 Proxying: ${req.method} ${req.path} -> ${targetUrl}`);

    const response = await fetch(targetUrl, {
      method: req.method,
      headers: {
        'Content-Type': 'application/json',
        ...(req.body && { body: JSON.stringify(req.body) })
      },
      ...(req.method !== 'GET' && req.body && { body: JSON.stringify(req.body) })
    });

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    console.error(`❌ Proxy Error: ${error.message}`);
    res.status(500).json({ error: 'Backend server unavailable', message: error.message });
  }
};

// Proxy routes for USPS
app.all('/api/usps/*', (req, res) => {
  const targetUrl = `http://localhost:3002${req.path}`;
  proxyRequest(req, res, targetUrl);
});

// Proxy routes for FairFlow
app.all('/api/fairflow/*', (req, res) => {
  const targetUrl = `http://localhost:3003${req.path}`;
  proxyRequest(req, res, targetUrl);
});

// Proxy routes for Main server
app.all('/api/*', (req, res) => {
  const targetUrl = `http://localhost:3000${req.path}`;
  proxyRequest(req, res, targetUrl);
});

// Start proxy server
app.listen(PORT, () => {
  console.log('\n🔄 CORS Proxy Server Started!');
  console.log('================================');
  console.log(`Proxy Server:    http://localhost:${PORT}`);
  console.log(`USPS Proxy:      http://localhost:${PORT}/api/usps`);
  console.log(`FairFlow Proxy:  http://localhost:${PORT}/api/fairflow`);
  console.log(`Main Proxy:      http://localhost:${PORT}/api`);
  console.log('\n📋 Usage:');
  console.log('Replace backend URLs in your React Native app with:');
  console.log(`- USPS: http://localhost:${PORT}/api`);
  console.log(`- FairFlow: http://localhost:${PORT}/api`);
  console.log('\n🔧 This proxy handles CORS issues automatically!');
  console.log('\nPress Ctrl+C to stop the proxy server');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down CORS Proxy Server...');
  process.exit(0);
});

module.exports = app;
