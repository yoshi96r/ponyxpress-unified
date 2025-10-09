/* eslint-env jest */
// Note: Removed @testing-library/jest-native/extend-expect import due to React Native compatibility issues

// Add global polyfills for Node.js environment
global.__DEV__ = true;
global.setImmediate = global.setImmediate || ((fn, ...args) => global.setTimeout(fn, 0, ...args));
global.clearImmediate = global.clearImmediate || global.clearTimeout;

// Add TextEncoder/TextDecoder polyfills
const { TextEncoder, TextDecoder } = require('util');
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

// Manually mock the database and redis modules to ensure they work in setup files
jest.mock('./rideshare/fairflow-backend/src/config/database', () => {
  return require('./__mocks__/database');
});

jest.mock('./rideshare/fairflow-backend/src/config/redis', () => {
  return require('./__mocks__/redis');
});

// Mock middleware to prevent middleware function errors
jest.mock('./rideshare/fairflow-backend/src/middleware/auth', () => {
  return require('./__mocks__/auth');
});

jest.mock('./rideshare/fairflow-backend/src/middleware/errorHandler', () => {
  return require('./__mocks__/errorHandler');
});

jest.mock('./rideshare/fairflow-backend/src/middleware/validation', () => {
  return require('./__mocks__/validation');
});

// Mock AI services to prevent missing method errors
jest.mock('./rideshare/fairflow-backend/src/services/aiPredictiveAnalyticsService', () => {
  return require('./__mocks__/aiPredictiveAnalyticsService');
});

jest.mock('./rideshare/fairflow-backend/src/services/aiComputerVisionService', () => {
  return require('./__mocks__/aiComputerVisionService');
});

jest.mock('./rideshare/fairflow-backend/src/services/aiNaturalLanguageService', () => {
  return require('./__mocks__/aiNaturalLanguageService');
});

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Mock expo-router
jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  },
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  }),
  useLocalSearchParams: () => ({}),
}));

// Mock expo modules
jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'granted' })),
  getCurrentPositionAsync: jest.fn(() => Promise.resolve({
    coords: { latitude: 37.7749, longitude: -122.4194 }
  })),
}));

jest.mock('expo-barcode-scanner', () => ({
  requestPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'granted' })),
  BarCodeScanner: {
    Constants: {
      BarCodeType: {
        qr: 'qr',
      },
    },
  },
}));

jest.mock('expo-haptics', () => ({
  selectionAsync: jest.fn(),
  impactAsync: jest.fn(),
}));

// Mock react-native modules
// Note: NativeAnimatedHelper mock removed as it doesn't exist in current RN version

// Silence console warnings during tests
global.console = {
  ...console,
  warn: jest.fn(),
  error: jest.fn(),
};

// Mock database connection - using global variable approach
global.mockDb = jest.fn(() => ({
  select: jest.fn().mockReturnThis(),
  where: jest.fn().mockReturnThis(),
  leftJoin: jest.fn().mockReturnThis(),
  join: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
  limit: jest.fn().mockReturnThis(),
  offset: jest.fn().mockReturnThis(),
  first: jest.fn().mockResolvedValue(null),
  insert: jest.fn().mockResolvedValue([1]),
  update: jest.fn().mockResolvedValue(1),
  delete: jest.fn().mockResolvedValue(1),
  del: jest.fn().mockResolvedValue(1),
  count: jest.fn().mockResolvedValue([{ count: 0 }]),
  raw: jest.fn().mockResolvedValue([]),
  transaction: jest.fn().mockImplementation((callback) => callback(global.mockDb)),
  then: jest.fn().mockResolvedValue([])
}));

