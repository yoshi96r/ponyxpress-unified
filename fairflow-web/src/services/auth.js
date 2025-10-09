// JWT Authentication service with token refresh and secure storage
import AsyncStorage from '@react-native-async-storage/async-storage';

class AuthService {
  constructor() {
    this.baseURL = process.env.REACT_APP_API_URL || 'https://api.fairflow.com';
    this.token = null;
    this.refreshToken = null;
    this.refreshPromise = null;
    this.isRefreshing = false;
  }

  // Storage keys
  static STORAGE_KEYS = {
    ACCESS_TOKEN: 'fairflow_access_token',
    REFRESH_TOKEN: 'fairflow_refresh_token',
    USER_DATA: 'fairflow_user_data',
    BIOMETRIC_ENABLED: 'fairflow_biometric_enabled'
  };

  // Initialize auth service
  async initialize() {
    try {
      const [accessToken, refreshToken, userData] = await Promise.all([
        AsyncStorage.getItem(AuthService.STORAGE_KEYS.ACCESS_TOKEN),
        AsyncStorage.getItem(AuthService.STORAGE_KEYS.REFRESH_TOKEN),
        AsyncStorage.getItem(AuthService.STORAGE_KEYS.USER_DATA)
      ]);

      if (accessToken && refreshToken) {
        this.token = accessToken;
        this.refreshToken = refreshToken;

        // Verify token validity
        if (this.isTokenExpired(accessToken)) {
          await this.refreshAccessToken();
        }

        return userData ? JSON.parse(userData) : null;
      }

      return null;
    } catch (error) {
      console.error('Auth initialization failed:', error);
      await this.clearTokens();
      return null;
    }
  }

  // Login with email and password
  async login(email, password, rememberMe = false) {
    try {
      const response = await fetch(`${this.baseURL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, rememberMe }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Login failed');
      }

      const data = await response.json();
      await this.setTokens(data.accessToken, data.refreshToken);
      await this.setUserData(data.user);

      return data.user;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  // Register new user
  async register(userData) {
    try {
      const response = await fetch(`${this.baseURL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Registration failed');
      }

      const data = await response.json();
      await this.setTokens(data.accessToken, data.refreshToken);
      await this.setUserData(data.user);

      return data.user;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  // Logout
  async logout() {
    try {
      if (this.token) {
        await fetch(`${this.baseURL}/auth/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ refreshToken: this.refreshToken }),
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      await this.clearTokens();
    }
  }

  // Refresh access token
  async refreshAccessToken() {
    if (this.isRefreshing) {
      return this.refreshPromise;
    }

    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }

    this.isRefreshing = true;
    this.refreshPromise = this._performTokenRefresh();

    try {
      const result = await this.refreshPromise;
      return result;
    } finally {
      this.isRefreshing = false;
      this.refreshPromise = null;
    }
  }

  async _performTokenRefresh() {
    try {
      const response = await fetch(`${this.baseURL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken: this.refreshToken }),
      });

      if (!response.ok) {
        throw new Error('Token refresh failed');
      }

      const data = await response.json();
      await this.setTokens(data.accessToken, data.refreshToken);

      return data.accessToken;
    } catch (error) {
      console.error('Token refresh error:', error);
      await this.clearTokens();
      throw error;
    }
  }

  // Make authenticated API request
  async authenticatedRequest(url, options = {}) {
    let token = this.token;

    // Check if token needs refresh
    if (token && this.isTokenExpired(token)) {
      try {
        token = await this.refreshAccessToken();
      } catch (error) {
        throw new Error('Authentication required');
      }
    }

    if (!token) {
      throw new Error('No authentication token available');
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    // Handle 401 unauthorized
    if (response.status === 401) {
      try {
        token = await this.refreshAccessToken();
        // Retry request with new token
        return fetch(url, {
          ...options,
          headers: {
            ...options.headers,
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
      } catch (refreshError) {
        await this.clearTokens();
        throw new Error('Authentication required');
      }
    }

    return response;
  }

  // Forgot password
  async forgotPassword(email) {
    try {
      const response = await fetch(`${this.baseURL}/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to send reset email');
      }

      return await response.json();
    } catch (error) {
      console.error('Forgot password error:', error);
      throw error;
    }
  }

  // Reset password
  async resetPassword(token, newPassword) {
    try {
      const response = await fetch(`${this.baseURL}/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, password: newPassword }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Password reset failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Reset password error:', error);
      throw error;
    }
  }

  // Change password
  async changePassword(currentPassword, newPassword) {
    try {
      const response = await this.authenticatedRequest(`${this.baseURL}/auth/change-password`, {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Password change failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Change password error:', error);
      throw error;
    }
  }

  // Biometric authentication
  async enableBiometricAuth() {
    try {
      // This would integrate with device biometric APIs
      await AsyncStorage.setItem(AuthService.STORAGE_KEYS.BIOMETRIC_ENABLED, 'true');
      return true;
    } catch (error) {
      console.error('Biometric auth enable error:', error);
      throw error;
    }
  }

  async disableBiometricAuth() {
    try {
      await AsyncStorage.removeItem(AuthService.STORAGE_KEYS.BIOMETRIC_ENABLED);
      return true;
    } catch (error) {
      console.error('Biometric auth disable error:', error);
      throw error;
    }
  }

  async isBiometricEnabled() {
    try {
      const enabled = await AsyncStorage.getItem(AuthService.STORAGE_KEYS.BIOMETRIC_ENABLED);
      return enabled === 'true';
    } catch (error) {
      return false;
    }
  }

  // Token management
  async setTokens(accessToken, refreshToken) {
    this.token = accessToken;
    this.refreshToken = refreshToken;

    await Promise.all([
      AsyncStorage.setItem(AuthService.STORAGE_KEYS.ACCESS_TOKEN, accessToken),
      AsyncStorage.setItem(AuthService.STORAGE_KEYS.REFRESH_TOKEN, refreshToken),
    ]);
  }

  async setUserData(userData) {
    await AsyncStorage.setItem(AuthService.STORAGE_KEYS.USER_DATA, JSON.stringify(userData));
  }

  async getUserData() {
    try {
      const userData = await AsyncStorage.getItem(AuthService.STORAGE_KEYS.USER_DATA);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      return null;
    }
  }

  async clearTokens() {
    this.token = null;
    this.refreshToken = null;

    await Promise.all([
      AsyncStorage.removeItem(AuthService.STORAGE_KEYS.ACCESS_TOKEN),
      AsyncStorage.removeItem(AuthService.STORAGE_KEYS.REFRESH_TOKEN),
      AsyncStorage.removeItem(AuthService.STORAGE_KEYS.USER_DATA),
    ]);
  }

  // Utility methods
  isTokenExpired(token) {
    if (!token) return true;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp < currentTime;
    } catch (error) {
      return true;
    }
  }

  getTokenPayload(token) {
    if (!token) return null;

    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch (error) {
      return null;
    }
  }

  isAuthenticated() {
    return !!this.token && !this.isTokenExpired(this.token);
  }

  getAccessToken() {
    return this.token;
  }

  getRefreshToken() {
    return this.refreshToken;
  }
}

// Create singleton instance
const authService = new AuthService();

export default authService;
