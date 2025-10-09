# Production Deployment Guide
## FairFlow/PonyXpress Unified Platform

## Prerequisites
- Docker and Docker Compose installed
- SSL certificates configured
- Environment variables set
- Database credentials configured

## Deployment Steps

### 1. Environment Setup
```bash
# Copy and configure environment variables
cp .env.production.example .env.production
# Edit .env.production with your actual values
```

### 2. SSL Configuration
```bash
# Place your SSL certificates in deployment/ssl/
# - ponyxpress.crt (certificate)
# - ponyxpress.key (private key)
```

### 3. Database Setup
```bash
# Start database first
docker-compose -f docker-compose.prod.yml up -d database
# Wait for database to be ready
docker-compose -f docker-compose.prod.yml logs database
```

### 4. Application Deployment
```bash
# Build and start all services
docker-compose -f docker-compose.prod.yml up -d
# Check service status
docker-compose -f docker-compose.prod.yml ps
```

### 5. Verification
```bash
# Check application health
curl https://your-domain.com/health
# Check USPS server
curl https://your-domain.com/api/usps/health
# Check FairFlow server
curl https://your-domain.com/api/fairflow/health
```

### 6. Monitoring Setup
- Access Grafana: http://your-domain.com:3001
- Access Prometheus: http://your-domain.com:9090
- Configure alerts and dashboards

## Rollback Procedure
```bash
# Stop current deployment
docker-compose -f docker-compose.prod.yml down
# Deploy previous version
git checkout previous-stable-tag
docker-compose -f docker-compose.prod.yml up -d
```

## Maintenance
- Regular database backups
- Log rotation
- Security updates
- Performance monitoring

## Support Contacts
- Technical Lead: [Your Contact]
- DevOps: [DevOps Contact]
- Emergency: [Emergency Contact]
