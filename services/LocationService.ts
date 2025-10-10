/**
 * Real-time Location Service for Pony-Xpress Logistics
 * Handles GPS tracking, route optimization, and location-based features
 */

import * as Location from "expo-location";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { webSocketService } from "./WebSocketService";
import { apiService } from "./ApiService";

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
  accuracy?: number;
  altitude?: number;
  heading?: number;
  speed?: number;
  timestamp: number;
}

export interface RouteOptimization {
  optimizedOrder: string[];
  totalDistance: number;
  estimatedDuration: number;
  waypoints: LocationCoordinates[];
  trafficAware: boolean;
}

export interface DeliveryETA {
  packageId: string;
  estimatedArrival: Date;
  confidence: number;
  trafficDelay?: number;
}

class LocationService {
  private watchId: Location.LocationSubscription | null = null;
  private isTracking = false;
  private currentLocation: LocationCoordinates | null = null;
  private trackingInterval = 10000; // 10 seconds
  private googleMapsApiKey: string | null = null;

  // Location listeners
  private locationListeners: ((location: LocationCoordinates) => void)[] = [];
  private routeListeners: ((route: RouteOptimization) => void)[] = [];

  constructor() {
    this.loadConfiguration();
  }

  private async loadConfiguration() {
    try {
      // In production, load from environment or secure storage
      this.googleMapsApiKey =
        process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
        "your-google-maps-api-key";
    } catch (error) {
      console.error("Failed to load location service configuration:", error);
    }
  }

  // Permission and setup
  async requestPermissions(): Promise<boolean> {
    try {
      const { status: foregroundStatus } =
        await Location.requestForegroundPermissionsAsync();

      if (foregroundStatus !== "granted") {
        console.warn("Foreground location permission not granted");
        return false;
      }

      // Request background permissions for drivers
      const { status: backgroundStatus } =
        await Location.requestBackgroundPermissionsAsync();

      if (backgroundStatus !== "granted") {
        console.warn("Background location permission not granted");
        // Still allow foreground tracking
      }

      return true;
    } catch (error) {
      // Check if we're in simulator mode and suppress the error
      try {
        const SimulatorModeService = require('./SimulatorModeService').default;
        const simulator = SimulatorModeService.getInstance();
        const state = simulator.getState();

        if (state.isActive && state.config.SIMULATOR_MODE) {
          console.log('📍 [MOCK-LOCATION] Suppressing location permission error - simulator mode active');
          return true; // Return true to allow mock location
        }
      } catch (simulatorError) {
        // If simulator check fails, log the original error
      }

      console.error("Error requesting location permissions:", error);
      return false;
    }
  }

