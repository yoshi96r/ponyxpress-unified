# 🚚 Pony-Xpress Logistics Backend

Real-world backend API for the Pony-Xpress Logistics mobile application, replacing all mock data with production-ready functionality.

## 🚀 Features

### ✅ **Authentication & Authorization**
- JWT-based authentication with secure session management
- Role-based access control (16 user roles)
- Permission-based authorization
- Rate limiting and brute force protection

### ✅ **Package Management**
- Real package tracking with database persistence
- Barcode scanning integration
- Status updates and tracking events
- Public tracking API endpoint

### ✅ **Route Optimization**
- Real-time route planning with external APIs
- GPS tracking and location updates
- Vehicle assignment and management
- Delivery optimization algorithms

### ✅ **Real-time Communication**
- WebSocket connections for live updates
- Driver location tracking
- Delivery status notifications
- Customer communication system

### ✅ **Analytics & Reporting**
- Performance metrics collection
- Dashboard data aggregation
- User analytics tracking
- Business intelligence reports

## 🛠 Technology Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with bcrypt
- **Real-time**: Socket.IO
- **Validation**: Zod schemas
- **Logging**: Winston
- **Security**: Helmet, CORS, Rate limiting

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- PostgreSQL 14+
- Redis (optional, for caching)

### Setup Steps

1. **Clone and Install**
```bash
cd backend
npm install
```

2. **Database Setup**
```bash
# Copy environment variables
cp .env.example .env

# Edit .env with your database credentials
nano .env

# Run database migrations
npm run migrate

# Generate Prisma client
npm run generate

# Seed initial data
npm run seed
```

3. **Start Development Server**
```bash
npm run dev
```

The server will start on `http://localhost:3001`

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | ✅ |
| `JWT_SECRET` | Secret key for JWT tokens | ✅ |
| `PORT` | Server port (default: 3001) | ❌ |
| `FRONTEND_URL` | Frontend URL for CORS | ❌ |
| `GOOGLE_MAPS_API_KEY` | Google Maps API key | ❌ |
| `TWILIO_*` | Twilio credentials for SMS | ❌ |
| `SENDGRID_API_KEY` | SendGrid for emails | ❌ |

### Database Schema

The database includes tables for:
- **Users**: Authentication and role management
- **Packages**: Package tracking and details
- **Routes**: Route planning and optimization
- **Deliveries**: Delivery attempts and status
- **Vehicles**: Fleet management
- **Analytics**: Performance metrics

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh token

### Packages
- `GET /api/packages` - List packages (with filtering)
- `GET /api/packages/:id` - Get package details
- `POST /api/packages` - Create new package
- `PUT /api/packages/:id` - Update package
- `GET /api/packages/tracking/:trackingNumber` - Public tracking

### Routes
- `GET /api/routes` - List routes
- `POST /api/routes` - Create route
- `PUT /api/routes/:id` - Update route
- `POST /api/routes/:id/optimize` - Optimize route

### Deliveries
- `GET /api/deliveries` - List deliveries
- `POST /api/deliveries` - Create delivery
- `PUT /api/deliveries/:id` - Update delivery status
- `POST /api/deliveries/:id/signature` - Add signature

### Vehicles
- `GET /api/vehicles` - List vehicles
- `POST /api/vehicles` - Add vehicle
- `PUT /api/vehicles/:id` - Update vehicle

### Analytics
- `GET /api/analytics/dashboard` - Dashboard metrics
- `GET /api/analytics/performance` - Performance reports
- `GET /api/analytics/users/:id` - User analytics

## 🔌 WebSocket Events

### Client → Server
- `join-driver-room` - Join driver-specific room
- `location-update` - Send location update
- `delivery-update` - Send delivery status

### Server → Client
- `driver-location` - Driver location update
- `delivery-status-update` - Delivery status change
- `route-update` - Route changes

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

## 📊 Monitoring

### Health Check
```bash
curl http://localhost:3001/health
```

### Logs
Logs are written to:
- `logs/combined.log` - All logs
- `logs/error.log` - Error logs only

### Database Admin
```bash
npm run studio
```

## 🚀 Deployment

### Production Build
```bash
npm run build
npm start
```

### Docker Deployment
```bash
# Build image
docker build -t pony-xpress-backend .

# Run container
docker run -p 3001:3001 --env-file .env pony-xpress-backend
```

### Environment Setup
1. Set up PostgreSQL database
2. Configure environment variables
3. Run migrations
4. Start server with process manager (PM2)

## 🔄 Migration from Mock Data

This backend replaces all mock implementations in the mobile app:

### ✅ **Replaced Mock Features**
- ❌ Hardcoded user authentication → ✅ JWT with database
- ❌ Static package arrays → ✅ PostgreSQL with real CRUD
- ❌ Mock GPS coordinates → ✅ Real location tracking
- ❌ Fake customer data → ✅ Database-driven customers
- ❌ Simulated notifications → ✅ Real SMS/email integration
- ❌ Mock analytics → ✅ Real metrics collection
- ❌ Local storage only → ✅ Cloud database with sync

### 📱 **Mobile App Integration**
Update your mobile app's API configuration:

```typescript
// config/api.ts
export const API_BASE_URL = 'http://your-server.com:3001/api';
export const WEBSOCKET_URL = 'http://your-server.com:3001';
```

## 🆘 Support

For issues and questions:
- Check the logs in `logs/` directory
- Review API documentation
- Contact: joshrotgersyoshi@icloud.com

---

**🎯 Status**: Production Ready  
**🔄 Migration**: Complete replacement of all mock data  
**📱 Integration**: Ready for mobile app connection
