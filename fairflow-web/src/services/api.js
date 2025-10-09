// Production API service for FairFlow application
import AsyncStorage from '@react-native-async-storage/async-storage';
import authService from './auth';

// API Configuration
const API_CONFIG = {
  baseURL: process.env.REACT_APP_API_URL || 'https://api.fairflow.com',
  timeout: 30000,
  retryAttempts: 3,
  retryDelay: 1000,
  cacheTimeout: 5 * 60 * 1000, // 5 minutes
};

// Cache keys
const CACHE_KEYS = {
  USER_PROFILE: 'cache_user_profile',
  RESTAURANTS: 'cache_restaurants',
  LOCATIONS: 'cache_locations',
  PAYMENT_METHODS: 'cache_payment_methods',
};

// Utility functions
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const exponentialBackoff = (attempt) => {
  return Math.min(1000 * Math.pow(2, attempt), 10000);
};

// Cache management
class CacheManager {
  static async get(key) {
    try {
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;

      const { data, timestamp } = JSON.parse(cached);
      const now = Date.now();

      if (now - timestamp > API_CONFIG.cacheTimeout) {
        await AsyncStorage.removeItem(key);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  static async set(key, data) {
    try {
      const cacheData = {
        data,
        timestamp: Date.now()
      };
      await AsyncStorage.setItem(key, JSON.stringify(cacheData));
    } catch (error) {
      console.error('Cache set error:', error);
    }
  }

  static async clear(key) {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error('Cache clear error:', error);
    }
  }

  static async clearAll() {
    try {
      const keys = Object.values(CACHE_KEYS);
      await AsyncStorage.multiRemove(keys);
    } catch (error) {
      console.error('Cache clear all error:', error);
    }
  }
}

// HTTP Client with retry logic and error handling
class HTTPClient {
  static async request(endpoint, options = {}) {
    const {
      method = 'GET',
      body,
      headers = {},
      useAuth = true,
      retryAttempts = API_CONFIG.retryAttempts,
      cache = false,
      cacheKey = null,
    } = options;

    // Check cache first for GET requests
    if (method === 'GET' && cache && cacheKey) {
      const cachedData = await CacheManager.get(cacheKey);
      if (cachedData) {
        return cachedData;
      }
    }

    const url = `${API_CONFIG.baseURL}${endpoint}`;

    let lastError;

    for (let attempt = 0; attempt <= retryAttempts; attempt++) {
      try {
        const requestOptions = {
          method,
          headers: {
            'Content-Type': 'application/json',
            ...headers,
          },
          timeout: API_CONFIG.timeout,
        };

        // Add authentication header if required
        if (useAuth && authService.isAuthenticated()) {
          requestOptions.headers['Authorization'] = `Bearer ${authService.getAccessToken()}`;
        }

        // Add body for non-GET requests
        if (body && method !== 'GET') {
          requestOptions.body = JSON.stringify(body);
        }

        const response = await fetch(url, requestOptions);

        // Handle authentication errors
        if (response.status === 401 && useAuth) {
          try {
            await authService.refreshAccessToken();
            // Retry with new token
            requestOptions.headers['Authorization'] = `Bearer ${authService.getAccessToken()}`;
            const retryResponse = await fetch(url, requestOptions);

            if (!retryResponse.ok) {
              throw new Error(`HTTP ${retryResponse.status}: ${retryResponse.statusText}`);
            }

            const data = await retryResponse.json();

            // Cache successful GET responses
            if (method === 'GET' && cache && cacheKey) {
              await CacheManager.set(cacheKey, data);
            }

            return data;
          } catch (authError) {
            // If refresh fails, redirect to login
            await authService.logout();
            throw new Error('Authentication required');
          }
        }

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();

        // Cache successful GET responses
        if (method === 'GET' && cache && cacheKey) {
          await CacheManager.set(cacheKey, data);
        }

        return data;

      } catch (error) {
        lastError = error;

        // Don't retry for certain errors
        if (error.message.includes('Authentication required') ||
            error.message.includes('400') ||
            error.message.includes('403') ||
            error.message.includes('404')) {
          throw error;
        }

        // Wait before retrying
        if (attempt < retryAttempts) {
          await delay(exponentialBackoff(attempt));
        }
      }
    }

    throw lastError;
  }

  static async get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET' });
  }

  static async post(endpoint, body, options = {}) {
    return this.request(endpoint, { ...options, method: 'POST', body });
  }

  static async put(endpoint, body, options = {}) {
    return this.request(endpoint, { ...options, method: 'PUT', body });
  }

  static async delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  }