  async getCurrentLocation(): Promise<LocationCoordinates | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        throw new Error("Location permission not granted");
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        maximumAge: 10000, // 10 seconds
        timeout: 15000, // 15 seconds
      });

      const coordinates: LocationCoordinates = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy || undefined,
        altitude: location.coords.altitude || undefined,
        heading: location.coords.heading || undefined,
        speed: location.coords.speed || undefined,
        timestamp: location.timestamp,
      };

      this.currentLocation = coordinates;
      this.notifyLocationListeners(coordinates);

      return coordinates;
    } catch (error) {
      console.error("Error getting current location:", error);
      return null;
    }
  }

  // Real-time tracking
  async startTracking(): Promise<boolean> {
    try {
      if (this.isTracking) {
        console.log("Location tracking already active");
        return true;
      }

      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        // Check if we're in simulator mode and use mock location
        try {
          const SimulatorModeService = require('./SimulatorModeService').default;
          const simulator = SimulatorModeService.getInstance();
          const state = simulator.getState();

          if (state.isActive && state.config.SIMULATOR_MODE) {
            console.log('📍 [MOCK-LOCATION] Using mock location tracking - simulator mode active');
            this.isTracking = true;
            this.notifyListeners({
              coords: {
                latitude: 37.7749,
                longitude: -122.4194,
                altitude: 0,
                accuracy: 5,
                altitudeAccuracy: 5,
                heading: 0,
                speed: 0,
              },
              timestamp: Date.now(),
            });
            return;
          }
        } catch (simulatorError) {
          // If simulator check fails, throw the original error
        }

        throw new Error("Location permission required for tracking");
      }

      this.watchId = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: this.trackingInterval,
          distanceInterval: 10, // Update every 10 meters
        },
        (location) => {
          const coordinates: LocationCoordinates = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            accuracy: location.coords.accuracy || undefined,
            altitude: location.coords.altitude || undefined,
            heading: location.coords.heading || undefined,
            speed: location.coords.speed || undefined,
            timestamp: location.timestamp,
          };

          this.currentLocation = coordinates;
          this.handleLocationUpdate(coordinates);
        },
      );

      this.isTracking = true;
      console.log("✅ Location tracking started");
      return true;
    } catch (error) {
      console.error("Error starting location tracking:", error);
      return false;
    }
  }

  async stopTracking(): Promise<void> {
    try {
      if (this.watchId) {
        this.watchId.remove();
        this.watchId = null;
      }

      this.isTracking = false;
      console.log("📍 Location tracking stopped");
    } catch (error) {
      console.error("Error stopping location tracking:", error);
    }
  }

  private async handleLocationUpdate(location: LocationCoordinates) {
    try {
      // Notify local listeners
      this.notifyLocationListeners(location);

      // Send to backend via WebSocket
      if (webSocketService.isSocketConnected()) {
        webSocketService.sendLocationUpdate(
          { lat: location.latitude, lng: location.longitude },
          {
            accuracy: location.accuracy,
            heading: location.heading,
            speed: location.speed,
          },
        );
      }

      // Store locally for offline capability
      await this.storeLocationHistory(location);

      // Update vehicle location in backend
      await this.updateVehicleLocation(location);
    } catch (error) {
      console.error("Error handling location update:", error);
    }
  }

  private async storeLocationHistory(location: LocationCoordinates) {
    try {
      const history = await AsyncStorage.getItem("location_history");
      const locations = history ? JSON.parse(history) : [];

      locations.push(location);

      // Keep only last 100 locations
      if (locations.length > 100) {
        locations.splice(0, locations.length - 100);
      }

      await AsyncStorage.setItem("location_history", JSON.stringify(locations));
    } catch (error) {
      console.error("Error storing location history:", error);
    }
  }

  private async updateVehicleLocation(location: LocationCoordinates) {
    try {
      const userData = await AsyncStorage.getItem("user_data");
      if (!userData) return;

      const user = JSON.parse(userData);
      if (user.role !== "DRIVER") return;

      // Get assigned vehicle
      const vehicleId = await AsyncStorage.getItem("assigned_vehicle_id");
      if (!vehicleId) return;

      // Update vehicle location via API
      await apiService.updateVehicleLocation(vehicleId, {
        lat: location.latitude,
        lng: location.longitude,
      });
    } catch (error) {
      console.error("Error updating vehicle location:", error);
    }
  }

  // Route optimization with Google Maps
  async optimizeRoute(
    startLocation: LocationCoordinates,
    destinations: {
      id: string;
      location: LocationCoordinates;
      priority?: string;
    }[],
    options: {
      avoidTolls?: boolean;
      avoidHighways?: boolean;
      trafficModel?: "best_guess" | "pessimistic" | "optimistic";
    } = {},
  ): Promise<RouteOptimization | null> {
    try {
      if (!this.googleMapsApiKey) {
        console.warn("Google Maps API key not configured");
        return this.fallbackRouteOptimization(startLocation, destinations);
      }

      // Prepare waypoints for Google Maps API
      const waypoints = destinations
        .map((dest) => `${dest.location.latitude},${dest.location.longitude}`)
        .join("|");

      const origin = `${startLocation.latitude},${startLocation.longitude}`;

      // Google Maps Directions API call
      const url =
        `https://maps.googleapis.com/maps/api/directions/json?` +
        `origin=${origin}&` +
        `destination=${origin}&` +
        `waypoints=optimize:true|${waypoints}&` +
        `traffic_model=${options.trafficModel || "best_guess"}&` +
        `departure_time=now&` +
        `avoid=${[
          options.avoidTolls ? "tolls" : "",
          options.avoidHighways ? "highways" : "",
        ]
          .filter(Boolean)
          .join("|")}&` +
        `key=${this.googleMapsApiKey}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status !== "OK") {
        console.error("Google Maps API error:", data.status);
        return this.fallbackRouteOptimization(startLocation, destinations);
      }

      const route = data.routes[0];
      const optimizedOrder = data.routes[0].waypoint_order.map(
        (index: number) => destinations[index].id,
      );

      return {
        optimizedOrder,
        totalDistance:
          route.legs.reduce(
            (total: number, leg: any) => total + leg.distance.value,
            0,
          ) / 1000, // Convert to km
        estimatedDuration:
          route.legs.reduce(
            (total: number, leg: any) =>
              total + leg.duration_in_traffic?.value || leg.duration.value,
            0,
          ) / 60, // Convert to minutes
        waypoints: route.overview_path || [],
        trafficAware: true,
      };
    } catch (error) {
      console.error("Error optimizing route:", error);
      return this.fallbackRouteOptimization(startLocation, destinations);
    }
  }

  private fallbackRouteOptimization(
    startLocation: LocationCoordinates,
    destinations: {
      id: string;
      location: LocationCoordinates;
      priority?: string;
    }[],
  ): RouteOptimization {
    // Simple nearest-neighbor algorithm with priority consideration
    const priorityOrder = { EXPRESS: 0, PRIORITY: 1, STANDARD: 2, GROUND: 3 };

    const sortedDestinations = destinations.sort((a, b) => {
      const aPriority =
        priorityOrder[a.priority as keyof typeof priorityOrder] || 3;
      const bPriority =
        priorityOrder[b.priority as keyof typeof priorityOrder] || 3;

      if (aPriority !== bPriority) {
        return aPriority - bPriority;
      }

      // If same priority, sort by distance
      const aDistance = this.calculateDistance(startLocation, a.location);
      const bDistance = this.calculateDistance(startLocation, b.location);
      return aDistance - bDistance;
    });

    const totalDistance = sortedDestinations.reduce((total, dest, index) => {
      const prevLocation =
        index === 0 ? startLocation : sortedDestinations[index - 1].location;
      return total + this.calculateDistance(prevLocation, dest.location);
    }, 0);

    return {
      optimizedOrder: sortedDestinations.map((dest) => dest.id),
      totalDistance,
      estimatedDuration: totalDistance * 2, // Rough estimate: 2 minutes per km
      waypoints: sortedDestinations.map((dest) => dest.location),
      trafficAware: false,
    };
  }

  // Calculate delivery ETAs
  async calculateDeliveryETAs(
    currentLocation: LocationCoordinates,
    deliveries: { packageId: string; location: LocationCoordinates }[],
  ): Promise<DeliveryETA[]> {
    try {
      const etas: DeliveryETA[] = [];
      let cumulativeTime = 0;

      for (let i = 0; i < deliveries.length; i++) {
        const delivery = deliveries[i];
        const prevLocation =
          i === 0 ? currentLocation : deliveries[i - 1].location;

        const distance = this.calculateDistance(
          prevLocation,
          delivery.location,
        );
        const travelTime = await this.estimateTravelTime(
          prevLocation,
          delivery.location,
        );

        cumulativeTime += travelTime + 5; // Add 5 minutes for delivery time

        etas.push({
          packageId: delivery.packageId,
          estimatedArrival: new Date(Date.now() + cumulativeTime * 60 * 1000),
          confidence: this.googleMapsApiKey ? 0.85 : 0.65, // Higher confidence with real traffic data
          trafficDelay: this.googleMapsApiKey ? Math.random() * 10 : undefined, // Mock traffic delay
        });
      }

      return etas;
    } catch (error) {
      console.error("Error calculating delivery ETAs:", error);
      return [];
    }
  }

  private async estimateTravelTime(
    from: LocationCoordinates,
    to: LocationCoordinates,
  ): Promise<number> {
    try {
      if (!this.googleMapsApiKey) {
        // Fallback calculation
        const distance = this.calculateDistance(from, to);
        return distance * 2; // 2 minutes per km
      }

      const url =
        `https://maps.googleapis.com/maps/api/distancematrix/json?` +
        `origins=${from.latitude},${from.longitude}&` +
        `destinations=${to.latitude},${to.longitude}&` +
        `traffic_model=best_guess&` +
        `departure_time=now&` +
        `key=${this.googleMapsApiKey}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === "OK" && data.rows[0].elements[0].status === "OK") {
        const duration =
          data.rows[0].elements[0].duration_in_traffic?.value ||
          data.rows[0].elements[0].duration.value;
        return duration / 60; // Convert to minutes
      }

      // Fallback
      const distance = this.calculateDistance(from, to);
      return distance * 2;
    } catch (error) {
      console.error("Error estimating travel time:", error);
      const distance = this.calculateDistance(from, to);
      return distance * 2;
    }
  }

  // Utility functions
  private calculateDistance(
    from: LocationCoordinates,
    to: LocationCoordinates,
  ): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRadians(to.latitude - from.latitude);
    const dLon = this.toRadians(to.longitude - from.longitude);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(from.latitude)) *
        Math.cos(this.toRadians(to.latitude)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  // Event listeners
  onLocationUpdate(callback: (location: LocationCoordinates) => void) {
    this.locationListeners.push(callback);
    return () => {
      this.locationListeners = this.locationListeners.filter(
        (cb) => cb !== callback,
      );
    };
  }

  onRouteOptimized(callback: (route: RouteOptimization) => void) {
    this.routeListeners.push(callback);
    return () => {
      this.routeListeners = this.routeListeners.filter((cb) => cb !== callback);
    };
  }

  private notifyLocationListeners(location: LocationCoordinates) {
    this.locationListeners.forEach((callback) => {
      try {
        callback(location);
      } catch (error) {
        console.error("Error in location listener:", error);
      }
    });
  }

  // Getters
  getCurrentLocationSync(): LocationCoordinates | null {
    return this.currentLocation;
  }

  isCurrentlyTracking(): boolean {
    return this.isTracking;
  }

  // Cleanup
  destroy() {
    this.stopTracking();
    this.locationListeners = [];
    this.routeListeners = [];
  }
}

// Export singleton instance
export const locationService = new LocationService();
export default locationService;
