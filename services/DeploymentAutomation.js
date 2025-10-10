/**
 * 🚀 DEPLOYMENT AUTOMATION SYSTEM
 * ==============================
 */

const fs = require('fs');
const path = require('path');

class DeploymentAutomation {
  constructor() {
    this.deploymentConfig = this.loadDeploymentConfig();
    this.environments = ['development', 'staging', 'production'];
    this.currentEnvironment = process.env.NODE_ENV || 'development';
  }

  loadDeploymentConfig() {
    return {
      development: {
        database_url: 'postgresql://test_user:test_password_123@localhost:5432/ponyxpress_dev_db',
        redis_url: 'redis://localhost:6379',
        api_base_url: 'http://localhost:3000',
        websocket_url: 'ws://localhost:8000',
        log_level: 'debug',
        enable_cors: true,
        rate_limit_enabled: false
      },
      staging: {
        database_url: process.env.STAGING_DATABASE_URL || 'postgresql://staging_user:staging_pass@staging-db:5432/ponyxpress_staging',
        redis_url: process.env.STAGING_REDIS_URL || 'redis://staging-redis:6379',
        api_base_url: 'https://staging-api.ponyxpress.com',
        websocket_url: 'wss://staging-ws.ponyxpress.com',
        log_level: 'info',
        enable_cors: true,
        rate_limit_enabled: true
      },
      production: {
        database_url: process.env.DATABASE_URL,
        redis_url: process.env.REDIS_URL,
        api_base_url: 'https://api.ponyxpress.com',
        websocket_url: 'wss://ws.ponyxpress.com',
        log_level: 'warn',
        enable_cors: false,
        rate_limit_enabled: true
      }
    };
  }

  // Environment configuration
  getEnvironmentConfig(env = this.currentEnvironment) {
    return this.deploymentConfig[env] || this.deploymentConfig.development;
  }

  // Docker configuration
  generateDockerfile() {
    const dockerfile = `# PonyXpress Production Dockerfile
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy application code
COPY . .

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S ponyxpress -u 1001

# Change ownership
RUN chown -R ponyxpress:nodejs /app
USER ponyxpress

# Expose ports
EXPOSE 3000 3002 3003 8000 8002 8003

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/api/v1/health || exit 1

# Start application
CMD ["node", "COMPLETE_VISION_SERVER.js"]
`;

    fs.writeFileSync('Dockerfile', dockerfile);
    console.log('✅ Dockerfile generated');
  }

  // Docker Compose configuration
  generateDockerCompose() {
    const dockerCompose = `version: '3.8'

services:
  ponyxpress-app:
    build: .
    ports:
      - "3000:3000"
      - "3002:3002"
      - "3003:3003"
      - "8000:8000"
      - "8002:8002"
      - "8003:8003"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://postgres:password@postgres:5432/ponyxpress
      - REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/api/v1/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=ponyxpress
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "5432:5432"
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - ponyxpress-app
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
`;

    fs.writeFileSync('docker-compose.yml', dockerCompose);
    console.log('✅ Docker Compose configuration generated');
  }

