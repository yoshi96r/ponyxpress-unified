/**
 * Live Tracking Screen
 * Real-time GPS tracking and route optimization for drivers
 */

import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  Alert,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

import LiveTrackingMap from "../components/LiveTrackingMap";
import { apiService } from "../services/ApiService";
import {
  locationService,
  LocationCoordinates,
  DeliveryETA,
} from "../services/LocationService";
import { webSocketService } from "../services/WebSocketService";

interface Package {
  id: string;
  trackingNumber: string;
  recipientName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  coordinates: { lat: number; lng: number };
  priority: string;
  status: string;
  specialInstructions?: string;
}

interface Route {
  id: string;
  name: string;
  driverId: string;
  vehicleId?: string;
  status: string;
  packages: Package[];
}

export default function LiveTrackingScreen() {
  const [currentRoute, setCurrentRoute] = useState<Route | null>(null);
  const [packages, setPackages] = useState<Package[]>([]);
  const [currentLocation, setCurrentLocation] =
    useState<LocationCoordinates | null>(null);
  const [deliveryETAs, setDeliveryETAs] = useState<DeliveryETA[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [assignedVehicle, setAssignedVehicle] = useState<string | null>(null);

  useEffect(() => {
    initializeScreen();
    setupWebSocketConnection();

    return () => {
      locationService.stopTracking();
    };
  }, []);

  const initializeScreen = async () => {
    try {
      setIsLoading(true);

      // Load user data
      const userData = await AsyncStorage.getItem("user_data");
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);

        // Load driver's current route
        if (parsedUser.role === "DRIVER") {
          await loadDriverRoute(parsedUser.id);
        } else {
          // For non-drivers, load all active routes
          await loadActiveRoutes();
        }
      }

      // Get assigned vehicle
      const vehicleId = await AsyncStorage.getItem("assigned_vehicle_id");
      setAssignedVehicle(vehicleId);
    } catch (error) {
      console.error("Error initializing live tracking:", error);
      Alert.alert("Error", "Failed to load tracking data");
    } finally {
      setIsLoading(false);
    }
  };

  const setupWebSocketConnection = async () => {
    try {
      // Connect to WebSocket for real-time updates
      await webSocketService.connect();

      // Listen for delivery updates
      const unsubscribeDelivery = webSocketService.onDeliveryUpdate((data) => {
        // Update package status in real-time
        setPackages((prev) =>
          prev.map((pkg) =>
            pkg.id === data.packageId ? { ...pkg, status: data.status } : pkg,
          ),
        );
      });

      // Listen for route updates
      const unsubscribeRoute = webSocketService.onRouteUpdate((data) => {
        if (currentRoute && data.routeId === currentRoute.id) {
          setCurrentRoute((prev) =>
            prev ? { ...prev, status: data.status } : null,
          );
        }
      });

      return () => {
        unsubscribeDelivery();
        unsubscribeRoute();
      };
    } catch (error) {
      console.error("Error setting up WebSocket:", error);
    }
  };

  const loadDriverRoute = async (driverId: string) => {
    try {
      const response = await apiService.getRoutes({
        driverId,
        status: "IN_PROGRESS",
        limit: 1,
      });

      if (response.routes && response.routes.length > 0) {
        const route = response.routes[0];
        setCurrentRoute(route);
        setPackages(route.packages || []);
      } else {
        // No active route, load pending packages
        await loadPendingPackages(driverId);
      }
    } catch (error) {
      console.error("Error loading driver route:", error);
      Alert.alert("Error", "Failed to load route information");
    }
  };

  const loadActiveRoutes = async () => {
    try {
      const response = await apiService.getRoutes({
        status: "IN_PROGRESS",
        limit: 10,
      });

      if (response.routes && response.routes.length > 0) {
        // For demo, show first route
        const route = response.routes[0];
        setCurrentRoute(route);
        setPackages(route.packages || []);
      }
    } catch (error) {
      console.error("Error loading active routes:", error);
    }
  };

  const loadPendingPackages = async (driverId: string) => {
    try {
      const response = await apiService.getPackages({
        status: "PENDING",
        limit: 20,
      });

      if (response.packages) {
        setPackages(response.packages);
      }
    } catch (error) {
      console.error("Error loading pending packages:", error);
    }
  };

  const handleLocationUpdate = async (location: LocationCoordinates) => {
    setCurrentLocation(location);

    // Update vehicle location if assigned
    if (assignedVehicle) {
      try {
        await apiService.updateVehicleLocation(assignedVehicle, {
          lat: location.latitude,
          lng: location.longitude,
        });
      } catch (error) {
        console.error("Error updating vehicle location:", error);
      }
    }
  };

  const handleETAUpdate = (etas: DeliveryETA[]) => {
    setDeliveryETAs(etas);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await initializeScreen();
    setRefreshing(false);
  };

  const startDeliveryRoute = async () => {
    if (!currentRoute) {
      Alert.alert("No Route", "No active route found to start");
      return;
    }

    try {
      // Update route status to in progress
      await apiService.updateRoute(currentRoute.id, { status: "IN_PROGRESS" });

      // Start location tracking
      const trackingStarted = await locationService.startTracking();

      if (trackingStarted) {
        Alert.alert(
          "Route Started",
          "Live tracking is now active. Your location will be shared with dispatch.",
          [{ text: "OK" }],
        );

        setCurrentRoute((prev) =>
          prev ? { ...prev, status: "IN_PROGRESS" } : null,
        );
      } else {
        Alert.alert("Error", "Failed to start location tracking");
      }
    } catch (error) {
      console.error("Error starting delivery route:", error);
      Alert.alert("Error", "Failed to start delivery route");
    }
  };

  const completeRoute = async () => {
    if (!currentRoute) return;

    Alert.alert(
      "Complete Route",
      "Are you sure you want to complete this route?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Complete",
          style: "default",
          onPress: async () => {
            try {
              await apiService.updateRoute(currentRoute.id, {
                status: "COMPLETED",
              });
              await locationService.stopTracking();

              Alert.alert(
                "Route Completed",
                "Route has been marked as completed and tracking stopped.",
                [
                  {
                    text: "OK",
                    onPress: () => router.back(),
                  },
                ],
              );
            } catch (error) {
              console.error("Error completing route:", error);
              Alert.alert("Error", "Failed to complete route");
            }
          },
        },
      ],
    );
  };

  const navigateToPackageDetails = (packageId: string) => {
    router.push(`/package-details/${packageId}`);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading tracking data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Route Information */}
        {currentRoute && (
          <View style={styles.routeHeader}>
            <Text style={styles.routeTitle}>{currentRoute.name}</Text>
            <Text style={styles.routeStatus}>
              Status: {currentRoute.status}
            </Text>
            <Text style={styles.packageCount}>
              {packages.length} package{packages.length !== 1 ? "s" : ""}
            </Text>
          </View>
        )}

        {/* Live Tracking Map */}
        <View style={styles.mapContainer}>
          <LiveTrackingMap
            packages={packages}
            driverId={user?.id}
            vehicleId={assignedVehicle || undefined}
            showRouteOptimization={true}
            onLocationUpdate={handleLocationUpdate}
            onETAUpdate={handleETAUpdate}
          />
        </View>

        {/* Delivery ETAs */}
        {deliveryETAs.length > 0 && (
          <View style={styles.etaSection}>
            <Text style={styles.sectionTitle}>Estimated Delivery Times</Text>
            {deliveryETAs.map((eta) => {
              const pkg = packages.find((p) => p.id === eta.packageId);
              return (
                <View key={eta.packageId} style={styles.etaItem}>
                  <View style={styles.etaInfo}>
                    <Text style={styles.etaPackage}>{pkg?.trackingNumber}</Text>
                    <Text style={styles.etaRecipient}>
                      {pkg?.recipientName}
                    </Text>
                  </View>
                  <View style={styles.etaTime}>
                    <Text style={styles.etaTimeText}>
                      {eta.estimatedArrival.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </Text>
                    <Text style={styles.etaConfidence}>
                      {Math.round(eta.confidence * 100)}% confidence
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Current Location Info */}
        {currentLocation && (
          <View style={styles.locationSection}>
            <Text style={styles.sectionTitle}>Current Location</Text>
            <Text style={styles.locationText}>
              Lat: {currentLocation.latitude.toFixed(6)}
            </Text>
            <Text style={styles.locationText}>
              Lng: {currentLocation.longitude.toFixed(6)}
            </Text>
            {currentLocation.speed && (
              <Text style={styles.locationText}>
                Speed: {(currentLocation.speed * 3.6).toFixed(1)} km/h
              </Text>
            )}
            {currentLocation.accuracy && (
              <Text style={styles.locationText}>
                Accuracy: ±{currentLocation.accuracy.toFixed(0)}m
              </Text>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    color: "#666",
  },
  routeHeader: {
    backgroundColor: "#fff",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  routeTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  routeStatus: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  packageCount: {
    fontSize: 14,
    color: "#2196F3",
    fontWeight: "600",
  },
  mapContainer: {
    height: 400,
    margin: 16,
    borderRadius: 12,
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  etaSection: {
    backgroundColor: "#fff",
    margin: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  etaItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  etaInfo: {
    flex: 1,
  },
  etaPackage: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  etaRecipient: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  etaTime: {
    alignItems: "flex-end",
  },
  etaTimeText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2196F3",
  },
  etaConfidence: {
    fontSize: 12,
    color: "#999",
    marginTop: 2,
  },
  locationSection: {
    backgroundColor: "#fff",
    margin: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  locationText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
    fontFamily: "monospace",
  },
});
