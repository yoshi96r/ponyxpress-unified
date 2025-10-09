/**
 * Real API Service for Pony-Xpress Logistics
 * Replaces all mock data with actual backend calls
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  API_BASE_URL,
  ENDPOINTS,
  TIMEOUT_CONFIG,
  RETRY_CONFIG,
  HTTP_STATUS,
  ApiError,
  ApiErrorType,
  ApiResponse,
  PaginatedResponse,
  getAuthHeaders,
  getMultipartHeaders,
  isRetryableError,
  logApiCall,
  logApiResponse,
} from "../config/api";

class ApiService {
  private authToken: string | null = null;

  constructor() {
    this.loadAuthToken();
  }

  // Load auth token from storage
  private async loadAuthToken() {
    try {
      this.authToken = await AsyncStorage.getItem("auth_token");
    } catch (error) {
      console.error("Failed to load auth token:", error);
    }
  }

  // Set auth token
  public setAuthToken(token: string | null) {
    this.authToken = token;
    if (token) {
      AsyncStorage.setItem("auth_token", token);
    } else {
      AsyncStorage.removeItem("auth_token");
    }
  }

  // Generic request method with retry logic
  private async request<T = any>(
    method: "GET" | "POST" | "PUT" | "DELETE",
    endpoint: string,
    data?: any,
    options: {
      timeout?: number;
      retries?: number;
      headers?: Record<string, string>;
    } = {},
  ): Promise<T> {
    const {
      timeout = TIMEOUT_CONFIG.default,
      retries = RETRY_CONFIG.maxRetries,
      headers = {},
    } = options;

    const url = API_BASE_URL + endpoint;
    logApiCall(method, url, data);

    const requestHeaders = {
      ...getAuthHeaders(this.authToken || undefined),
      ...headers,
    };

    const requestConfig: RequestInit = {
      method,
      headers: requestHeaders,
      ...(data && method !== "GET" && { body: JSON.stringify(data) }),
    };

    let lastError: any;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(url, {
          ...requestConfig,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));

          if (response.status === HTTP_STATUS.UNAUTHORIZED) {
            // Clear invalid token
            this.setAuthToken(null);
            throw new ApiError(
              ApiErrorType.AUTHENTICATION_ERROR,
              "Authentication required",
              response.status,
              errorData,
            );
          }

          if (response.status === HTTP_STATUS.FORBIDDEN) {
            throw new ApiError(
              ApiErrorType.AUTHORIZATION_ERROR,
              "Insufficient permissions",
              response.status,
              errorData,
            );
          }

          if (response.status === HTTP_STATUS.NOT_FOUND) {
            throw new ApiError(
              ApiErrorType.NOT_FOUND_ERROR,
              "Resource not found",
              response.status,
              errorData,
            );
          }

          if (response.status === HTTP_STATUS.BAD_REQUEST) {
            throw new ApiError(
              ApiErrorType.VALIDATION_ERROR,
              errorData.error || "Validation failed",
              response.status,
              errorData.details,
            );
          }

          // Check if error is retryable
          if (isRetryableError(response.status) && attempt < retries) {
            await this.delay(RETRY_CONFIG.retryDelay * (attempt + 1));
            continue;
          }

          throw new ApiError(
            ApiErrorType.SERVER_ERROR,
            errorData.error || "Server error",
            response.status,
            errorData,
          );
        }

        const result = await response.json();
        logApiResponse(url, result);
        return result;
      } catch (error: any) {
        lastError = error;

        if (error.name === "AbortError") {
          throw new ApiError(
            ApiErrorType.TIMEOUT_ERROR,
            "Request timeout",
            undefined,
            { timeout },
          );
        }

        if (error instanceof ApiError) {
          throw error;
        }

        // Network error - retry if possible
        if (attempt < retries) {
          await this.delay(RETRY_CONFIG.retryDelay * (attempt + 1));
          continue;
        }

        throw new ApiError(
          ApiErrorType.NETWORK_ERROR,
          "Network error",
          undefined,
          error,
        );
      }
    }

    throw lastError;
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // Authentication methods
  async login(employeeId: string, password: string) {
    const response = await this.request<{
      token: string;
      user: any;
    }>("POST", ENDPOINTS.auth.login, {
      employeeId,
      password,
    });

    this.setAuthToken(response.token);
    return response;
  }

  async register(userData: {
    employeeId: string;
    email: string;
    name: string;
    password: string;
    role: string;
  }) {
    return this.request("POST", ENDPOINTS.auth.register, userData);
  }

  async logout() {
    try {
      await this.request("POST", ENDPOINTS.auth.logout);
    } finally {
      this.setAuthToken(null);
    }
  }

  async getCurrentUser() {
    return this.request("GET", ENDPOINTS.auth.me);
  }

  async refreshToken() {
    const response = await this.request<{
      token: string;
      user: any;
    }>("POST", ENDPOINTS.auth.refresh, {
      token: this.authToken,
    });

    this.setAuthToken(response.token);
    return response;
  }

  // User management methods (Admin)
  async getUsers(params?: {
    page?: number;
    limit?: number;
    role?: string;
    search?: string;
    isActive?: boolean;
  }) {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, String(value));
        }
      });
    }

    const endpoint = `${ENDPOINTS.users.list}?${queryParams.toString()}`;
    return this.request<PaginatedResponse>("GET", endpoint);
  }

  async getUser(id: string) {
    return this.request("GET", ENDPOINTS.users.get(id));
  }

  async createUser(userData: {
    employeeId: string;
    email: string;
    name: string;
    password: string;
    role: string;
    isActive?: boolean;
  }) {
    return this.request("POST", ENDPOINTS.users.create, userData);
  }

  async updateUser(
    id: string,
    updateData: {
      employeeId?: string;
      email?: string;
      name?: string;
      password?: string;
      role?: string;
      isActive?: boolean;
    },
  ) {
    return this.request("PUT", ENDPOINTS.users.update(id), updateData);
  }

  async deleteUser(id: string) {
    return this.request("DELETE", ENDPOINTS.users.delete(id));
  }

  // Package methods
  async getPackages(params?: {
    page?: number;
    limit?: number;
    status?: string;
    priority?: string;
    search?: string;
    driverId?: string;
    routeId?: string;
  }) {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, String(value));
        }
      });
    }

    const endpoint = `${ENDPOINTS.packages.list}?${queryParams.toString()}`;
    return this.request<PaginatedResponse>("GET", endpoint);
  }

  async getPackage(id: string) {
    return this.request("GET", ENDPOINTS.packages.get(id));
  }

  async createPackage(packageData: any) {
    return this.request("POST", ENDPOINTS.packages.create, packageData);
  }

  async updatePackage(id: string, updateData: any) {
    return this.request("PUT", ENDPOINTS.packages.update(id), updateData);
  }

  async deletePackage(id: string) {
    return this.request("DELETE", ENDPOINTS.packages.delete(id));
  }

  async trackPackage(trackingNumber: string) {
    return this.request("GET", ENDPOINTS.packages.tracking(trackingNumber));
  }

  async addTrackingEvent(
    packageId: string,
    eventData: {
      status: string;
      location?: string;
      coordinates?: { lat: number; lng: number };
      description?: string;
    },
  ) {
    return this.request(
      "POST",
      ENDPOINTS.packages.addTrackingEvent(packageId),
      eventData,
    );
  }

  // Route methods
  async getRoutes(params?: {
    page?: number;
    limit?: number;
    driverId?: string;
    status?: string;
    date?: string;
  }) {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, String(value));
        }
      });
    }

    const endpoint = `${ENDPOINTS.routes.list}?${queryParams.toString()}`;
    return this.request<PaginatedResponse>("GET", endpoint);
  }

  async getRoute(id: string) {
    return this.request("GET", ENDPOINTS.routes.get(id));
  }

  async createRoute(routeData: any) {
    return this.request("POST", ENDPOINTS.routes.create, routeData);
  }

  async updateRoute(id: string, updateData: any) {
    return this.request("PUT", ENDPOINTS.routes.update(id), updateData);
  }

  async deleteRoute(id: string) {
    return this.request("DELETE", ENDPOINTS.routes.delete(id));
  }

  async optimizeRoute(id: string) {
    return this.request(
      "POST",
      ENDPOINTS.routes.optimize(id),
      {},
      {
        timeout: TIMEOUT_CONFIG.longRunning,
      },
    );
  }

  // Delivery methods
  async getDeliveries(params?: {
    page?: number;
    limit?: number;
    driverId?: string;
    status?: string;
    routeId?: string;
  }) {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, String(value));
        }
      });
    }

    const endpoint = `${ENDPOINTS.deliveries.list}?${queryParams.toString()}`;
    return this.request<PaginatedResponse>("GET", endpoint);
  }

  async updateDeliveryStatus(id: string, status: string, data?: any) {
    return this.request("PUT", ENDPOINTS.deliveries.update(id), {
      status,
      ...data,
    });
  }

  async deleteDelivery(id: string) {
    return this.request("DELETE", ENDPOINTS.deliveries.delete(id));
  }

  async addDeliverySignature(id: string, signatureData: string) {
    return this.request("POST", ENDPOINTS.deliveries.addSignature(id), {
      signature: signatureData,
    });
  }

  // Vehicle methods
  async getVehicles() {
    return this.request("GET", ENDPOINTS.vehicles.list);
  }

  async createVehicle(vehicleData: any) {
    return this.request("POST", ENDPOINTS.vehicles.create, vehicleData);
  }

  async updateVehicle(id: string, updateData: any) {
    return this.request("PUT", ENDPOINTS.vehicles.update(id), updateData);
  }

  async deleteVehicle(id: string) {
    return this.request("DELETE", ENDPOINTS.vehicles.delete(id));
  }

  async updateVehicleLocation(
    id: string,
    location: { lat: number; lng: number },
  ) {
    return this.request("PUT", ENDPOINTS.vehicles.location(id), {
      coordinates: location,
      timestamp: new Date().toISOString(),
    });
  }

  // Analytics methods
  async getDashboardData() {
    return this.request("GET", ENDPOINTS.analytics.dashboard);
  }

  async getPerformanceData(params?: {
    startDate?: string;
    endDate?: string;
    driverId?: string;
  }) {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, String(value));
        }
      });
    }

    const endpoint = `${ENDPOINTS.analytics.performance}?${queryParams.toString()}`;
    return this.request("GET", endpoint);
  }

  // File upload methods
  async uploadFile(
    endpoint: string,
    file: {
      uri: string;
      type: string;
      name: string;
    },
    additionalData?: Record<string, any>,
  ) {
    const formData = new FormData();
    formData.append("file", file as any);

    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, String(value));
      });
    }

    const url = API_BASE_URL + endpoint;
    logApiCall("POST", url, { file: file.name });

    const response = await fetch(url, {
      method: "POST",
      headers: getMultipartHeaders(this.authToken || undefined),
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        ApiErrorType.SERVER_ERROR,
        errorData.error || "Upload failed",
        response.status,
        errorData,
      );
    }

    const result = await response.json();
    logApiResponse(url, result);
    return result;
  }
}

// Export singleton instance
export const apiService = new ApiService();
export default apiService;
