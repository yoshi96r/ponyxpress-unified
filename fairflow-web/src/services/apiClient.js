import AsyncStorage from '@react-native-async-storage/async-storage';

// API Configuration
const API_BASE_URL = process.env.NODE_ENV === 'production'
  ? 'https://fairflow-backend-production.railway.app' // Update with actual Railway URL after deployment
  : 'http://localhost:3003'; // Updated to use production-ready backend port

const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    REGISTER: '/api/auth/register',
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/refresh',
    PROFILE: '/api/auth/profile',
    CHANGE_PASSWORD: '/api/auth/change-password',
    FORGOT_PASSWORD: '/api/auth/forgot-password',
    RESET_PASSWORD: '/api/auth/reset-password'
  },
  
  // Packages
  PACKAGES: {
    LIST: '/api/packages',
    CREATE: '/api/packages',
    GET: (id) => `/api/packages/${id}`,
    UPDATE: (id) => `/api/packages/${id}`,
    DELETE: (id) => `/api/packages/${id}`,
    TRACK: (trackingNumber) => `/api/packages/track/${trackingNumber}`,
    BULK_CREATE: '/api/packages/bulk',
    SEARCH: '/api/packages/search'
  },
  
  // Deliveries
  DELIVERIES: {
    LIST: '/api/deliveries',
    CREATE: '/api/deliveries',
    GET: (id) => `/api/deliveries/${id}`,
    UPDATE: (id) => `/api/deliveries/${id}`,
    DELETE: (id) => `/api/deliveries/${id}`,
    ASSIGN: (id) => `/api/deliveries/${id}/assign`,
    START: (id) => `/api/deliveries/${id}/start`,
    COMPLETE: (id) => `/api/deliveries/${id}/complete`,
    PROOF: (id) => `/api/deliveries/${id}/proof`
  },
  
  // Customers
  CUSTOMERS: {
    LIST: '/api/customers',
    CREATE: '/api/customers',
    GET: (id) => `/api/customers/${id}`,
    UPDATE: (id) => `/api/customers/${id}`,
    DELETE: (id) => `/api/customers/${id}`,
    SEARCH: '/api/customers/search'
  },
  
  // Drivers
  DRIVERS: {
    LIST: '/api/drivers',
    CREATE: '/api/drivers',
    GET: (id) => `/api/drivers/${id}`,
    UPDATE: (id) => `/api/drivers/${id}`,
    DELETE: (id) => `/api/drivers/${id}`,
    LOCATION: (id) => `/api/drivers/${id}/location`,
    AVAILABLE: '/api/drivers/available'
  },
  
  // Routes
  ROUTES: {
    LIST: '/api/routes',
    CREATE: '/api/routes',
    GET: (id) => `/api/routes/${id}`,
    UPDATE: (id) => `/api/routes/${id}`,
    DELETE: (id) => `/api/routes/${id}`,
    OPTIMIZE: '/api/routes/optimize',
    ASSIGN: (id) => `/api/routes/${id}/assign`
  },
  
  // Invoices
  INVOICES: {
    LIST: '/api/invoices',
    CREATE: '/api/invoices',
    GET: (id) => `/api/invoices/${id}`,
    UPDATE: (id) => `/api/invoices/${id}`,
    DELETE: (id) => `/api/invoices/${id}`,
    SEND: (id) => `/api/invoices/${id}/send`,
    PAY: (id) => `/api/invoices/${id}/pay`
  },
  
  // Payments
  PAYMENTS: {
    LIST: '/api/payments',
    CREATE: '/api/payments',
    GET: (id) => `/api/payments/${id}`,
    PROCESS: '/api/payments/process',
    REFUND: (id) => `/api/payments/${id}/refund`
  },
  
  // Tracking (Public)
  TRACKING: {
    TRACK: (trackingNumber) => `/api/tracking/${trackingNumber}`,
    EVENTS: (trackingNumber) => `/api/tracking/${trackingNumber}/events`,
    LOCATION: (trackingNumber) => `/api/tracking/${trackingNumber}/location`,
    BULK: '/api/tracking/bulk',
    SEARCH: '/api/tracking/search'
  },
  
  // Analytics
  ANALYTICS: {
    DASHBOARD: '/api/analytics/dashboard',
    PACKAGES: '/api/analytics/packages',
    DELIVERIES: '/api/analytics/deliveries',
    REVENUE: '/api/analytics/revenue',
    PERFORMANCE: '/api/analytics/performance'
  }
};