  static async patch(endpoint, body, options = {}) {
    return this.request(endpoint, { ...options, method: 'PATCH', body });
  }
}

// Authentication API
export const authAPI = {
  login: async (email, password, rememberMe = false) => {
    try {
      const response = await HTTPClient.post('/auth/login', {
        email,
        password,
        rememberMe
      }, { useAuth: false });

      return response;
    } catch (error) {
      console.error('Login error:', error);
      throw new Error(error.message || 'Login failed');
    }
  },

  register: async (userData) => {
    try {
      const response = await HTTPClient.post('/auth/register', userData, { useAuth: false });
      return response;
    } catch (error) {
      console.error('Registration error:', error);
      throw new Error(error.message || 'Registration failed');
    }
  },

  logout: async () => {
    try {
      const refreshToken = authService.getRefreshToken();
      if (refreshToken) {
        await HTTPClient.post('/auth/logout', { refreshToken });
      }
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      // Don't throw error for logout - always succeed locally
      return { success: true };
    }
  },

  refreshToken: async (refreshToken) => {
    try {
      const response = await HTTPClient.post('/auth/refresh', {
        refreshToken
      }, { useAuth: false });

      return response;
    } catch (error) {
      console.error('Token refresh error:', error);
      throw new Error(error.message || 'Token refresh failed');
    }
  },

  forgotPassword: async (email) => {
    try {
      const response = await HTTPClient.post('/auth/forgot-password', {
        email
      }, { useAuth: false });

      return response;
    } catch (error) {
      console.error('Forgot password error:', error);
      throw new Error(error.message || 'Failed to send reset email');
    }
  },

  resetPassword: async (token, password) => {
    try {
      const response = await HTTPClient.post('/auth/reset-password', {
        token,
        password
      }, { useAuth: false });

      return response;
    } catch (error) {
      console.error('Reset password error:', error);
      throw new Error(error.message || 'Password reset failed');
    }
  },

  changePassword: async (currentPassword, newPassword) => {
    try {
      const response = await HTTPClient.post('/auth/change-password', {
        currentPassword,
        newPassword
      });

      return response;
    } catch (error) {
      console.error('Change password error:', error);
      throw new Error(error.message || 'Password change failed');
    }
  },
};

// User API
export const userAPI = {
  getProfile: async () => {
    try {
      const response = await HTTPClient.get('/user/profile', {
        cache: true,
        cacheKey: CACHE_KEYS.USER_PROFILE
      });

      return response;
    } catch (error) {
      console.error('Get profile error:', error);
      throw new Error(error.message || 'Failed to load profile');
    }
  },

  updateProfile: async (profileData) => {
    try {
      const response = await HTTPClient.put('/user/profile', profileData);

      // Clear cached profile
      await CacheManager.clear(CACHE_KEYS.USER_PROFILE);

      return response;
    } catch (error) {
      console.error('Update profile error:', error);
      throw new Error(error.message || 'Failed to update profile');
    }
  },

  uploadAvatar: async (imageFile) => {
    try {
      const formData = new FormData();
      formData.append('avatar', imageFile);

      const response = await HTTPClient.request('/user/avatar', {
        method: 'POST',
        body: formData,
        headers: {
          // Don't set Content-Type for FormData - let browser set it
        }
      });

      // Clear cached profile to refresh avatar
      await CacheManager.clear(CACHE_KEYS.USER_PROFILE);

      return response;
    } catch (error) {
      console.error('Upload avatar error:', error);
      throw new Error(error.message || 'Failed to upload avatar');
    }
  },

  deleteAccount: async (password) => {
    try {
      const response = await HTTPClient.delete('/user/account', {
        body: { password }
      });

      // Clear all cached data
      await CacheManager.clearAll();

      return response;
    } catch (error) {
      console.error('Delete account error:', error);
      throw new Error(error.message || 'Failed to delete account');
    }
  },

  updatePreferences: async (preferences) => {
    try {
      const response = await HTTPClient.patch('/user/preferences', preferences);

      // Clear cached profile
      await CacheManager.clear(CACHE_KEYS.USER_PROFILE);

      return response;
    } catch (error) {
      console.error('Update preferences error:', error);
      throw new Error(error.message || 'Failed to update preferences');
    }
  },
};

