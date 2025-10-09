/**
 * Multi-Server API Service
 * Handles API calls to both USPS (PonyXpress) and FairFlow servers
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  SERVER_CONFIGS,
  getCurrentServerConfig,
  getApiBaseUrl,
  getWebSocketUrl,
  getEndpoints,
  attemptMultiServerLogin,
  STORAGE_KEYS,
  ServerConfig,
} from "../config/servers";

export interface LoginCredentials {
  email?: string;
  employeeId?: string;
  password: string;
}

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
  success?: boolean;
}

class MultiServerApiService {
  private currentServerId: string = "usps";
  private authToken: string | null = null;
  private serverConfig: ServerConfig;

  constructor() {
    this.serverConfig = getCurrentServerConfig(this.currentServerId);
    this.loadStoredConfiguration();
  }

  // Load stored server configuration and auth token
  private async loadStoredConfiguration() {
    try {
      const [storedServerId, storedToken] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.CURRENT_SERVER),
        AsyncStorage.getItem("auth_token"),
      ]);

      if (storedServerId && SERVER_CONFIGS[storedServerId]) {
        this.currentServerId = storedServerId;
        this.serverConfig = getCurrentServerConfig(storedServerId);
      }

      if (storedToken) {
        this.authToken = storedToken;
      }
    } catch (error) {
      console.error("Failed to load stored configuration:", error);
    }
  }

  // Switch to a different server
  public async switchServer(serverId: string) {
    if (!SERVER_CONFIGS[serverId]) {
      throw new Error(`Invalid server ID: ${serverId}`);
    }

    this.currentServerId = serverId;
    this.serverConfig = getCurrentServerConfig(serverId);

    // Store the new server preference
    await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_SERVER, serverId);

    console.log(`🔄 Switched to ${this.serverConfig.displayName} server`);
  }

  // Get current server info
  public getCurrentServer(): { id: string; config: ServerConfig } {
    return {
      id: this.currentServerId,
      config: this.serverConfig,
    };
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

  // Get auth headers
  private getAuthHeaders() {
    return {
      "Content-Type": "application/json",
      ...(this.authToken && { Authorization: `Bearer ${this.authToken}` }),
    };
  }

  // Generic request method
  private async request<T = any>(
    method: string,
    endpoint: string,
    data?: any,
    customHeaders?: Record<string, string>,
  ): Promise<T> {
    const baseUrl = getApiBaseUrl(this.currentServerId);
    const url = `${baseUrl}${endpoint}`;

    const headers = {
      ...this.getAuthHeaders(),
      ...customHeaders,
    };

    console.log(
      `🌐 ${method.toUpperCase()} ${this.serverConfig.displayName}: ${endpoint}`,
    );

    try {
      const response = await fetch(url, {
        method,
        headers,
        ...(data && { body: JSON.stringify(data) }),
        timeout: 10000,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message ||
            `HTTP ${response.status}: ${response.statusText}`,
        );
      }

      const responseData = await response.json();
      console.log(`✅ ${this.serverConfig.displayName} API Success:`, endpoint);

      return responseData;
    } catch (error: any) {
      console.error(
        `❌ ${this.serverConfig.displayName} API Error:`,
        endpoint,
        error,
      );
      throw error;
    }
  }

  // Authentication methods
  public async login(credentials: LoginCredentials): Promise<{
    success: boolean;
    serverId?: string;
    token?: string;
    user?: any;
    error?: string;
  }> {
    try {
      // Attempt multi-server login
      const result = await attemptMultiServerLogin(credentials);

      if (result.success && result.serverId && result.response) {
        // Switch to the successful server
        await this.switchServer(result.serverId);

        // Store auth token
        const token = result.response.token || result.response.data?.token;
        if (token) {
          this.setAuthToken(token);
        }

        // Store last successful server
        await AsyncStorage.setItem(
          STORAGE_KEYS.LAST_SUCCESSFUL_SERVER,
          result.serverId,
        );

        return {
          success: true,
          serverId: result.serverId,
          token,
          user:
            result.response.user ||
            result.response.data?.user ||
            result.response.data,
        };
      } else {
        return {
          success: false,
          error: result.error || "Login failed on all servers",
        };
      }
    } catch (error: any) {
      return {
        success: false,
        error: error.message || "Login failed",
      };
    }
  }

  public async logout(): Promise<void> {
    try {
      const endpoints = getEndpoints(this.currentServerId);
      await this.request("POST", endpoints.auth.logout);
    } catch (error) {
      console.warn("Logout request failed:", error);
    } finally {
      this.setAuthToken(null);
    }
  }

  public async getCurrentUser(): Promise<any> {
    const endpoints = getEndpoints(this.currentServerId);
    return this.request("GET", endpoints.auth.me);
  }

  // Package management
  public async getPackages(params?: any): Promise<any> {
    const endpoints = getEndpoints(this.currentServerId);
    const queryString = params
      ? `?${new URLSearchParams(params).toString()}`
      : "";
    return this.request("GET", `${endpoints.packages.list}${queryString}`);
  }

  public async getPackage(id: string): Promise<any> {
    const endpoints = getEndpoints(this.currentServerId);
    return this.request("GET", endpoints.packages.get(id));
  }

  public async updatePackage(id: string, data: any): Promise<any> {
    const endpoints = getEndpoints(this.currentServerId);
    return this.request("PUT", endpoints.packages.update(id), data);
  }

  // Route management
  public async getRoutes(): Promise<any> {
    // Note: FairFlow might have different route endpoints
    if (this.currentServerId === "fairflow") {
      return this.request("GET", "/routes");
    } else {
      return this.request("GET", "/routes");
    }
  }

  // Analytics
  public async getDashboardAnalytics(): Promise<any> {
    const endpoints = getEndpoints(this.currentServerId);
    return this.request("GET", endpoints.analytics.dashboard);
  }

  public async getPerformanceAnalytics(): Promise<any> {
    const endpoints = getEndpoints(this.currentServerId);
    return this.request("GET", endpoints.analytics.performance);
  }

  // Server-specific features
  public async getFairFlowFeatures(): Promise<any> {
    if (this.currentServerId !== "fairflow") {
      throw new Error("FairFlow features only available on FairFlow server");
    }

    return this.request("GET", "/ai/features");
  }

  public async getUSPSDeliveries(): Promise<any> {
    if (this.currentServerId !== "usps") {
      throw new Error("USPS deliveries only available on USPS server");
    }

    return this.request("GET", "/deliveries");
  }

  // Health check
  public async checkHealth(): Promise<boolean> {
    try {
      const endpoints = getEndpoints(this.currentServerId);
      await this.request("GET", endpoints.health);
      return true;
    } catch (error) {
      return false;
    }
  }

  // Get available servers
  public getAvailableServers(): { id: string; config: ServerConfig }[] {
    return Object.entries(SERVER_CONFIGS).map(([id, config]) => ({
      id,
      config,
    }));
  }

  // Test connection to a specific server
  public async testServerConnection(serverId: string): Promise<boolean> {
    const originalServerId = this.currentServerId;

    try {
      await this.switchServer(serverId);
      const isHealthy = await this.checkHealth();
      return isHealthy;
    } catch (error) {
      return false;
    } finally {
      // Switch back to original server
      await this.switchServer(originalServerId);
    }
  }
}

// Export singleton instance
export const multiServerApiService = new MultiServerApiService();
export default multiServerApiService;