class ApiClient {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.token = null;
    this.refreshToken = null;
  }

  // Initialize the client with stored tokens
  async initialize() {
    try {
      this.token = await AsyncStorage.getItem('authToken');
      this.refreshToken = await AsyncStorage.getItem('refreshToken');
    } catch (error) {
      console.error('Failed to initialize API client:', error);
    }
  }

  // Set authentication tokens
  async setTokens(token, refreshToken = null) {
    this.token = token;
    this.refreshToken = refreshToken;
    
    try {
      await AsyncStorage.setItem('authToken', token);
      if (refreshToken) {
        await AsyncStorage.setItem('refreshToken', refreshToken);
      }
    } catch (error) {
      console.error('Failed to store tokens:', error);
    }
  }

  // Clear authentication tokens
  async clearTokens() {
    this.token = null;
    this.refreshToken = null;
    
    try {
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('refreshToken');
    } catch (error) {
      console.error('Failed to clear tokens:', error);
    }
  }

  // Get default headers
  getHeaders(includeAuth = true) {
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };

    if (includeAuth && this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    return headers;
  }

  // Make HTTP request
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      method: 'GET',
      headers: this.getHeaders(options.includeAuth !== false),
      ...options
    };

    // Add body for POST/PUT/PATCH requests
    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body);
    }

    try {
      const response = await fetch(url, config);
      
      // Handle 401 Unauthorized - try to refresh token
      if (response.status === 401 && this.refreshToken && endpoint !== API_ENDPOINTS.AUTH.REFRESH) {
        const refreshed = await this.refreshAuthToken();
        if (refreshed) {
          // Retry the original request with new token
          config.headers.Authorization = `Bearer ${this.token}`;
          const retryResponse = await fetch(url, config);
          return this.handleResponse(retryResponse);
        } else {
          // Refresh failed, clear tokens and redirect to login
          await this.clearTokens();
          throw new Error('Authentication failed. Please log in again.');
        }
      }

      return this.handleResponse(response);
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Handle API response
  async handleResponse(response) {
    const contentType = response.headers.get('content-type');
    
    if (contentType && contentType.includes('application/json')) {
      const data = await response.json();
      
      if (!response.ok) {
        const error = new Error(data.error || 'API request failed');
        error.status = response.status;
        error.code = data.code;
        error.details = data.details;
        throw error;
      }
      
      return data;
    } else {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      return response.text();
    }
  }

  // Refresh authentication token
  async refreshAuthToken() {
    if (!this.refreshToken) {
      return false;
    }

    try {
      const response = await this.request(API_ENDPOINTS.AUTH.REFRESH, {
        method: 'POST',
        body: { refreshToken: this.refreshToken },
        includeAuth: false
      });

      if (response.token) {
        await this.setTokens(response.token, response.refreshToken);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Token refresh failed:', error);
      return false;
    }
  }

  // Authentication methods
  async register(userData) {
    const response = await this.request(API_ENDPOINTS.AUTH.REGISTER, {
      method: 'POST',
      body: userData,
      includeAuth: false
    });

    if (response.token) {
      await this.setTokens(response.token, response.refreshToken);
    }

    return response;
  }

  async login(email, password) {
    const response = await this.request(API_ENDPOINTS.AUTH.LOGIN, {
      method: 'POST',
      body: { email, password },
      includeAuth: false
    });

    if (response.token) {
      await this.setTokens(response.token, response.refreshToken);
    }

    return response;
  }

  async logout() {
    try {
      await this.request(API_ENDPOINTS.AUTH.LOGOUT, {
        method: 'POST'
      });
    } catch (error) {
      console.error('Logout request failed:', error);
    } finally {
      await this.clearTokens();
    }
  }

  async getProfile() {
    return this.request(API_ENDPOINTS.AUTH.PROFILE);
  }

  async updateProfile(profileData) {
    return this.request(API_ENDPOINTS.AUTH.PROFILE, {
      method: 'PUT',
      body: profileData
    });
  }

  // Package methods
  async getPackages(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = queryString ? `${API_ENDPOINTS.PACKAGES.LIST}?${queryString}` : API_ENDPOINTS.PACKAGES.LIST;
    return this.request(endpoint);
  }

  async createPackage(packageData) {
    return this.request(API_ENDPOINTS.PACKAGES.CREATE, {
      method: 'POST',
      body: packageData
    });
  }

  async getPackage(id) {
    return this.request(API_ENDPOINTS.PACKAGES.GET(id));
  }

  async updatePackage(id, packageData) {
    return this.request(API_ENDPOINTS.PACKAGES.UPDATE(id), {
      method: 'PUT',
      body: packageData
    });
  }

  async deletePackage(id) {
    return this.request(API_ENDPOINTS.PACKAGES.DELETE(id), {
      method: 'DELETE'
    });
  }

  async trackPackage(trackingNumber) {
    return this.request(API_ENDPOINTS.TRACKING.TRACK(trackingNumber), {
      includeAuth: false
    });
  }

  // Customer methods
  async getCustomers(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = queryString ? `${API_ENDPOINTS.CUSTOMERS.LIST}?${queryString}` : API_ENDPOINTS.CUSTOMERS.LIST;
    return this.request(endpoint);
  }

  async createCustomer(customerData) {
    return this.request(API_ENDPOINTS.CUSTOMERS.CREATE, {
      method: 'POST',
      body: customerData
    });
  }

  async getCustomer(id) {
    return this.request(API_ENDPOINTS.CUSTOMERS.GET(id));
  }

  // Delivery methods
  async getDeliveries(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = queryString ? `${API_ENDPOINTS.DELIVERIES.LIST}?${queryString}` : API_ENDPOINTS.DELIVERIES.LIST;
    return this.request(endpoint);
  }

  async createDelivery(deliveryData) {
    return this.request(API_ENDPOINTS.DELIVERIES.CREATE, {
      method: 'POST',
      body: deliveryData
    });
  }

  async updateDeliveryStatus(id, status, data = {}) {
    return this.request(API_ENDPOINTS.DELIVERIES.UPDATE(id), {
      method: 'PATCH',
      body: { status, ...data }
    });
  }

  // Analytics methods
  async getDashboardAnalytics() {
    return this.request(API_ENDPOINTS.ANALYTICS.DASHBOARD);
  }

  async getPackageAnalytics(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = queryString ? `${API_ENDPOINTS.ANALYTICS.PACKAGES}?${queryString}` : API_ENDPOINTS.ANALYTICS.PACKAGES;
    return this.request(endpoint);
  }
}

// Create and export a singleton instance
const apiClient = new ApiClient();

export default apiClient;
export { API_ENDPOINTS };