// Location API
export const locationAPI = {
  getCurrentLocation: async () => {
    return mockApiCall({
      latitude: 40.7128,
      longitude: -74.0060,
      address: '789 Current St, New York, NY 10003',
      city: 'New York',
      state: 'NY',
      zipCode: '10003',
    });
  },
  
  searchLocations: async (query) => {
    const mockResults = [
      {
        id: 1,
        name: 'Central Park',
        address: 'Central Park, New York, NY',
        latitude: 40.7829,
        longitude: -73.9654,
        type: 'park',
      },
      {
        id: 2,
        name: 'Times Square',
        address: 'Times Square, New York, NY',
        latitude: 40.7580,
        longitude: -73.9855,
        type: 'landmark',
      },
      {
        id: 3,
        name: 'Brooklyn Bridge',
        address: 'Brooklyn Bridge, New York, NY',
        latitude: 40.7061,
        longitude: -73.9969,
        type: 'landmark',
      },
    ].filter(location => 
      location.name.toLowerCase().includes(query.toLowerCase()) ||
      location.address.toLowerCase().includes(query.toLowerCase())
    );
    
    return mockApiCall(mockResults);
  },
  
  reverseGeocode: async (latitude, longitude) => {
    return mockApiCall({
      address: '123 Example St, New York, NY 10001',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'USA',
    });
  },
};

// Order API
export const orderAPI = {
  createOrder: async (orderData) => {
    const newOrder = {
      id: 'FF' + Date.now().toString().slice(-6),
      ...orderData,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
      estimatedCompletion: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30 minutes
    };
    
    return mockApiCall(newOrder);
  },
  
  getOrder: async (orderId) => {
    const mockOrder = {
      id: orderId,
      type: 'rideshare',
      status: 'in_progress',
      createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(), // 10 minutes ago
      estimatedCompletion: new Date(Date.now() + 20 * 60 * 1000).toISOString(), // 20 minutes from now
      amount: '$12.50',
      description: 'Ride to Downtown',
      pickupLocation: '123 Main St, New York, NY',
      dropoffLocation: '456 Business Ave, New York, NY',
    };
    
    return mockApiCall(mockOrder);
  },
  
  getOrderHistory: async (userId, page = 1, limit = 10) => {
    const mockOrders = [
      {
        id: 'FF123456',
        type: 'rideshare',
        status: 'completed',
        date: '2024-01-15',
        amount: '$12.50',
        description: 'Ride to Downtown',
        icon: '🚗',
      },
      {
        id: 'FF123457',
        type: 'food',
        status: 'completed',
        date: '2024-01-14',
        amount: '$28.99',
        description: 'Pizza Palace Order',
        icon: '🍕',
      },
      {
        id: 'FF123458',
        type: 'courier',
        status: 'in_progress',
        date: '2024-01-13',
        amount: '$15.00',
        description: 'Package Delivery',
        icon: '📦',
      },
    ];
    
    return mockApiCall({
      orders: mockOrders,
      totalCount: mockOrders.length,
      page,
      limit,
      hasMore: false,
    });
  },
  
  cancelOrder: async (orderId) => {
    return mockApiCall({
      id: orderId,
      status: 'cancelled',
      cancelledAt: new Date().toISOString(),
    });
  },
  
  trackOrder: async (orderId) => {
    return mockApiCall({
      id: orderId,
      status: 'in_progress',
      currentLocation: {
        latitude: 40.7128,
        longitude: -74.0060,
      },
      estimatedArrival: new Date(Date.now() + 15 * 60 * 1000).toISOString(), // 15 minutes
      driver: {
        name: 'Mike Johnson',
        phone: '+1 (555) 987-6543',
        rating: 4.9,
        vehicle: 'Toyota Camry - ABC 123',
      },
    });
  },
};

