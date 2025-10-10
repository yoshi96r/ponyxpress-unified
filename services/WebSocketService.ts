/**
 * Real-time WebSocket Service for Pony-Xpress Logistics
 * Handles live updates for location tracking, delivery status, and notifications
 */

import { io, Socket } from "socket.io-client";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { WEBSOCKET_URL, WEBSOCKET_EVENTS } from "../config/api";

export interface LocationUpdate {
  driverId: string;
  location: { lat: number; lng: number };
  timestamp: string;
  speed?: number;
  heading?: number;
}

export interface DeliveryUpdate {
  deliveryId: string;
  packageId: string;
  status: string;
  timestamp: string;
  location?: { lat: number; lng: number };
  notes?: string;
}

export interface RouteUpdate {
  routeId: string;
  driverId: string;
  status: string;
  currentStop?: number;
  estimatedCompletion?: string;
}

class WebSocketService {
  private socket: Socket | null = null;
  private isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000; // Start with 1 second
  private currentUserId: string | null = null;

  // Event listeners
  private locationListeners: ((data: LocationUpdate) => void)[] = [];
  private deliveryListeners: ((data: DeliveryUpdate) => void)[] = [];
  private routeListeners: ((data: RouteUpdate) => void)[] = [];
  private connectionListeners: ((connected: boolean) => void)[] = [];

  constructor() {
    this.loadUserData();
  }

  private async loadUserData() {
    try {
      const userData = await AsyncStorage.getItem("user_data");
      if (userData) {
        const user = JSON.parse(userData);
        this.currentUserId = user.id;
      }
    } catch (error) {
      console.error("Failed to load user data for WebSocket:", error);
    }
  }

  // Connection management
  async connect() {
    if (this.socket?.connected) {
      console.log("WebSocket already connected");
      return;
    }

    try {
      const token = await AsyncStorage.getItem("auth_token");
      if (!token) {
        console.warn("No auth token found, cannot connect to WebSocket");
        return;
      }

      console.log("Connecting to WebSocket:", WEBSOCKET_URL);

      this.socket = io(WEBSOCKET_URL, {
        auth: {
          token,
        },
        transports: ["websocket"],
        timeout: 10000,
        reconnection: true,
        reconnectionAttempts: this.maxReconnectAttempts,
        reconnectionDelay: this.reconnectDelay,
      });

      this.setupEventListeners();
    } catch (error) {
      console.error("Failed to connect to WebSocket:", error);
    }
  }

  disconnect() {
    if (this.socket) {
      console.log("Disconnecting from WebSocket");
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.notifyConnectionListeners(false);
    }
  }

  private setupEventListeners() {
    if (!this.socket) return;

    // Connection events
    this.socket.on("connect", () => {
      console.log("✅ WebSocket connected");
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.notifyConnectionListeners(true);

      // Join driver room if user is a driver
      if (this.currentUserId) {
        this.socket?.emit(
          WEBSOCKET_EVENTS.JOIN_DRIVER_ROOM,
          this.currentUserId,
        );
      }
    });

    this.socket.on("disconnect", (reason) => {
      console.log("❌ WebSocket disconnected:", reason);
      this.isConnected = false;
      this.notifyConnectionListeners(false);
    });

    this.socket.on("connect_error", (error) => {
      console.error("WebSocket connection error:", error);
      this.reconnectAttempts++;

      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        // Check if we're in simulator mode and suppress the error
        try {
          const SimulatorModeService = require('./SimulatorModeService').default;
          const simulator = SimulatorModeService.getInstance();
          const state = simulator.getState();

          if (state.isActive && state.config.SIMULATOR_MODE) {
            console.log('🔌 [MOCK-WEBSOCKET] Suppressing WebSocket reconnection error - simulator mode active');
            return;
          }
        } catch (simulatorError) {
          // If simulator check fails, log the original error
        }

        console.error("Max reconnection attempts reached");
      }
    });

    // Business logic events
    this.socket.on(WEBSOCKET_EVENTS.DRIVER_LOCATION, (data: LocationUpdate) => {
      console.log("📍 Driver location update:", data);
      this.notifyLocationListeners(data);
    });

    this.socket.on(
      WEBSOCKET_EVENTS.DELIVERY_STATUS_UPDATE,
      (data: DeliveryUpdate) => {
        console.log("📦 Delivery status update:", data);
        this.notifyDeliveryListeners(data);
      },
    );

    this.socket.on(WEBSOCKET_EVENTS.ROUTE_UPDATE, (data: RouteUpdate) => {
      console.log("🗺️ Route update:", data);
      this.notifyRouteListeners(data);
    });