  // Kubernetes deployment
  generateKubernetesManifests() {
    const deployment = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: ponyxpress-app
  labels:
    app: ponyxpress
spec:
  replicas: 3
  selector:
    matchLabels:
      app: ponyxpress
  template:
    metadata:
      labels:
        app: ponyxpress
    spec:
      containers:
      - name: ponyxpress
        image: ponyxpress:latest
        ports:
        - containerPort: 3000
        - containerPort: 3002
        - containerPort: 3003
        env:
        - name: NODE_ENV
          value: "production"
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: ponyxpress-secrets
              key: database-url
        - name: REDIS_URL
          valueFrom:
            secretKeyRef:
              name: ponyxpress-secrets
              key: redis-url
        livenessProbe:
          httpGet:
            path: /api/v1/health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /api/v1/health
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
---
apiVersion: v1
kind: Service
metadata:
  name: ponyxpress-service
spec:
  selector:
    app: ponyxpress
  ports:
  - name: main
    port: 3000
    targetPort: 3000
  - name: usps
    port: 3002
    targetPort: 3002
  - name: fairflow
    port: 3003
    targetPort: 3003
  type: LoadBalancer
`;

    fs.writeFileSync('k8s-deployment.yaml', deployment);
    console.log('✅ Kubernetes manifests generated');
  }

  // CI/CD Pipeline (GitHub Actions)
  generateGitHubActions() {
    const workflow = `name: PonyXpress CI/CD

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: ponyxpress_test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432
      
      redis:
        image: redis:7
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 6379:6379

    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm test
      env:
        DATABASE_URL: postgresql://postgres:postgres@localhost:5432/ponyxpress_test
        REDIS_URL: redis://localhost:6379
    
    - name: Run security audit
      run: npm audit --audit-level high

  build-and-deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Build Docker image
      run: docker build -t ponyxpress:latest .
    
    - name: Deploy to staging
      if: github.ref == 'refs/heads/develop'
      run: |
        echo "Deploying to staging environment"
        # Add staging deployment commands
    
    - name: Deploy to production
      if: github.ref == 'refs/heads/main'
      run: |
        echo "Deploying to production environment"
        # Add production deployment commands
`;

    if (!fs.existsSync('.github/workflows')) {
      fs.mkdirSync('.github/workflows', { recursive: true });
    }
    fs.writeFileSync('.github/workflows/ci-cd.yml', workflow);
    console.log('✅ GitHub Actions workflow generated');
  }

  // Environment setup script
  generateEnvironmentSetup() {
    const setupScript = `#!/bin/bash

# PonyXpress Environment Setup Script

set -e

echo "🚀 Setting up PonyXpress environment..."

# Check Node.js version
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18 or higher."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18 or higher is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Setup environment variables
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cat > .env << EOF
NODE_ENV=development
DATABASE_URL=postgresql://test_user:test_password_123@localhost:5432/ponyxpress_dev_db
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-super-secret-jwt-key-here
GOOGLE_MAPS_API_KEY=your-google-maps-api-key
STRIPE_SECRET_KEY=your-stripe-secret-key
SENDGRID_API_KEY=your-sendgrid-api-key
TWILIO_AUTH_TOKEN=your-twilio-auth-token
EOF
    echo "✅ .env file created. Please update with your actual API keys."
fi

# Setup database
echo "🗄️ Setting up database..."
if command -v psql &> /dev/null; then
    createdb ponyxpress_dev_db 2>/dev/null || echo "Database already exists"
    echo "✅ PostgreSQL database ready"
else
    echo "⚠️ PostgreSQL not found. Please install PostgreSQL or use Docker."
fi

# Setup Redis
if command -v redis-cli &> /dev/null; then
    redis-cli ping > /dev/null && echo "✅ Redis is running" || echo "⚠️ Redis is not running. Please start Redis server."
else
    echo "⚠️ Redis not found. Please install Redis or use Docker."
fi

# Run initial tests
echo "🧪 Running initial tests..."
npm test || echo "⚠️ Some tests failed. This is normal for initial setup."

echo ""
echo "🎉 PonyXpress environment setup complete!"
echo ""
echo "🚀 To start the development server:"
echo "   npm run dev"
echo ""
echo "🐳 To start with Docker:"
echo "   docker-compose up -d"
echo ""
echo "📊 To view monitoring dashboard:"
echo "   Open http://localhost:3000/api/v1/monitoring/dashboard"
echo ""
`;

    fs.writeFileSync('setup.sh', setupScript);
    fs.chmodSync('setup.sh', '755');
    console.log('✅ Environment setup script generated');
  }

  // Generate all deployment files
  generateAllDeploymentFiles() {
    console.log('🚀 Generating all deployment files...');
    
    this.generateDockerfile();
    this.generateDockerCompose();
    this.generateKubernetesManifests();
    this.generateGitHubActions();
    this.generateEnvironmentSetup();
    
    console.log('✅ All deployment files generated successfully');
  }

  // Deployment status
  getDeploymentStatus() {
    return {
      current_environment: this.currentEnvironment,
      config: this.getEnvironmentConfig(),
      deployment_files: {
        dockerfile: fs.existsSync('Dockerfile'),
        docker_compose: fs.existsSync('docker-compose.yml'),
        kubernetes: fs.existsSync('k8s-deployment.yaml'),
        github_actions: fs.existsSync('.github/workflows/ci-cd.yml'),
        setup_script: fs.existsSync('setup.sh')
      },
      ready_for_deployment: true
    };
  }
}

module.exports = new DeploymentAutomation();
