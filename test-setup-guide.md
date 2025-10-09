# 🧪 **Complete Expo App Testing Guide - PonyXpress Unified Logistics Platform**

## **📋 Overview**
This guide provides comprehensive testing instructions for your unified FairFlow/PonyXpress logistics platform with all necessary credentials, configurations, and testing procedures.

---

## **🔐 Test Credentials & Authentication**

### **Test User Accounts**
```json
{
  "admin": {
    "email": "admin@ponyxpress.com",
    "password": "TestAdmin123!",
    "employeeId": "ADMIN001",
    "role": "admin",
    "server": "main"
  },
  "driver": {
    "email": "driver@ponyxpress.com", 
    "password": "TestDriver123!",
    "employeeId": "DRV001",
    "role": "driver",
    "server": "usps"
  },
  "customer": {
    "email": "customer@fairflow.com",
    "password": "TestCustomer123!",
    "role": "customer", 
    "server": "fairflow"
  },
  "dispatcher": {
    "email": "dispatcher@ponyxpress.com",
    "password": "TestDispatcher123!",
    "employeeId": "DISP001",
    "role": "dispatcher",
    "server": "main"
  }
}
```

### **Server Configurations**
- **Main Server**: `http://localhost:3000` (Port 3000)
- **USPS Server**: `http://localhost:3002` (Port 3002) 
- **FairFlow Server**: `http://localhost:3003` (Port 3003)

---

## **🚀 Quick Start Testing**

### **1. Environment Setup**
```bash
# Install dependencies
npm install

# Start Expo development server
expo start

# Or start with specific platform
expo start --web        # Web browser
expo start --ios        # iOS simulator
expo start --android    # Android emulator
```

### **2. Backend Services Setup**
```bash
# Start all backend services
docker-compose up -d

# Or start individual services
npm run start:main      # Main server (port 3000)
npm run start:usps      # USPS server (port 3002)  
npm run start:fairflow  # FairFlow server (port 3003)
```

### **3. Database Setup**
```bash
# PostgreSQL Test Database
DATABASE_URL="postgresql://test_user:test_password_123@localhost:5432/ponyxpress_test_db"

# Redis Cache
REDIS_URL="redis://localhost:6379"
```

---

## **📱 App Section Testing**

### **🔐 Login & Authentication Testing**
1. **Open the app** - You'll see the unified login screen
2. **Server Selection** - Tap the server selector at the top
3. **Test USPS Login**:
   - Select "USPS PonyXpress" 
   - Employee ID: `DRV001`
   - Password: `TestDriver123!`
4. **Test FairFlow Login**:
   - Select "FairFlow Platform"
   - Email: `customer@fairflow.com`
   - Password: `TestCustomer123!`

### **🏠 Dashboard Testing**
After login, test these dashboard features:
- **Service Cards**: Verify all service tiles are displayed
- **Quick Actions**: Test package scanning, route planning
- **Statistics**: Check performance metrics display
- **Navigation**: Test tab navigation between sections

### **📦 Package Management Testing**
1. **Package Scanning**:
   - Test barcode: `1234567890123`
   - Test QR code: `https://ponyxpress.com/track/PKG001`
2. **Package Tracking**:
   - Test tracking number: `1Z999AA1234567890`
   - Verify status updates and location tracking
3. **Package Creation**:
   - Create new package with test data
   - Verify form validation and submission

### **🗺️ Maps & Navigation Testing**
1. **Location Services**: Grant location permissions
2. **Test Coordinates**:
   - New York: `40.7128, -74.0060`
   - Los Angeles: `34.0522, -118.2437`
   - Chicago: `41.8781, -87.6298`
3. **Route Optimization**: Test route planning with multiple stops

### **📸 Camera & Scanning Testing**
1. **Camera Permissions**: Grant camera access
2. **Barcode Scanning**: Test with sample barcodes
3. **Photo Capture**: Test delivery proof photos
4. **Document Scanning**: Test signature capture

### **🔔 Notifications Testing**
1. **Push Notifications**: Test delivery updates
2. **In-App Notifications**: Test status changes
3. **Test Tokens**: 
   - `ExponentPushToken[test_token_1234567890]`
   - `ExponentPushToken[test_token_0987654321]`

### **💳 Payment Testing (Stripe)**
Use these test card numbers:
- **Visa Success**: `4242424242424242`
- **Visa Decline**: `4000000000000002`
- **Mastercard**: `5555555555554444`
- **Amex**: `378282246310005`

