# 📡 PonyXpress API Documentation

## Overview
Complete API reference for the PonyXpress Unified Logistics Platform.

## Base URLs
- **Main Server**: `http://localhost:3000`
- **USPS Server**: `http://localhost:3002`
- **FairFlow Server**: `http://localhost:3003`

## Authentication

### USPS Authentication
```http
POST /api/usps/auth/login
Content-Type: application/json

{
  "employeeId": "DRV001",
  "password": "TestDriver123!"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "DRV001",
    "name": "Test Driver",
    "role": "driver",
    "permissions": ["packages", "routes", "deliveries"]
  }
}
```

### FairFlow Authentication
```http
POST /api/fairflow/auth/login
Content-Type: application/json

{
  "email": "driver@fairflow.com",
  "password": "TestDriver123!"
}
```

## Core Endpoints

### Health Check
```http
GET /api/health
```

### Package Management
```http
GET /api/packages
Authorization: Bearer {token}

POST /api/packages
Authorization: Bearer {token}
Content-Type: application/json

{
  "trackingNumber": "PX123456789",
  "sender": "John Doe",
  "recipient": "Jane Smith",
  "weight": 2.5,
  "dimensions": "10x8x6"
}
```

### Route Management
```http
GET /api/routes
Authorization: Bearer {token}

POST /api/routes
Authorization: Bearer {token}
```

### Analytics
```http
GET /api/analytics/dashboard
Authorization: Bearer {token}

GET /api/analytics/performance
Authorization: Bearer {token}
```

## Advanced APIs

### Perfection Engine
```http
GET /api/perfection/status
GET /api/perfection/optimize
POST /api/perfection/configure
```

### Excellence System
```http
GET /api/excellence/metrics
GET /api/excellence/achievements
```

### Consciousness API
```http
GET /api/consciousness/status
GET /api/consciousness/insights
```

## Error Handling

All API endpoints return standardized error responses:

```json
{
  "success": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid username or password",
    "details": {}
  }
}
```

## Rate Limiting

- **General API**: 100 requests per 15 minutes
- **Authentication**: 5 attempts per 15 minutes
- **High-frequency endpoints**: 60 requests per minute

## Status Codes

- **200**: Success
- **201**: Created
- **400**: Bad Request
- **401**: Unauthorized
- **403**: Forbidden
- **404**: Not Found
- **429**: Rate Limited
- **500**: Internal Server Error
