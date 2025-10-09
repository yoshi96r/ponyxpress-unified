#!/usr/bin/env node

/**
 * Production Environment Setup Script
 * Configures infrastructure, security, and monitoring for deployment
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function success(message) { log(`✅ ${message}`, 'green'); }
function error(message) { log(`❌ ${message}`, 'red'); }
function warning(message) { log(`⚠️  ${message}`, 'yellow'); }
function info(message) { log(`ℹ️  ${message}`, 'blue'); }

// Production configuration templates
const productionConfigs = {
  // Environment variables for production
  envProduction: `# Production Environment Variables
# FairFlow/PonyXpress Unified Platform

# Server Configuration
NODE_ENV=production
PORT=3000

# USPS PonyXpress Server
USPS_SERVER_URL=https://usps-api.ponyxpress.com
USPS_SERVER_PORT=3002
USPS_API_KEY=\${USPS_API_KEY}
USPS_SECRET_KEY=\${USPS_SECRET_KEY}

# FairFlow Server
FAIRFLOW_SERVER_URL=https://api.fairflow.com
FAIRFLOW_SERVER_PORT=3003
FAIRFLOW_API_KEY=\${FAIRFLOW_API_KEY}
FAIRFLOW_SECRET_KEY=\${FAIRFLOW_SECRET_KEY}

# Database Configuration
DATABASE_URL=\${DATABASE_URL}
DATABASE_SSL=true
DATABASE_POOL_SIZE=20

# Security Configuration
JWT_SECRET=\${JWT_SECRET}
ENCRYPTION_KEY=\${ENCRYPTION_KEY}
SESSION_SECRET=\${SESSION_SECRET}

# Monitoring & Analytics
ANALYTICS_API_KEY=\${ANALYTICS_API_KEY}
MONITORING_API_KEY=\${MONITORING_API_KEY}
ERROR_TRACKING_DSN=\${ERROR_TRACKING_DSN}

# External Services
PUSH_NOTIFICATION_KEY=\${PUSH_NOTIFICATION_KEY}
EMAIL_SERVICE_KEY=\${EMAIL_SERVICE_KEY}
SMS_SERVICE_KEY=\${SMS_SERVICE_KEY}

# Feature Flags
ENABLE_FAIRFLOW_FEATURES=true
ENABLE_USPS_FEATURES=true
ENABLE_MULTI_SERVER=true
ENABLE_ANALYTICS=true
`,

  // Nginx configuration for load balancing
  nginxConfig: `# Nginx Configuration for FairFlow/PonyXpress
# Load balancer and reverse proxy

upstream usps_backend {
    server localhost:3002;
    server localhost:3004 backup;
}

upstream fairflow_backend {
    server localhost:3003;
    server localhost:3005 backup;
}

upstream main_app {
    server localhost:3000;
    server localhost:3001 backup;
}

# Rate limiting
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
limit_req_zone $binary_remote_addr zone=login:10m rate=5r/s;

server {
    listen 80;
    server_name ponyxpress.com www.ponyxpress.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name ponyxpress.com www.ponyxpress.com;

    # SSL Configuration
    ssl_certificate /etc/ssl/certs/ponyxpress.crt;
    ssl_certificate_key /etc/ssl/private/ponyxpress.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
    ssl_prefer_server_ciphers off;

    # Security Headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload";
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';";

    # Main application
    location / {
        proxy_pass http://main_app;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Rate limiting
        limit_req zone=api burst=20 nodelay;
    }

    # USPS API endpoints
    location /api/usps/ {
        proxy_pass http://usps_backend/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Rate limiting for API
        limit_req zone=api burst=10 nodelay;
    }

    # FairFlow API endpoints
    location /api/fairflow/ {
        proxy_pass http://fairflow_backend/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Rate limiting for API
        limit_req zone=api burst=10 nodelay;
    }

    # Login endpoints with stricter rate limiting
    location /api/login {
        proxy_pass http://main_app;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Strict rate limiting for login
        limit_req zone=login burst=5 nodelay;
    }

    # Health check endpoints
    location /health {
        access_log off;
        proxy_pass http://main_app;
    }

    # Static assets with caching
    location /static/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri $uri/ =404;
    }
}
`,

  // Docker Compose for production
  dockerCompose: `version: '3.8'

services:
  # Main Application
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
    env_file:
      - .env.production
    depends_on:
      - database
      - redis
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  # USPS Server
  usps-server:
    build: ./rideshare
    ports:
      - "3002:3002"
    environment:
      - NODE_ENV=production
      - SERVER_TYPE=usps
    env_file:
      - .env.production
    depends_on:
      - database
    restart: unless-stopped

  # FairFlow Server
  fairflow-server:
    build: ./rideshare/fairflow-backend
    ports:
      - "3003:3003"
    environment:
      - NODE_ENV=production
      - SERVER_TYPE=fairflow
    env_file:
      - .env.production
    depends_on:
      - database
    restart: unless-stopped

  # Database
  database:
    image: postgres:15
    environment:
      POSTGRES_DB: ponyxpress_prod
      POSTGRES_USER: \${DB_USER}
      POSTGRES_PASSWORD: \${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./database/init:/docker-entrypoint-initdb.d
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U \${DB_USER}"]
      interval: 30s
      timeout: 10s
      retries: 5

  # Redis for caching and sessions
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 30s
      timeout: 10s
      retries: 3

  # Nginx Load Balancer
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./deployment/nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/ssl
    depends_on:
      - app
      - usps-server
      - fairflow-server
    restart: unless-stopped

  # Monitoring
  prometheus:
    image: prom/prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus
    restart: unless-stopped

  grafana:
    image: grafana/grafana
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=\${GRAFANA_PASSWORD}
    volumes:
      - grafana_data:/var/lib/grafana
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
  prometheus_data:
  grafana_data:
`,

  // Monitoring configuration
  monitoringConfig: `# Monitoring Configuration
# Prometheus metrics and Grafana dashboards

global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - "alert_rules.yml"

scrape_configs:
  - job_name: 'main-app'
    static_configs:
      - targets: ['app:3000']
    metrics_path: '/metrics'
    scrape_interval: 10s

  - job_name: 'usps-server'
    static_configs:
      - targets: ['usps-server:3002']
    metrics_path: '/metrics'
    scrape_interval: 10s

  - job_name: 'fairflow-server'
    static_configs:
      - targets: ['fairflow-server:3003']
    metrics_path: '/metrics'
    scrape_interval: 10s

  - job_name: 'postgres'
    static_configs:
      - targets: ['database:5432']

  - job_name: 'redis'
    static_configs:
      - targets: ['redis:6379']

alerting:
  alertmanagers:
    - static_configs:
        - targets:
          - alertmanager:9093
`
};

// Setup functions
async function createProductionEnvironment() {
  log('🏗️  Setting up production environment...', 'cyan');
  
  try {
    // Create deployment directory structure
    const dirs = [
      'deployment',
      'deployment/ssl',
      'deployment/nginx',
      'monitoring',
      'database/init',
      'logs'
    ];
    
    dirs.forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        success(`Created directory: ${dir}`);
      }
    });
    
    // Write configuration files
    fs.writeFileSync('.env.production', productionConfigs.envProduction);
    success('Created .env.production');
    
    fs.writeFileSync('deployment/nginx.conf', productionConfigs.nginxConfig);
    success('Created nginx configuration');
    
    fs.writeFileSync('docker-compose.prod.yml', productionConfigs.dockerCompose);
    success('Created production Docker Compose');
    
    fs.writeFileSync('monitoring/prometheus.yml', productionConfigs.monitoringConfig);
    success('Created monitoring configuration');
    
    info('Production environment setup completed!');
    
  } catch (err) {
    error(`Failed to create production environment: ${err.message}`);
    throw err;
  }
}

async function setupSSLCertificates() {
  log('🔒 Setting up SSL certificates...', 'cyan');
  
  try {
    // Create self-signed certificates for development/testing
    const sslDir = 'deployment/ssl';
    
    if (!fs.existsSync(`${sslDir}/ponyxpress.crt`)) {
      info('Generating self-signed SSL certificates for testing...');
      
      const opensslCmd = `openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
        -keyout ${sslDir}/ponyxpress.key \
        -out ${sslDir}/ponyxpress.crt \
        -subj "/C=US/ST=CA/L=San Francisco/O=PonyXpress/CN=ponyxpress.com"`;
      
      execSync(opensslCmd, { stdio: 'inherit' });
      success('SSL certificates generated');
    } else {
      info('SSL certificates already exist');
    }
    
    warning('⚠️  For production, replace with certificates from a trusted CA');
    
  } catch (err) {
    warning(`SSL setup failed: ${err.message}`);
    info('You can manually configure SSL certificates later');
  }
}

async function setupDatabase() {
  log('🗄️  Setting up production database...', 'cyan');
  
  try {
    // Create database initialization script
    const dbInitScript = `-- Production Database Initialization
-- FairFlow/PonyXpress Unified Platform

-- Create databases
CREATE DATABASE IF NOT EXISTS ponyxpress_prod;
CREATE DATABASE IF NOT EXISTS fairflow_prod;

-- Create users
CREATE USER IF NOT EXISTS 'app_user'@'%' IDENTIFIED BY '\${DB_PASSWORD}';
CREATE USER IF NOT EXISTS 'readonly_user'@'%' IDENTIFIED BY '\${READONLY_PASSWORD}';

-- Grant permissions
GRANT ALL PRIVILEGES ON ponyxpress_prod.* TO 'app_user'@'%';
GRANT ALL PRIVILEGES ON fairflow_prod.* TO 'app_user'@'%';
GRANT SELECT ON ponyxpress_prod.* TO 'readonly_user'@'%';
GRANT SELECT ON fairflow_prod.* TO 'readonly_user'@'%';

-- Create tables for session management
CREATE TABLE IF NOT EXISTS sessions (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255),
  server_id VARCHAR(50),
  data TEXT,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create audit log table
CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(255),
  action VARCHAR(100),
  resource VARCHAR(100),
  details JSON,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create performance metrics table
CREATE TABLE IF NOT EXISTS performance_metrics (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  metric_name VARCHAR(100),
  metric_value DECIMAL(10,2),
  server_id VARCHAR(50),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_metric_timestamp (metric_name, timestamp)
);

FLUSH PRIVILEGES;
`;
    
    fs.writeFileSync('database/init/01-init.sql', dbInitScript);
    success('Database initialization script created');
    
  } catch (err) {
    error(`Database setup failed: ${err.message}`);
    throw err;
  }
}

async function setupMonitoring() {
  log('📊 Setting up monitoring and analytics...', 'cyan');
  
  try {
    // Create alert rules
    const alertRules = `groups:
  - name: application_alerts
    rules:
      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.1
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "High error rate detected"
          description: "Error rate is above 10% for 5 minutes"

      - alert: HighResponseTime
        expr: histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m])) > 1
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High response time detected"
          description: "95th percentile response time is above 1 second"

      - alert: DatabaseConnectionFailure
        expr: up{job="postgres"} == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "Database connection failure"
          description: "Cannot connect to PostgreSQL database"

      - alert: ServerDown
        expr: up{job=~"main-app|usps-server|fairflow-server"} == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "Server is down"
          description: "{{ $labels.job }} server is not responding"
`;
    
    fs.writeFileSync('monitoring/alert_rules.yml', alertRules);
    success('Monitoring alert rules created');
    
    // Create Grafana dashboard configuration
    const grafanaDashboard = {
      dashboard: {
        title: "FairFlow/PonyXpress Platform Monitoring",
        panels: [
          {
            title: "Request Rate",
            type: "graph",
            targets: [{ expr: "rate(http_requests_total[5m])" }]
          },
          {
            title: "Response Time",
            type: "graph",
            targets: [{ expr: "histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))" }]
          },
          {
            title: "Error Rate",
            type: "graph",
            targets: [{ expr: "rate(http_requests_total{status=~\"5..\"}[5m])" }]
          }
        ]
      }
    };
    
    fs.writeFileSync('monitoring/dashboard.json', JSON.stringify(grafanaDashboard, null, 2));
    success('Grafana dashboard configuration created');
    
  } catch (err) {
    error(`Monitoring setup failed: ${err.message}`);
    throw err;
  }
}

async function generateDeploymentGuide() {
  log('📖 Generating deployment guide...', 'cyan');
  
  const deploymentGuide = `# Production Deployment Guide
## FairFlow/PonyXpress Unified Platform

## Prerequisites
- Docker and Docker Compose installed
- SSL certificates configured
- Environment variables set
- Database credentials configured

## Deployment Steps

### 1. Environment Setup
\`\`\`bash
# Copy and configure environment variables
cp .env.production.example .env.production
# Edit .env.production with your actual values
\`\`\`

### 2. SSL Configuration
\`\`\`bash
# Place your SSL certificates in deployment/ssl/
# - ponyxpress.crt (certificate)
# - ponyxpress.key (private key)
\`\`\`

### 3. Database Setup
\`\`\`bash
# Start database first
docker-compose -f docker-compose.prod.yml up -d database
# Wait for database to be ready
docker-compose -f docker-compose.prod.yml logs database
\`\`\`

### 4. Application Deployment
\`\`\`bash
# Build and start all services
docker-compose -f docker-compose.prod.yml up -d
# Check service status
docker-compose -f docker-compose.prod.yml ps
\`\`\`

### 5. Verification
\`\`\`bash
# Check application health
curl https://your-domain.com/health
# Check USPS server
curl https://your-domain.com/api/usps/health
# Check FairFlow server
curl https://your-domain.com/api/fairflow/health
\`\`\`

### 6. Monitoring Setup
- Access Grafana: http://your-domain.com:3001
- Access Prometheus: http://your-domain.com:9090
- Configure alerts and dashboards

## Rollback Procedure
\`\`\`bash
# Stop current deployment
docker-compose -f docker-compose.prod.yml down
# Deploy previous version
git checkout previous-stable-tag
docker-compose -f docker-compose.prod.yml up -d
\`\`\`

## Maintenance
- Regular database backups
- Log rotation
- Security updates
- Performance monitoring

## Support Contacts
- Technical Lead: [Your Contact]
- DevOps: [DevOps Contact]
- Emergency: [Emergency Contact]
`;
  
  fs.writeFileSync('deployment/DEPLOYMENT_GUIDE.md', deploymentGuide);
  success('Deployment guide created');
}

// Main setup function
async function setupProductionEnvironment() {
  log('🚀 Starting Production Environment Setup...', 'cyan');
  log('=' .repeat(60), 'cyan');
  
  try {
    await createProductionEnvironment();
    await setupSSLCertificates();
    await setupDatabase();
    await setupMonitoring();
    await generateDeploymentGuide();
    
    log('\n' + '='.repeat(60), 'cyan');
    log('✅ PRODUCTION SETUP COMPLETED!', 'green');
    log('=' .repeat(60), 'cyan');
    
    log('\n📋 Next Steps:', 'blue');
    log('1. Configure environment variables in .env.production', 'yellow');
    log('2. Set up SSL certificates for your domain', 'yellow');
    log('3. Configure database credentials', 'yellow');
    log('4. Run deployment tests', 'yellow');
    log('5. Deploy to production using Docker Compose', 'yellow');
    
    log('\n📖 See deployment/DEPLOYMENT_GUIDE.md for detailed instructions', 'blue');
    
  } catch (err) {
    error(`Production setup failed: ${err.message}`);
    process.exit(1);
  }
}

// Run setup if called directly
if (require.main === module) {
  setupProductionEnvironment();
}

module.exports = { setupProductionEnvironment };
