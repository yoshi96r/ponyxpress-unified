/**
 * Simulator API Service
 * Enhanced API service that integrates with simulator mode
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import MockApiInterceptor from './MockApiInterceptor';
import SimulatorModeService from './SimulatorModeService';
import { ApiService } from './ApiService';

interface ApiRequestConfig {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  endpoint: string;
  data?: any;
  headers?: Record<string, string>;
  timeout?: number;
}

interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
}

class SimulatorApiService {
  private static instance: SimulatorApiService;
  private mockInterceptor: MockApiInterceptor;
  private simulator: SimulatorModeService;
  private realApiService: ApiService;

  private constructor() {
    this.mockInterceptor = MockApiInterceptor.getInstance();
    this.simulator = SimulatorModeService.getInstance();
    this.realApiService = new ApiService();
  }

  public static getInstance(): SimulatorApiService {
    if (!SimulatorApiService.instance) {
      SimulatorApiService.instance = new SimulatorApiService();
    }
    return SimulatorApiService.instance;
  }

  /**
   * Main API request method that handles both real and mock requests
   */
  async request<T = any>(config: ApiRequestConfig): Promise<ApiResponse<T>> {
    const { method, endpoint, data, headers, timeout } = config;

    // Check if simulator mode is active and should intercept
    const simulatorState = this.simulator.getState();
    if (simulatorState.isActive && simulatorState.config.SIMULATOR_MODE) {
      // Try to intercept with mock data
      const mockResponse = await this.mockInterceptor.intercept(method, endpoint, data);
      if (mockResponse) {
        return mockResponse as ApiResponse<T>;
      }
    }

    // Fall back to real API
    try {
      return await this.realApiService.request(method, endpoint, data, {
        headers,
        timeout,
      });
    } catch (error) {
      // If real API fails and simulator is active, provide fallback mock response
      if (simulatorState.isActive) {
        return this.createFallbackResponse<T>(endpoint, error);
      }
      throw error;
    }
  }

  /**
   * Authentication methods
   */
  async login(credentials: { email: string; password: string }): Promise<ApiResponse> {
    return this.request({
      method: 'POST',
      endpoint: '/auth/login',
      data: credentials,
    });
  }

  async logout(): Promise<ApiResponse> {
    return this.request({
      method: 'POST',
      endpoint: '/auth/logout',
    });
  }

  async refreshToken(): Promise<ApiResponse> {
    return this.request({
      method: 'POST',
      endpoint: '/auth/refresh',
    });
  }

  /**
   * User management methods
   */
  async getProfile(): Promise<ApiResponse> {
    return this.request({
      method: 'GET',
      endpoint: '/users/profile',
    });
  }

  async getUsers(): Promise<ApiResponse> {
    return this.request({
      method: 'GET',
      endpoint: '/users',
    });
  }

  async getDrivers(): Promise<ApiResponse> {
    return this.request({
      method: 'GET',
      endpoint: '/users/drivers',
    });
  }

  async getUser(userId: string): Promise<ApiResponse> {
    return this.request({
      method: 'GET',
      endpoint: `/users/${userId}`,
    });
  }

  /**
   * Package management methods
   */
  async getPackages(): Promise<ApiResponse> {
    return this.request({
      method: 'GET',
      endpoint: '/packages',
    });
  }

  async getPackage(packageId: string): Promise<ApiResponse> {
    return this.request({
      method: 'GET',
      endpoint: `/packages/${packageId}`,
    });
  }

  async createPackage(packageData: any): Promise<ApiResponse> {
    return this.request({
      method: 'POST',
      endpoint: '/packages/create',
      data: packageData,
    });
  }

  async scanPackage(trackingNumber: string): Promise<ApiResponse> {
    return this.request({
      method: 'POST',
      endpoint: '/packages/scan',
      data: { trackingNumber },
    });
  }

  async updatePackageStatus(packageId: string, status: string): Promise<ApiResponse> {
    return this.request({
      method: 'PUT',
      endpoint: `/packages/${packageId}/status`,
      data: { status },
    });
  }

  /**
   * Route management methods
   */
  async getRoutes(): Promise<ApiResponse> {
    return this.request({
      method: 'GET',
      endpoint: '/routes',
    });
  }

  async getRoute(routeId: string): Promise<ApiResponse> {
    return this.request({
      method: 'GET',
      endpoint: `/routes/${routeId}`,
    });
  }

  async optimizeRoute(routeData: any): Promise<ApiResponse> {
    return this.request({
      method: 'POST',
      endpoint: '/routes/optimize',
      data: routeData,
    });
  }

  async assignRoute(routeId: string, driverId: string): Promise<ApiResponse> {
    return this.request({
      method: 'POST',
      endpoint: '/routes/assign',
      data: { routeId, driverId },
    });
  }

  /**
   * Vehicle management methods
   */
  async getVehicles(): Promise<ApiResponse> {
    return this.request({
      method: 'GET',
      endpoint: '/vehicles',
    });
  }

  async getVehicle(vehicleId: string): Promise<ApiResponse> {
    return this.request({
      method: 'GET',
      endpoint: `/vehicles/${vehicleId}`,
    });
  }

  async getVehicleTracking(): Promise<ApiResponse> {
    return this.request({
      method: 'GET',
      endpoint: '/vehicles/tracking',
    });
  }

  /**
   * Analytics methods
   */
  async getDashboardAnalytics(): Promise<ApiResponse> {
    return this.request({
      method: 'GET',
      endpoint: '/analytics/dashboard',
    });
  }

  async getPerformanceAnalytics(): Promise<ApiResponse> {
    return this.request({
      method: 'GET',
      endpoint: '/analytics/performance',
    });
  }

  async getDeliveryStats(): Promise<ApiResponse> {
    return this.request({
      method: 'GET',
      endpoint: '/analytics/delivery-stats',
    });
  }

  /**
   * Delivery methods
   */
  async confirmDelivery(packageId: string, signature?: string): Promise<ApiResponse> {
    return this.request({
      method: 'POST',
      endpoint: `/packages/${packageId}/deliver`,
      data: { signature },
    });
  }

  async reportDeliveryIssue(packageId: string, issue: string): Promise<ApiResponse> {
    return this.request({
      method: 'POST',
      endpoint: `/packages/${packageId}/issue`,
      data: { issue },
    });
  }

  /**
   * Location and tracking methods
   */
  async updateLocation(location: { lat: number; lng: number }): Promise<ApiResponse> {
    return this.request({
      method: 'POST',
      endpoint: '/tracking/location',
      data: location,
    });
  }

  async getTrackingData(packageId: string): Promise<ApiResponse> {
    return this.request({
      method: 'GET',
      endpoint: `/tracking/${packageId}`,
    });
  }

  /**
   * Notification methods
   */
  async getNotifications(): Promise<ApiResponse> {
    return this.request({
      method: 'GET',
      endpoint: '/notifications',
    });
  }

  async markNotificationRead(notificationId: string): Promise<ApiResponse> {
    return this.request({
      method: 'PUT',
      endpoint: `/notifications/${notificationId}/read`,
    });
  }

  /**
   * Create fallback response when real API fails in simulator mode
   */
  private createFallbackResponse<T>(endpoint: string, error: any): ApiResponse<T> {
    console.warn(`API fallback for ${endpoint}:`, error);
    
    return {
      success: false,
      data: {} as T,
      message: 'Simulator mode: Real API unavailable, using fallback response',
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Get current API mode
   */
  getApiMode(): 'real' | 'mock' | 'hybrid' {
    const simulatorState = this.simulator.getState();
    if (!simulatorState.isActive) return 'real';
    if (simulatorState.config.SIMULATOR_MODE) return 'mock';
    return 'hybrid';
  }

  /**
   * Check if simulator mode is active
   */
  isSimulatorMode(): boolean {
    const simulatorState = this.simulator.getState();
    return simulatorState.isActive && simulatorState.config.SIMULATOR_MODE;
  }

  /**
   * Get mock data for debugging
   */
  getMockData() {
    return this.mockInterceptor.getMockData();
  }

  /**
   * Reset mock data
   */
  async resetMockData(): Promise<void> {
    await this.mockInterceptor.resetMockData();
  }
}

// Export singleton instance
export default SimulatorApiService.getInstance();