// Payment API
export const paymentAPI = {
  getPaymentMethods: async (userId) => {
    const mockMethods = [
      {
        id: 1,
        type: 'credit_card',
        name: 'Visa ending in 1234',
        icon: '💳',
        isDefault: true,
        expiryDate: '12/25',
        last4: '1234',
      },
      {
        id: 2,
        type: 'paypal',
        name: 'PayPal',
        icon: '🅿️',
        isDefault: false,
        email: 'user@example.com',
      },
    ];
    
    return mockApiCall(mockMethods);
  },
  
  addPaymentMethod: async (userId, paymentData) => {
    const newMethod = {
      id: Date.now(),
      ...paymentData,
      isDefault: false,
      createdAt: new Date().toISOString(),
    };
    
    return mockApiCall(newMethod);
  },
  
  updatePaymentMethod: async (methodId, paymentData) => {
    return mockApiCall({
      id: methodId,
      ...paymentData,
      updatedAt: new Date().toISOString(),
    });
  },
  
  deletePaymentMethod: async (methodId) => {
    return mockApiCall({ success: true });
  },
  
  processPayment: async (paymentData) => {
    return mockApiCall({
      transactionId: 'txn_' + Date.now(),
      status: 'success',
      amount: paymentData.amount,
      currency: 'USD',
      processedAt: new Date().toISOString(),
    });
  },
};

// Restaurant API (for food delivery)
export const restaurantAPI = {
  getRestaurants: async (location, category = 'all') => {
    const mockRestaurants = [
      {
        id: 1,
        name: 'Mario\'s Pizza Palace',
        cuisine: 'Italian',
        rating: 4.8,
        deliveryTime: '25-35 min',
        deliveryFee: '$2.99',
        image: '🍕',
        category: 'pizza',
      },
      {
        id: 2,
        name: 'Burger Junction',
        cuisine: 'American',
        rating: 4.6,
        deliveryTime: '20-30 min',
        deliveryFee: '$1.99',
        image: '🍔',
        category: 'burger',
      },
      {
        id: 3,
        name: 'Dragon Noodle House',
        cuisine: 'Chinese',
        rating: 4.7,
        deliveryTime: '30-40 min',
        deliveryFee: '$3.49',
        image: '🍜',
        category: 'asian',
      },
    ];
    
    const filtered = category === 'all' 
      ? mockRestaurants 
      : mockRestaurants.filter(r => r.category === category);
    
    return mockApiCall(filtered);
  },
  
  getRestaurantMenu: async (restaurantId) => {
    const mockMenu = [
      {
        id: 1,
        name: 'Margherita Pizza',
        description: 'Fresh tomatoes, mozzarella, basil',
        price: 14.99,
        image: '🍕',
        category: 'Pizza',
      },
      {
        id: 2,
        name: 'Pepperoni Pizza',
        description: 'Pepperoni, mozzarella, tomato sauce',
        price: 16.99,
        image: '🍕',
        category: 'Pizza',
      },
      {
        id: 3,
        name: 'Caesar Salad',
        description: 'Romaine lettuce, parmesan, croutons',
        price: 9.99,
        image: '🥗',
        category: 'Salads',
      },
    ];
    
    return mockApiCall(mockMenu);
  },
};

// Export all APIs
export default {
  auth: authAPI,
  user: userAPI,
  location: locationAPI,
  order: orderAPI,
  payment: paymentAPI,
  restaurant: restaurantAPI,
};
