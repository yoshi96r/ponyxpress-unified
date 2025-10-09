/**
 * Multi-Server Configuration for Unified App
 * Supports both USPS (PonyXpress) and FairFlow platforms
 */

import { Platform } from "react-native";

export interface ServerConfig {
  id: string;
  name: string;
  displayName: string;
  description: string;
  logo: string;
  color: string;
  baseUrl: {
    production: string;
    development: string;
  };
  websocketUrl: {
    production: string;
    development: string;
  };
  features: string[];
  loginFields: {
    primary: {
      key: string;
      label: string;
      placeholder: string;
      type: "email" | "text";
    };
    secondary: {
      key: string;
      label: string;
      placeholder: string;
      type: "password";
    };
  };
}

// Environment detection
const isDevelopment = __DEV__;

// Get development IP address
const getDevelopmentIP = () => {
  // For web platform, always use localhost
  if (Platform.OS === "web") {
    return "localhost";
  }

  // Try to get the IP from Expo's environment if available
  // @ts-ignore
  const expoIP = global.__DEV__ && global.location?.hostname;
  if (expoIP && expoIP !== "localhost") {
    return expoIP;
  }

  // Try to get from Expo Constants if available
  try {
    // @ts-ignore
    const Constants = require('expo-constants').default;
    if (Constants.manifest?.debuggerHost) {
      const ip = Constants.manifest.debuggerHost.split(':')[0];
      if (ip && ip !== 'localhost' && ip !== '127.0.0.1') {
        return ip;
      }
    }
  } catch (e) {
    // Constants not available, continue with fallback
  }

  // For React Native mobile apps, try common development IPs
  if (Platform.OS === "android") {
    return "10.0.2.2"; // Android emulator host IP
  } else if (Platform.OS === "ios") {
    return "localhost"; // iOS simulator can use localhost
  }

  // Default fallback
  return "localhost";
};

// Server configurations
export const SERVER_CONFIGS: Record<string, ServerConfig> = {
  usps: {
    id: "usps",
    name: "usps",
    displayName: "USPS PonyXpress",
    description: "United States Postal Service Delivery Management",
    logo: "📮",
    color: "#003F87",
    baseUrl: {
      production: "https://api.ponyxpress.com/api",
      development:
        Platform.OS === "web"
          ? "http://localhost:3002/api"
          : `http://${getDevelopmentIP()}:3002/api`,
    },
    websocketUrl: {
      production: "https://api.ponyxpress.com",
      development:
        Platform.OS === "web"
          ? "http://localhost:3002"
          : `http://${getDevelopmentIP()}:3002`,
    },
    features: [
      "Package Delivery",
      "Route Optimization",
      "Real-time Tracking",
      "Digital Signatures",
      "Performance Analytics",
      "Fleet Management",
    ],
    loginFields: {
      primary: {
        key: "employeeId",
        label: "Employee ID",
        placeholder: "Enter your Employee ID",
        type: "text",
      },
      secondary: {
        key: "password",
        label: "Password",
        placeholder: "Enter your password",
        type: "password",
      },
    },
  },

  fairflow: {
    id: "fairflow",
    name: "fairflow",
    displayName: "FairFlow Platform",
    description: "Complete AI-Powered Logistics & Rideshare Solution",
    logo: "🚀",
    color: "#4CAF50",
    baseUrl: {
      production: "https://api.fairflow.com/api",
      development:
        Platform.OS === "web"
          ? "http://localhost:3003/api"
          : `http://${getDevelopmentIP()}:3003/api`,
    },
    websocketUrl: {
      production: "https://api.fairflow.com",
      development:
        Platform.OS === "web"
          ? "http://localhost:3003"
          : `http://${getDevelopmentIP()}:3003`,
    },
    features: [
      "AI-Powered Analytics",
      "Rideshare Platform",
      "Logistics Management",
      "Computer Vision",
      "Natural Language Processing",
      "Autonomous Decision Engine",
      "Blockchain Integration",
      "Multi-Tenant Architecture",
    ],
    loginFields: {
      primary: {
        key: "email",
        label: "Email",
        placeholder: "Enter your email address",
        type: "email",
      },
      secondary: {
        key: "password",
        label: "Password",
        placeholder: "Enter your password",
        type: "password",
      },
    },
  },
};

