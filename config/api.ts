/**
 * API Configuration for Pony-Xpress Logistics
 * Real backend integration replacing all mock data
 */

import { Platform } from "react-native";

// Environment-based configuration
const isDevelopment = __DEV__;

// Get the appropriate base URL for the platform
const getBaseURL = () => {
  if (!isDevelopment) {
    return "https://api.ponyxpress.com/api";
  }

  // For development, use different URLs based on platform
  if (Platform.OS === "web") {
    return "http://localhost:3002/api";
  } else {
    // For mobile devices, we need to use the development machine's IP
    // This should match your computer's IP address on the local network
    // You can find this by running: ipconfig (Windows) or ifconfig (Mac/Linux)

    // Try to get the IP from Expo's environment if available
    // @ts-ignore
    const expoIP = global.__DEV__ && global.location?.hostname;
    if (expoIP && expoIP !== "localhost") {
      return `http://${expoIP}:3002/api`;
    }

    // Fallback to the detected development IP
    const developmentIP = "192.168.68.50"; // Your computer's IP address

    return `http://${developmentIP}:3002/api`;
  }
};

const getWebSocketURL = () => {
  if (!isDevelopment) {
    return "https://api.ponyxpress.com";
  }

  if (Platform.OS === "web") {
    return "http://localhost:3002";
  } else {
    // @ts-ignore
    const expoIP = global.__DEV__ && global.location?.hostname;
    if (expoIP && expoIP !== "localhost") {
      return `http://${expoIP}:3002`;
    }

    const developmentIP = "192.168.68.50"; // Your computer's IP address
    return `http://${developmentIP}:3002`;
  }
};

export const API_BASE_URL = getBaseURL();
export const WEBSOCKET_URL = getWebSocketURL();

// API Endpoints
export const ENDPOINTS = {
  // Authentication
  auth: {
    login: "/auth/login",
    register: "/auth/register",
    logout: "/auth/logout",
    me: "/auth/me",
    refresh: "/auth/refresh",
  },

  // User Management (Admin)
  users: {
    list: "/users",
    create: "/users",
    get: (id: string) => `/users/${id}`,
    update: (id: string) => `/users/${id}`,
    delete: (id: string) => `/users/${id}`,
  },

  // Package Management
  packages: {
    list: "/packages",
    create: "/packages",
    get: (id: string) => `/packages/${id}`,
    update: (id: string) => `/packages/${id}`,
    delete: (id: string) => `/packages/${id}`,
    tracking: (trackingNumber: string) =>
      `/packages/tracking/${trackingNumber}`,
    addTrackingEvent: (id: string) => `/packages/${id}/tracking-events`,
  },

  // Route Management
  routes: {
    list: "/routes",
    create: "/routes",
    get: (id: string) => `/routes/${id}`,
    update: (id: string) => `/routes/${id}`,
    delete: (id: string) => `/routes/${id}`,
    optimize: (id: string) => `/routes/${id}/optimize`,
  },

  // Delivery Management
  deliveries: {
    list: "/deliveries",
    create: "/deliveries",
    get: (id: string) => `/deliveries/${id}`,
    update: (id: string) => `/deliveries/${id}`,
    delete: (id: string) => `/deliveries/${id}`,
    addSignature: (id: string) => `/deliveries/${id}/signature`,
    addPhoto: (id: string) => `/deliveries/${id}/photo`,
  },

  // Vehicle Management
  vehicles: {
    list: "/vehicles",
    create: "/vehicles",
    get: (id: string) => `/vehicles/${id}`,
    update: (id: string) => `/vehicles/${id}`,
    delete: (id: string) => `/vehicles/${id}`,
    location: (id: string) => `/vehicles/${id}/location`,
    fuel: (id: string) => `/vehicles/${id}/fuel`,
  },

  // Analytics
  analytics: {
    dashboard: "/analytics/dashboard",
    performance: "/analytics/performance",
    user: (id: string) => `/analytics/users/${id}`,
  },

  // File Uploads
  uploads: {
    signature: "/uploads/signature",
    photo: "/uploads/photo",
    document: "/uploads/document",
  },
};

// Request timeout configuration
export const TIMEOUT_CONFIG = {
  default: 10000, // 10 seconds
  upload: 30000, // 30 seconds for file uploads
  longRunning: 60000, // 1 minute for route optimization
};

// Retry configuration
export const RETRY_CONFIG = {
  maxRetries: 3,
  retryDelay: 1000, // 1 second
  retryableStatusCodes: [408, 429, 500, 502, 503, 504],
};

// WebSocket event types
export const WEBSOCKET_EVENTS = {
  // Client to Server
  JOIN_DRIVER_ROOM: "join-driver-room",
  LOCATION_UPDATE: "location-update",
  DELIVERY_UPDATE: "delivery-update",

  // Server to Client
  DRIVER_LOCATION: "driver-location",
  DELIVERY_STATUS_UPDATE: "delivery-status-update",
  ROUTE_UPDATE: "route-update",
  PACKAGE_UPDATE: "package-update",
};

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
} as const;

// API Response Types
export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
  details?: any;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Request headers
export const getAuthHeaders = (token?: string) => ({
  "Content-Type": "application/json",
  ...(token && { Authorization: `Bearer ${token}` }),
});

export const getMultipartHeaders = (token?: string) => ({
  "Content-Type": "multipart/form-data",
  ...(token && { Authorization: `Bearer ${token}` }),
});

// Error types
export enum ApiErrorType {
  NETWORK_ERROR = "NETWORK_ERROR",
  TIMEOUT_ERROR = "TIMEOUT_ERROR",
  VALIDATION_ERROR = "VALIDATION_ERROR",
  AUTHENTICATION_ERROR = "AUTHENTICATION_ERROR",
  AUTHORIZATION_ERROR = "AUTHORIZATION_ERROR",
  NOT_FOUND_ERROR = "NOT_FOUND_ERROR",
  SERVER_ERROR = "SERVER_ERROR",
  UNKNOWN_ERROR = "UNKNOWN_ERROR",
}

export class ApiError extends Error {
  constructor(
    public type: ApiErrorType,
    public message: string,
    public statusCode?: number,
    public details?: any,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// Utility functions
export const buildURL = (endpoint: string, params?: Record<string, any>) => {
  const url = new URL(API_BASE_URL + endpoint);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
  }

  return url.toString();
};

export const isRetryableError = (statusCode?: number) => {
  return statusCode
    ? RETRY_CONFIG.retryableStatusCodes.includes(statusCode)
    : false;
};

// Development helpers
export const logApiCall = (method: string, url: string, data?: any) => {
  if (isDevelopment) {
    console.log(`🌐 API ${method.toUpperCase()}: ${url}`, data ? { data } : "");
  }
};

export const logApiResponse = (url: string, response: any, error?: any) => {
  if (isDevelopment) {
    if (error) {
      console.error(`❌ API Error: ${url}`, error);
    } else {
      console.log(`✅ API Success: ${url}`, response);
    }
  }
};