// Add global test helpers that actually insert data into the mock database
global.testHelpers = {
  createTestUser: jest.fn().mockImplementation(async (userData = {}) => {
    // Import database inside the function so Jest module mapping applies
    const db = require('./rideshare/fairflow-backend/src/config/database');
    const user = {
      id: userData.id || `test-user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      email: userData.email || 'test@example.com',
      first_name: userData.first_name || 'Test',
      last_name: userData.last_name || 'User',
      created_at: new Date(),
      updated_at: new Date(),
      ...userData
    };
    if (db && typeof db.addTestData === 'function') {
      db.addTestData('users', user);
    }
    return user;
  }),
  createTestDriver: jest.fn().mockImplementation(async (driverData = {}) => {
    const db = require('./rideshare/fairflow-backend/src/config/database');
    const driver = {
      id: driverData.id || 'test-driver-id',
      email: driverData.email || 'driver@example.com',
      first_name: driverData.first_name || 'Test',
      last_name: driverData.last_name || 'Driver',
      status: driverData.status || 'active',
      created_at: new Date(),
      updated_at: new Date(),
      last_active: new Date(),
      ...driverData
    };
    if (db && typeof db.addTestData === 'function') {
      db.addTestData('drivers', driver);
    }
    return driver;
  }),
  createTestCustomer: jest.fn().mockImplementation(async (customerData = {}, userId = 'test-user-id') => {
    const db = require('./rideshare/fairflow-backend/src/config/database');
    const customer = {
      id: customerData.id || 'test-customer-id',
      user_id: userId,
      phone: customerData.phone || '+1234567890',
      address: customerData.address || '123 Test St',
      city: customerData.city || 'Test City',
      state: customerData.state || 'TS',
      zip_code: customerData.zip_code || '12345',
      created_at: new Date(),
      updated_at: new Date(),
      ...customerData
    };
    if (db && typeof db.addTestData === 'function') {
      db.addTestData('customers', customer);
    }
    return customer;
  }),
  createTestPackage: jest.fn().mockImplementation(async (packageData = {}) => {
    const db = require('./rideshare/fairflow-backend/src/config/database');
    const pkg = {
      id: packageData.id || 'test-package-id',
      destination_latitude: packageData.destination_latitude || 40.7589,
      destination_longitude: packageData.destination_longitude || -73.9851,
      status: packageData.status || 'pending',
      created_at: new Date(),
      updated_at: new Date(),
      ...packageData
    };
    if (db && typeof db.addTestData === 'function') {
      db.addTestData('packages', pkg);
    }
    return pkg;
  }),
  createTestDelivery: jest.fn().mockImplementation(async (deliveryData = {}, packageId = 'test-package-id', driverId = 'test-driver-id') => {
    const db = require('./rideshare/fairflow-backend/src/config/database');
    const delivery = {
      id: deliveryData.id || 'test-delivery-id',
      status: deliveryData.status || 'pending',
      package_id: packageId,
      driver_id: driverId,
      created_at: new Date(),
      updated_at: new Date(),
      ...deliveryData
    };
    if (db && typeof db.addTestData === 'function') {
      db.addTestData('deliveries', delivery);
    }
    return delivery;
  }),
  createTestChatRoom: jest.fn().mockImplementation(async (chatRoomData = {}) => {
    const db = require('./rideshare/fairflow-backend/src/config/database');
    const chatRoom = {
      id: chatRoomData.id || 'test-chat-room-id',
      delivery_id: chatRoomData.delivery_id || 'test-delivery-id',
      created_at: new Date(),
      updated_at: new Date(),
      ...chatRoomData
    };
    if (db && typeof db.addTestData === 'function') {
      db.addTestData('chat_rooms', chatRoom);
    }
    return chatRoom;
  }),
  generateTestToken: jest.fn().mockImplementation((payload) => {
    // Generate real JWT token for testing
    try {
      const jwt = require('jsonwebtoken');
      const defaultPayload = {
        userId: 'test-user-id',
        email: 'test@example.com',
        role: 'user'
      };

      return jwt.sign(
        { ...defaultPayload, ...payload },
        process.env.JWT_SECRET || 'test-secret',
        { expiresIn: '1h' }
      );
    } catch (error) {
      // Fallback to mock token if JWT library is not available
      const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64');
      const payloadStr = Buffer.from(JSON.stringify({
        ...payload,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + (60 * 60) // 1 hour
      })).toString('base64');
      const signature = 'mock-signature';
      return `${header}.${payloadStr}.${signature}`;
    }
  })
};

// Clear database mock before each test
beforeEach(() => {
  try {
    // Import the database the same way the tests do
    const db = require('./rideshare/fairflow-backend/src/config/database');
    if (db && typeof db.clearAllTables === 'function') {
      db.clearAllTables();
    }
  } catch (error) {
    // Ignore errors if database mock is not available
  }
});