// Get current server configuration
export const getCurrentServerConfig = (serverId: string): ServerConfig => {
  return SERVER_CONFIGS[serverId] || SERVER_CONFIGS.usps;
};

// Get API base URL for current server
export const getApiBaseUrl = (serverId: string): string => {
  const config = getCurrentServerConfig(serverId);
  return isDevelopment ? config.baseUrl.development : config.baseUrl.production;
};

// Get WebSocket URL for current server
export const getWebSocketUrl = (serverId: string): string => {
  const config = getCurrentServerConfig(serverId);
  return isDevelopment
    ? config.websocketUrl.development
    : config.websocketUrl.production;
};

// Server detection based on credentials
export const detectServerFromCredentials = async (
  credentials: any,
): Promise<string> => {
  // Try to determine which server to use based on credential format

  // If it looks like an employee ID (numbers/letters), try USPS first
  if (credentials.employeeId && /^[A-Z0-9]+$/i.test(credentials.employeeId)) {
    return "usps";
  }

  // If it's an email format, try FairFlow first
  if (
    credentials.email &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credentials.email)
  ) {
    return "fairflow";
  }

  // Default to USPS
  return "usps";
};

// Test server connectivity
export const testServerConnection = async (
  serverId: string,
): Promise<boolean> => {
  try {
    const baseUrl = getApiBaseUrl(serverId);
    const response = await fetch(`${baseUrl}/health`, {
      method: "GET",
      timeout: 5000,
    });

    return response.ok;
  } catch (error) {
    console.warn(`Server ${serverId} connection test failed:`, error);
    return false;
  }
};

// Attempt login on multiple servers
export const attemptMultiServerLogin = async (
  credentials: any,
): Promise<{
  success: boolean;
  serverId?: string;
  response?: any;
  error?: string;
}> => {
  // First, try to detect the most likely server
  const primaryServerId = await detectServerFromCredentials(credentials);
  const serverIds = [
    primaryServerId,
    ...Object.keys(SERVER_CONFIGS).filter((id) => id !== primaryServerId),
  ];

  for (const serverId of serverIds) {
    try {
      console.log(`🔍 Attempting login on ${serverId} server...`);

      const config = getCurrentServerConfig(serverId);
      const baseUrl = getApiBaseUrl(serverId);

      // Prepare login payload based on server requirements
      const loginPayload = {
        [config.loginFields.primary.key]:
          credentials[config.loginFields.primary.key] ||
          credentials.email ||
          credentials.employeeId,
        [config.loginFields.secondary.key]:
          credentials[config.loginFields.secondary.key] || credentials.password,
      };

      const response = await fetch(`${baseUrl}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginPayload),
        timeout: 10000,
      });

      if (response.ok) {
        const data = await response.json();
        console.log(`✅ Login successful on ${serverId} server`);

        return {
          success: true,
          serverId,
          response: data,
        };
      } else {
        console.log(
          `❌ Login failed on ${serverId} server: ${response.status}`,
        );
      }
    } catch (error) {
      console.log(`❌ Login error on ${serverId} server:`, error);
    }
  }

  return {
    success: false,
    error: "Login failed on all servers. Please check your credentials.",
  };
};

// Storage keys for server preferences
export const STORAGE_KEYS = {
  CURRENT_SERVER: "current_server",
  SERVER_PREFERENCE: "server_preference",
  LAST_SUCCESSFUL_SERVER: "last_successful_server",
};

// Default server endpoints (same structure for both servers)
export const getEndpoints = (serverId: string) => {
  const baseUrl = getApiBaseUrl(serverId);

  return {
    // Authentication
    auth: {
      login: "/auth/login",
      register: "/auth/register",
      logout: "/auth/logout",
      me: "/auth/me",
      refresh: "/auth/refresh",
    },

    // User Management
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
    },

    // Analytics
    analytics: {
      dashboard: "/analytics/dashboard",
      performance: "/analytics/performance",
    },

    // Health check
    health: "/health",
  };
};
