/**
 * Mock API Interceptor
 * Intercepts API calls and returns mock data when SIMULATOR_MODE is enabled
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import MockDataGenerator, { MockUser, MockPackage, MockRoute, MockVehicle } from './MockDataGenerator';
import SimulatorModeService from './SimulatorModeService';

interface MockApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
}

interface MockApiError {
  success: false;
  error: string;
  code: number;
  timestamp: string;
}

class MockApiInterceptor {
  private static instance: MockApiInterceptor;
  private mockData: {
    users: MockUser[];
    packages: MockPackage[];
    routes: MockRoute[];
    vehicles: MockVehicle[];
  } | null = null;
  private simulator: SimulatorModeService;

  private constructor() {
    this.simulator = SimulatorModeService.getInstance();
    this.initializeMockData();
  }

  public static getInstance(): MockApiInterceptor {
    if (!MockApiInterceptor.instance) {
      MockApiInterceptor.instance = new MockApiInterceptor();
    }
    return MockApiInterceptor.instance;
  }

  /**
   * Initialize mock data
   */
  private async initializeMockData(): Promise<void> {
    try {
      // Try to load existing mock data
      const saved = await AsyncStorage.getItem('@mock_api_data');
      if (saved) {
        this.mockData = JSON.parse(saved);
        return;
      }

      // Generate new mock data
      const generator = MockDataGenerator.getInstance();
      const users = generator.generateUsers(50);
      const packages = generator.generatePackages(200);
      const routes = generator.generateRoutes(25, packages, users);
      const vehicles = generator.generateVehicles(30);

      this.mockData = { users, packages, routes, vehicles };
      
      // Save to storage
      await AsyncStorage.setItem('@mock_api_data', JSON.stringify(this.mockData));
    } catch (error) {
      console.error('Failed to initialize mock data:', error);
      // Fallback to minimal data
      this.mockData = {
        users: [],
        packages: [],
        routes: [],
        vehicles: [],
      };
    }
  }

  /**
   * Check if request should be intercepted
   */
  private shouldIntercept(): boolean {
    const simulatorState = this.simulator.getState();
    return simulatorState.isActive && simulatorState.config.SIMULATOR_MODE;
  }

  /**
   * Simulate API delay
   */
  private async simulateDelay(): Promise<void> {
    const simulatorState = this.simulator.getState();
    const delay = simulatorState.config.mockApiDelay;
    return new Promise(resolve => setTimeout(resolve, delay));
  }

  /**
   * Create mock response
   */
  private createResponse<T>(data: T, message?: string): MockApiResponse<T> {
    return {
      success: true,
      data,
      message,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Create mock error response
   */
  private createError(error: string, code: number = 400): MockApiError {
    return {
      success: false,
      error,
      code,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Intercept authentication requests
   */
  async interceptAuth(endpoint: string, data?: any): Promise<MockApiResponse | MockApiError | null> {
    if (!this.shouldIntercept()) return null;
    
    await this.simulateDelay();

    switch (endpoint) {
      case '/auth/login':
        return this.handleLogin(data);
      case '/auth/logout':
        return this.handleLogout();
      case '/auth/refresh':
        return this.handleRefreshToken();
      default:
        return null;
    }
  }

  /**
   * Intercept user management requests
   */
  async interceptUsers(endpoint: string, data?: any): Promise<MockApiResponse | MockApiError | null> {
    if (!this.shouldIntercept()) return null;
    
    await this.simulateDelay();

    switch (endpoint) {
      case '/users':
        return this.createResponse(this.mockData?.users || []);
      case '/users/profile':
        return this.handleGetProfile();
      case '/users/drivers':
        return this.handleGetDrivers();
      default:
        if (endpoint.startsWith('/users/')) {
          const userId = endpoint.split('/')[2];
          return this.handleGetUser(userId);
        }
        return null;
    }
  }

  /**
   * Intercept package management requests
   */
  async interceptPackages(endpoint: string, data?: any): Promise<MockApiResponse | MockApiError | null> {
    if (!this.shouldIntercept()) return null;
    
    await this.simulateDelay();

    switch (endpoint) {
      case '/packages':
        return this.createResponse(this.mockData?.packages || []);
      case '/packages/create':
        return this.handleCreatePackage(data);
      case '/packages/scan':
        return this.handleScanPackage(data);
      default:
        if (endpoint.startsWith('/packages/')) {
          const packageId = endpoint.split('/')[2];
          return this.handleGetPackage(packageId);
        }
        return null;
    }
  }

  /**
   * Intercept route management requests
   */
  async interceptRoutes(endpoint: string, data?: any): Promise<MockApiResponse | MockApiError | null> {
    if (!this.shouldIntercept()) return null;
    
    await this.simulateDelay();

    switch (endpoint) {
      case '/routes':
        return this.createResponse(this.mockData?.routes || []);
      case '/routes/optimize':
        return this.handleOptimizeRoute(data);
      case '/routes/assign':
        return this.handleAssignRoute(data);
      default:
        if (endpoint.startsWith('/routes/')) {
          const routeId = endpoint.split('/')[2];
          return this.handleGetRoute(routeId);
        }
        return null;
    }
  }

  /**
   * Intercept vehicle management requests
   */
  async interceptVehicles(endpoint: string, data?: any): Promise<MockApiResponse | MockApiError | null> {
    if (!this.shouldIntercept()) return null;
    
    await this.simulateDelay();

    switch (endpoint) {
      case '/vehicles':
        return this.createResponse(this.mockData?.vehicles || []);
      case '/vehicles/tracking':
        return this.handleVehicleTracking();
      default:
        if (endpoint.startsWith('/vehicles/')) {
          const vehicleId = endpoint.split('/')[2];
          return this.handleGetVehicle(vehicleId);
        }
        return null;
    }
  }

  /**
   * Intercept analytics requests
   */
  async interceptAnalytics(endpoint: string, data?: any): Promise<MockApiResponse | MockApiError | null> {
    if (!this.shouldIntercept()) return null;
    
    await this.simulateDelay();

    switch (endpoint) {
      case '/analytics/dashboard':
        return this.handleDashboardAnalytics();
      case '/analytics/performance':
        return this.handlePerformanceAnalytics();
      case '/analytics/delivery-stats':
        return this.handleDeliveryStats();
      default:
        return null;
    }
  }

  // Handler methods
  private handleLogin(data: any): MockApiResponse | MockApiError {
    const { email, password } = data || {};
    
    if (!email || !password) {
      return this.createError('Email and password required', 400);
    }

    // Find user by email
    const user = this.mockData?.users.find(u => u.email === email);
    if (!user) {
      return this.createError('Invalid credentials', 401);
    }

    // Simulate successful login
    return this.createResponse({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        employeeId: user.employeeId,
      },
      token: 'mock_jwt_token_' + Date.now(),
      refreshToken: 'mock_refresh_token_' + Date.now(),
    }, 'Login successful');
  }

  private handleLogout(): MockApiResponse {
    return this.createResponse(null, 'Logout successful');
  }

  private handleRefreshToken(): MockApiResponse {
    return this.createResponse({
      token: 'mock_jwt_token_' + Date.now(),
      refreshToken: 'mock_refresh_token_' + Date.now(),
    });
  }

  private handleGetProfile(): MockApiResponse | MockApiError {
    // Return current demo user profile
    const demoUser = this.simulator.getCurrentFlow()?.userType;
    const user = this.mockData?.users.find(u => u.role === demoUser) || this.mockData?.users[0];
    
    if (!user) {
      return this.createError('User not found', 404);
    }

    return this.createResponse(user);
  }

  private handleGetDrivers(): MockApiResponse {
    const drivers = this.mockData?.users.filter(u => u.role === 'driver') || [];
    return this.createResponse(drivers);
  }

  private handleGetUser(userId: string): MockApiResponse | MockApiError {
    const user = this.mockData?.users.find(u => u.id === userId);
    if (!user) {
      return this.createError('User not found', 404);
    }
    return this.createResponse(user);
  }

  private handleCreatePackage(data: any): MockApiResponse {
    const newPackage: MockPackage = {
      id: `pkg_${Date.now()}`,
      trackingNumber: `PX${Math.random().toString().substr(2, 9)}`,
      ...data,
      status: 'pending',
      attempts: 0,
    };

    this.mockData?.packages.push(newPackage);
    return this.createResponse(newPackage, 'Package created successfully');
  }

  private handleScanPackage(data: any): MockApiResponse | MockApiError {
    const { trackingNumber } = data || {};
    const package_ = this.mockData?.packages.find(p => p.trackingNumber === trackingNumber);
    
    if (!package_) {
      return this.createError('Package not found', 404);
    }

    // Update package status
    package_.status = 'picked_up';
    return this.createResponse(package_, 'Package scanned successfully');
  }

  private handleGetPackage(packageId: string): MockApiResponse | MockApiError {
    const package_ = this.mockData?.packages.find(p => p.id === packageId);
    if (!package_) {
      return this.createError('Package not found', 404);
    }
    return this.createResponse(package_);
  }

  private handleOptimizeRoute(data: any): MockApiResponse {
    // Simulate route optimization
    const optimizedRoute = {
      originalDistance: 45.2,
      optimizedDistance: 38.7,
      timeSaved: 25, // minutes
      fuelSaved: 1.2, // gallons
      efficiency: 85.6, // percentage
      reorderedStops: [1, 3, 2, 5, 4, 6],
    };

    return this.createResponse(optimizedRoute, 'Route optimized successfully');
  }

  private handleAssignRoute(data: any): MockApiResponse {
    return this.createResponse(null, 'Route assigned successfully');
  }

  private handleGetRoute(routeId: string): MockApiResponse | MockApiError {
    const route = this.mockData?.routes.find(r => r.id === routeId);
    if (!route) {
      return this.createError('Route not found', 404);
    }
    return this.createResponse(route);
  }

  private handleVehicleTracking(): MockApiResponse {
    const activeVehicles = this.mockData?.vehicles.filter(v => v.status === 'active') || [];
    const trackingData = activeVehicles.map(vehicle => ({
      vehicleId: vehicle.id,
      location: vehicle.currentLocation || {
        lat: 40.7128 + (Math.random() - 0.5) * 0.1,
        lng: -74.0060 + (Math.random() - 0.5) * 0.1,
      },
      speed: Math.floor(Math.random() * 60) + 10, // 10-70 mph
      heading: Math.floor(Math.random() * 360),
      lastUpdate: new Date().toISOString(),
    }));

    return this.createResponse(trackingData);
  }

  private handleGetVehicle(vehicleId: string): MockApiResponse | MockApiError {
    const vehicle = this.mockData?.vehicles.find(v => v.id === vehicleId);
    if (!vehicle) {
      return this.createError('Vehicle not found', 404);
    }
    return this.createResponse(vehicle);
  }

  private handleDashboardAnalytics(): MockApiResponse {
    const analytics = {
      totalDeliveries: 1247,
      completedToday: 89,
      pendingDeliveries: 156,
      activeDrivers: 23,
      averageDeliveryTime: 28, // minutes
      successRate: 94.2, // percentage
      revenue: {
        today: 2847.50,
        week: 18923.75,
        month: 76842.30,
      },
      topPerformers: this.mockData?.users
        .filter(u => u.role === 'driver')
        .slice(0, 5)
        .map(driver => ({
          id: driver.id,
          name: driver.name,
          deliveries: driver.stats?.totalDeliveries || 0,
          rating: driver.stats?.rating || 0,
        })),
    };

    return this.createResponse(analytics);
  }

  private handlePerformanceAnalytics(): MockApiResponse {
    const performance = {
      deliveryMetrics: {
        onTimeDeliveries: 92.3,
        averageDeliveryTime: 28,
        customerSatisfaction: 4.6,
      },
      driverMetrics: {
        averageRating: 4.4,
        completionRate: 96.8,
        averageEarnings: 847.50,
      },
      operationalMetrics: {
        fuelEfficiency: 12.4, // mpg
        vehicleUtilization: 78.9,
        routeOptimization: 85.2,
      },
    };

    return this.createResponse(performance);
  }

  private handleDeliveryStats(): MockApiResponse {
    const stats = {
      totalPackages: this.mockData?.packages.length || 0,
      deliveredPackages: this.mockData?.packages.filter(p => p.status === 'delivered').length || 0,
      pendingPackages: this.mockData?.packages.filter(p => p.status === 'pending').length || 0,
      failedDeliveries: this.mockData?.packages.filter(p => p.status === 'failed').length || 0,
      averageDeliveryTime: '2.3 hours',
      peakDeliveryHours: ['10:00 AM', '2:00 PM', '5:00 PM'],
    };

    return this.createResponse(stats);
  }

  /**
   * Main intercept method - call this from your API service
   */
  async intercept(method: string, endpoint: string, data?: any): Promise<MockApiResponse | MockApiError | null> {
    if (!this.shouldIntercept()) return null;

    // Route to appropriate handler based on endpoint
    if (endpoint.startsWith('/auth')) {
      return this.interceptAuth(endpoint, data);
    } else if (endpoint.startsWith('/users')) {
      return this.interceptUsers(endpoint, data);
    } else if (endpoint.startsWith('/packages')) {
      return this.interceptPackages(endpoint, data);
    } else if (endpoint.startsWith('/routes')) {
      return this.interceptRoutes(endpoint, data);
    } else if (endpoint.startsWith('/vehicles')) {
      return this.interceptVehicles(endpoint, data);
    } else if (endpoint.startsWith('/analytics')) {
      return this.interceptAnalytics(endpoint, data);
    }

    return null;
  }

  /**
   * Reset mock data
   */
  async resetMockData(): Promise<void> {
    await AsyncStorage.removeItem('@mock_api_data');
    await this.initializeMockData();
  }

  /**
   * Get current mock data
   */
  getMockData() {
    return this.mockData;
  }
}

export default MockApiInterceptor;