Test amounts:
- Small package: `$12.99`
- Medium package: `$24.99`
- Large package: `$49.99`
- Express delivery: `$79.99`

---

## **🤖 AI Features Testing**

### **Computer Vision Testing**
1. **Package Damage Detection**: Upload test images
2. **Address Label Reading**: Test OCR functionality
3. **Signature Verification**: Test signature validation

### **Natural Language Processing**
Test these queries:
- "Where is my package?"
- "Track shipment 1Z999AA1234567890"
- "Schedule a pickup for tomorrow"

### **Predictive Analytics**
- Test delivery time predictions
- Verify route optimization suggestions
- Check demand forecasting accuracy

---

## **🧪 Automated Testing**

### **Unit Tests**
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- LoginScreen.test.tsx
```

### **E2E Testing**
```bash
# Run end-to-end tests
npm run test:e2e

# Run specific E2E test
npm run test:e2e -- --testNamePattern="Login Flow"
```

### **Performance Testing**
```bash
# Run performance benchmarks
npm run test:performance

# Test with specific metrics
npm run test:performance -- --metrics=response-time,memory
```

---

## **🔧 Environment Variables**

### **Required Environment Variables**
```bash
# API Configuration
EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1
EXPO_PUBLIC_USPS_API_URL=http://localhost:3002/api/usps
EXPO_PUBLIC_FAIRFLOW_API_URL=http://localhost:3003/api/fairflow

# Google Maps
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyBOti4mM-6x9WDnZIjIeyEU21OpBXqWBgw

# Stripe
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_51234567890abcdefghijklmnopqrstuvwxyz

# Environment
EXPO_PUBLIC_ENVIRONMENT=test
```

### **Server-Side Variables**
```bash
# JWT Secrets
JWT_SECRET=test-jwt-secret-main-server-super-long-key-for-testing-purposes-only

# Database
DATABASE_URL=postgresql://test_user:test_password_123@localhost:5432/ponyxpress_test_db

# Redis
REDIS_URL=redis://localhost:6379

# External APIs
STRIPE_SECRET_KEY=sk_test_51234567890abcdefghijklmnopqrstuvwxyz
SENDGRID_API_KEY=SG.test_api_key_1234567890abcdefghijklmnopqrstuvwxyz
GOOGLE_MAPS_API_KEY=AIzaSyBOti4mM-6x9WDnZIjIeyEU21OpBXqWBgw
```

---

## **📊 Testing Checklist**

### **✅ Core Functionality**
- [ ] Login with USPS credentials
- [ ] Login with FairFlow credentials  
- [ ] Server auto-detection
- [ ] Dashboard navigation
- [ ] Package scanning
- [ ] Route planning
- [ ] Real-time tracking
- [ ] Push notifications

### **✅ Platform Features**
- [ ] Multi-server authentication
- [ ] Cross-platform compatibility (iOS/Android/Web)
- [ ] Offline functionality
- [ ] Data synchronization
- [ ] Error handling
- [ ] Performance optimization

### **✅ AI Capabilities**
- [ ] Computer vision processing
- [ ] Natural language queries
- [ ] Predictive analytics
- [ ] Autonomous decision making
- [ ] Live tracking integration

### **✅ Security Testing**
- [ ] JWT token validation
- [ ] API endpoint security
- [ ] Data encryption
- [ ] Input sanitization
- [ ] Authentication flows

---

## **🐛 Troubleshooting**

### **Common Issues**
1. **Metro bundler issues**: Clear cache with `expo start -c`
2. **Port conflicts**: Check if ports 3000, 3002, 3003 are available
3. **Database connection**: Verify PostgreSQL and Redis are running
4. **API keys**: Ensure all environment variables are set correctly

### **Debug Commands**
```bash
# Clear Expo cache
expo start --clear

# Reset Metro bundler
npx react-native start --reset-cache

# Check server connectivity
curl http://localhost:3000/api/v1/health
curl http://localhost:3002/api/usps/health  
curl http://localhost:3003/api/fairflow/health
```

---

## **📞 Support**

For testing issues or questions:
- Check the `test-credentials.json` file for complete credential details
- Review Jest configuration in `jest.config.js`
- Examine test utilities in `__tests__/test-utils.tsx`
- Verify server configurations in `config/servers.ts`

**Happy Testing! 🚀**
