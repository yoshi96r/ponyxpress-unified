import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Location from "expo-location";
import {
  MapPin,
  Navigation,
  Clock,
  Activity,
  Shield,
  Battery,
  Wifi,
} from "lucide-react-native";

interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
  speed?: number;
  heading?: number;
}

interface TrackingStats {
  totalDistance: number;
  averageSpeed: number;
  maxSpeed: number;
  trackingDuration: number;
  lastUpdate: Date;
}

export default function GPSTrackingScreen() {
  const insets = useSafeAreaInsets();
  const [location, setLocation] = useState<LocationData | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [trackingStats, setTrackingStats] = useState<TrackingStats>({
    totalDistance: 0,
    averageSpeed: 0,
    maxSpeed: 0,
    trackingDuration: 0,
    lastUpdate: new Date(),
  });
  const [settings, setSettings] = useState({
    highAccuracy: true,
    backgroundTracking: false,
    autoSync: true,
    batteryOptimization: true,
  });
  const [locationHistory, setLocationHistory] = useState<LocationData[]>([]);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;

    const setupTracking = async () => {
      if (isTracking) {
        subscription = (await startLocationTracking()) || null;
      } else {
        if (subscription) {
          subscription.remove();
        }
      }
    };

    setupTracking();

    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  }, [isTracking, settings.highAccuracy]);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Location permission is required for GPS tracking",
        );
        return;
      }

      if (settings.backgroundTracking) {
        const backgroundStatus =
          await Location.requestBackgroundPermissionsAsync();
        if (backgroundStatus.status !== "granted") {
          Alert.alert(
            "Background Permission",
            "Background location permission is required for continuous tracking",
          );
        }
      }
    } catch (error) {
      console.error("Error requesting location permission:", error);
    }
  };

  const startLocationTracking = async () => {
    try {
      const subscription = await Location.watchPositionAsync(
        {
          accuracy: settings.highAccuracy
            ? Location.Accuracy.BestForNavigation
            : Location.Accuracy.Balanced,
          timeInterval: 5000,
          distanceInterval: 10,
        },
        (newLocation) => {
          const locationData: LocationData = {
            latitude: newLocation.coords.latitude,
            longitude: newLocation.coords.longitude,
            accuracy: newLocation.coords.accuracy || 0,
            timestamp: newLocation.timestamp,
            speed: newLocation.coords.speed || undefined,
            heading: newLocation.coords.heading || undefined,
          };

          setLocation(locationData);
          updateLocationHistory(locationData);
          updateTrackingStats(locationData);
        },
      );

      return subscription;
    } catch (error) {
      console.error("Error starting location tracking:", error);
      Alert.alert("Error", "Failed to start GPS tracking");
    }
  };

  const updateLocationHistory = (newLocation: LocationData) => {
    setLocationHistory((prev) => {
      const updated = [...prev, newLocation];
      return updated.slice(-100);
    });
  };

  const updateTrackingStats = (newLocation: LocationData) => {
    setTrackingStats((prev) => {
      const now = new Date();
      const timeDiff = (now.getTime() - prev.lastUpdate.getTime()) / 1000;

      let newDistance = prev.totalDistance;
      let newMaxSpeed = prev.maxSpeed;

      if (locationHistory.length > 0) {
        const lastLocation = locationHistory[locationHistory.length - 1];
        const distance = calculateDistance(
          lastLocation.latitude,
          lastLocation.longitude,
          newLocation.latitude,
          newLocation.longitude,
        );
        newDistance += distance;
      }

      if (newLocation.speed && newLocation.speed > newMaxSpeed) {
        newMaxSpeed = newLocation.speed;
      }

      const newDuration = prev.trackingDuration + timeDiff;
      const newAverageSpeed =
        newDistance > 0 ? (newDistance / newDuration) * 3.6 : 0;

      return {
        totalDistance: newDistance,
        averageSpeed: newAverageSpeed,
        maxSpeed: newMaxSpeed * 3.6,
        trackingDuration: newDuration,
        lastUpdate: now,
      };
    });
  };

  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c * 1000;
  };

  const toggleTracking = () => {
    setIsTracking(!isTracking);
    if (!isTracking) {
      setLocationHistory([]);
      setTrackingStats({
        totalDistance: 0,
        averageSpeed: 0,
        maxSpeed: 0,
        trackingDuration: 0,
        lastUpdate: new Date(),
      });
    }
  };

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const formatCoordinate = (coord: number): string => {
    return coord.toFixed(6);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>GPS Tracking</Text>
          <Text style={styles.subtitle}>
            Real-time location monitoring and route tracking
          </Text>
        </View>

        <View style={styles.trackingCard}>
          <View style={styles.trackingHeader}>
            <View style={styles.statusIndicator}>
              <Activity size={20} color={isTracking ? "#28a745" : "#6c757d"} />
              <Text
                style={[
                  styles.statusText,
                  { color: isTracking ? "#28a745" : "#6c757d" },
                ]}
              >
                {isTracking ? "Tracking Active" : "Tracking Inactive"}
              </Text>
            </View>
            <TouchableOpacity
              style={[
                styles.trackingButton,
                { backgroundColor: isTracking ? "#dc3545" : "#28a745" },
              ]}
              onPress={toggleTracking}
            >
              <Text style={styles.trackingButtonText}>
                {isTracking ? "Stop" : "Start"}
              </Text>
            </TouchableOpacity>
          </View>

          {location && (
            <View style={styles.locationInfo}>
              <View style={styles.coordinateRow}>
                <MapPin size={16} color="#003F87" />
                <Text style={styles.coordinateText}>
                  {formatCoordinate(location.latitude)},{" "}
                  {formatCoordinate(location.longitude)}
                </Text>
              </View>
              <Text style={styles.accuracyText}>
                Accuracy: ±{location.accuracy?.toFixed(1)}m
              </Text>
              {location.speed && (
                <Text style={styles.speedText}>
                  Speed: {(location.speed * 3.6).toFixed(1)} km/h
                </Text>
              )}
            </View>
          )}
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Navigation size={24} color="#003F87" />
            <Text style={styles.statValue}>
              {trackingStats.totalDistance.toFixed(2)} km
            </Text>
            <Text style={styles.statLabel}>Distance</Text>
          </View>

          <View style={styles.statCard}>
            <Activity size={24} color="#003F87" />
            <Text style={styles.statValue}>
              {trackingStats.averageSpeed.toFixed(1)} km/h
            </Text>
            <Text style={styles.statLabel}>Avg Speed</Text>
          </View>

          <View style={styles.statCard}>
            <Clock size={24} color="#003F87" />
            <Text style={styles.statValue}>
              {formatDuration(trackingStats.trackingDuration)}
            </Text>
            <Text style={styles.statLabel}>Duration</Text>
          </View>

          <View style={styles.statCard}>
            <Activity size={24} color="#003F87" />
            <Text style={styles.statValue}>
              {trackingStats.maxSpeed.toFixed(1)} km/h
            </Text>
            <Text style={styles.statLabel}>Max Speed</Text>
          </View>
        </View>

        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Tracking Settings</Text>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Shield size={20} color="#003F87" />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>High Accuracy</Text>
                <Text style={styles.settingDescription}>
                  Use GPS for best accuracy (higher battery usage)
                </Text>
              </View>
            </View>
            <Switch
              value={settings.highAccuracy}
              onValueChange={(value) =>
                setSettings((prev) => ({ ...prev, highAccuracy: value }))
              }
              trackColor={{ false: "#767577", true: "#003F87" }}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Activity size={20} color="#003F87" />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>Background Tracking</Text>
                <Text style={styles.settingDescription}>
                  Continue tracking when app is in background
                </Text>
              </View>
            </View>
            <Switch
              value={settings.backgroundTracking}
              onValueChange={(value) =>
                setSettings((prev) => ({ ...prev, backgroundTracking: value }))
              }
              trackColor={{ false: "#767577", true: "#003F87" }}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Wifi size={20} color="#003F87" />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>Auto Sync</Text>
                <Text style={styles.settingDescription}>
                  Automatically sync location data to server
                </Text>
              </View>
            </View>
            <Switch
              value={settings.autoSync}
              onValueChange={(value) =>
                setSettings((prev) => ({ ...prev, autoSync: value }))
              }
              trackColor={{ false: "#767577", true: "#003F87" }}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Battery size={20} color="#003F87" />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>Battery Optimization</Text>
                <Text style={styles.settingDescription}>
                  Reduce tracking frequency to save battery
                </Text>
              </View>
            </View>
            <Switch
              value={settings.batteryOptimization}
              onValueChange={(value) =>
                setSettings((prev) => ({ ...prev, batteryOptimization: value }))
              }
              trackColor={{ false: "#767577", true: "#003F87" }}
            />
          </View>
        </View>

        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>
            Location History ({locationHistory.length} points)
          </Text>
          {locationHistory
            .slice(-5)
            .reverse()
            .map((loc, index) => (
              <View key={loc.timestamp} style={styles.historyItem}>
                <Text style={styles.historyTime}>
                  {new Date(loc.timestamp).toLocaleTimeString()}
                </Text>
                <Text style={styles.historyCoords}>
                  {formatCoordinate(loc.latitude)},{" "}
                  {formatCoordinate(loc.longitude)}
                </Text>
                <Text style={styles.historyAccuracy}>
                  ±{loc.accuracy?.toFixed(1)}m
                </Text>
              </View>
            ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#003F87",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
  },
  trackingCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  trackingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  statusIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: "600",
  },
  trackingButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  trackingButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  locationInfo: {
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 16,
  },
  coordinateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  coordinateText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#003F87",
  },
  accuracyText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  speedText: {
    fontSize: 14,
    color: "#666",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#003F87",
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
  },
  settingsSection: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#003F87",
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  settingInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  settingText: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    color: "#666",
  },
  historySection: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
  },
  historyItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  historyTime: {
    fontSize: 12,
    color: "#666",
    width: 60,
  },
  historyCoords: {
    flex: 1,
    fontSize: 12,
    color: "#333",
    marginHorizontal: 8,
  },
  historyAccuracy: {
    fontSize: 12,
    color: "#666",
    width: 60,
    textAlign: "right",
  },
});