    this.socket.on(WEBSOCKET_EVENTS.PACKAGE_UPDATE, (data: any) => {
      console.log("📋 Package update:", data);
      // Handle package updates (status changes, new packages, etc.)
    });
  }

  // Send location update
  sendLocationUpdate(
    location: { lat: number; lng: number },
    additionalData?: any,
  ) {
    if (!this.socket?.connected || !this.currentUserId) {
      console.warn("Cannot send location update: not connected or no user ID");
      return;
    }

    const locationData: LocationUpdate = {
      driverId: this.currentUserId,
      location,
      timestamp: new Date().toISOString(),
      ...additionalData,
    };

    this.socket.emit(WEBSOCKET_EVENTS.LOCATION_UPDATE, locationData);
    console.log("📍 Sent location update:", locationData);
  }

  // Send delivery status update
  sendDeliveryUpdate(
    deliveryId: string,
    packageId: string,
    status: string,
    additionalData?: any,
  ) {
    if (!this.socket?.connected) {
      console.warn("Cannot send delivery update: not connected");
      return;
    }

    const deliveryData: DeliveryUpdate = {
      deliveryId,
      packageId,
      status,
      timestamp: new Date().toISOString(),
      ...additionalData,
    };

    this.socket.emit(WEBSOCKET_EVENTS.DELIVERY_UPDATE, deliveryData);
    console.log("📦 Sent delivery update:", deliveryData);
  }

  // Event listener management
  onLocationUpdate(callback: (data: LocationUpdate) => void) {
    this.locationListeners.push(callback);
    return () => {
      this.locationListeners = this.locationListeners.filter(
        (cb) => cb !== callback,
      );
    };
  }

  onDeliveryUpdate(callback: (data: DeliveryUpdate) => void) {
    this.deliveryListeners.push(callback);
    return () => {
      this.deliveryListeners = this.deliveryListeners.filter(
        (cb) => cb !== callback,
      );
    };
  }

  onRouteUpdate(callback: (data: RouteUpdate) => void) {
    this.routeListeners.push(callback);
    return () => {
      this.routeListeners = this.routeListeners.filter((cb) => cb !== callback);
    };
  }

  onConnectionChange(callback: (connected: boolean) => void) {
    this.connectionListeners.push(callback);
    return () => {
      this.connectionListeners = this.connectionListeners.filter(
        (cb) => cb !== callback,
      );
    };
  }

  // Notification methods
  private notifyLocationListeners(data: LocationUpdate) {
    this.locationListeners.forEach((callback) => {
      try {
        callback(data);
      } catch (error) {
        console.error("Error in location listener:", error);
      }
    });
  }

  private notifyDeliveryListeners(data: DeliveryUpdate) {
    this.deliveryListeners.forEach((callback) => {
      try {
        callback(data);
      } catch (error) {
        console.error("Error in delivery listener:", error);
      }
    });
  }

  private notifyRouteListeners(data: RouteUpdate) {
    this.routeListeners.forEach((callback) => {
      try {
        callback(data);
      } catch (error) {
        console.error("Error in route listener:", error);
      }
    });
  }

  private notifyConnectionListeners(connected: boolean) {
    this.connectionListeners.forEach((callback) => {
      try {
        callback(connected);
      } catch (error) {
        console.error("Error in connection listener:", error);
      }
    });
  }

  // Utility methods
  isSocketConnected(): boolean {
    return this.isConnected && this.socket?.connected === true;
  }

  getConnectionStatus(): "connected" | "connecting" | "disconnected" {
    if (this.isConnected && this.socket?.connected) {
      return "connected";
    } else if (this.socket && !this.socket.connected) {
      return "connecting";
    } else {
      return "disconnected";
    }
  }

  // Listen for vehicle location updates
  onVehicleLocationUpdate(
    callback: (data: {
      vehicleId: string;
      vehicleNumber: string;
      location: { lat: number; lng: number };
      timestamp: string;
    }) => void,
  ) {
    if (!this.socket) return () => {};

    this.socket.on("vehicle-location-update", callback);
    return () => {
      if (this.socket) {
        this.socket.off("vehicle-location-update", callback);
      }
    };
  }

  // Cleanup
  destroy() {
    this.disconnect();
    this.locationListeners = [];
    this.deliveryListeners = [];
    this.routeListeners = [];
    this.connectionListeners = [];
  }
}

// Export singleton instance
export const webSocketService = new WebSocketService();
export default webSocketService;
