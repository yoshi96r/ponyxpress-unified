import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  MapPin,
  Navigation,
  Clock,
  Truck,
  Users,
  Eye,
  EyeOff,
  Wifi,
  WifiOff,
  Battery,
  Signal,
  AlertTriangle,
} from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: string;
  speed?: number;
  heading?: number;
}

interface TrackingSettings {
  locationSharing: boolean;
  realTimeUpdates: boolean;
  supervisorVisibility: boolean;
  customerUpdates: boolean;
  emergencyTracking: boolean;
}

interface DeviceStatus {
  batteryLevel: number;
  signalStrength: number;
  isOnline: boolean;
  lastUpdate: string;
}

export default function RealTimeTrackingScreen() {
  const [currentLocation, setCurrentLocation] = useState<LocationData | null>(
    null,
  );
  const [trackingSettings, setTrackingSettings] = useState<TrackingSettings>({
    locationSharing: true,
    realTimeUpdates: true,
    supervisorVisibility: true,
    customerUpdates: false,
    emergencyTracking: true,
  });
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus>({
    batteryLevel: 85,
    signalStrength: 4,
    isOnline: true,
    lastUpdate: new Date().toISOString(),
  });
  const [isTracking, setIsTracking] = useState(false);
  const [trackingHistory, setTrackingHistory] = useState<LocationData[]>([]);

  useEffect(() => {
    loadTrackingSettings();
    startLocationTracking();

    return () => {
      stopLocationTracking();
    };
  }, []);

  const loadTrackingSettings = async () => {
    try {
      const stored = await AsyncStorage.getItem("tracking-settings");
      if (stored) {
        setTrackingSettings(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Error loading tracking settings:", error);
    }
  };

  const saveTrackingSettings = async (newSettings: TrackingSettings) => {
    try {
      await AsyncStorage.setItem(
        "tracking-settings",
        JSON.stringify(newSettings),
      );
      setTrackingSettings(newSettings);
    } catch (error) {
      console.error("Error saving tracking settings:", error);
    }
  };

  const startLocationTracking = () => {
    setIsTracking(true);

    // Simulate location updates
    const interval = setInterval(() => {
      const mockLocation: LocationData = {
        latitude: 40.7128 + (Math.random() - 0.5) * 0.01,
        longitude: -74.006 + (Math.random() - 0.5) * 0.01,
        accuracy: Math.random() * 10 + 5,
        timestamp: new Date().toISOString(),
        speed: Math.random() * 30 + 10,
        heading: Math.random() * 360,
      };

      setCurrentLocation(mockLocation);
      setTrackingHistory((prev) => [...prev.slice(-50), mockLocation]); // Keep last 50 locations

      // Update device status
      setDeviceStatus((prev) => ({
        ...prev,
        batteryLevel: Math.max(0, prev.batteryLevel - 0.1),
        lastUpdate: new Date().toISOString(),
      }));
    }, 5000);

    return () => clearInterval(interval);
  };

  const stopLocationTracking = () => {
    setIsTracking(false);
  };

  const toggleSetting = (key: keyof TrackingSettings) => {
    const newSettings = {
      ...trackingSettings,
      [key]: !trackingSettings[key],
    };
    saveTrackingSettings(newSettings);
  };

  const shareCurrentLocation = () => {
    if (!currentLocation) {
      Alert.alert("Location Unavailable", "Current location is not available");
      return;
    }

    Alert.alert(
      "Share Location",
      `Share your current location (${currentLocation.latitude.toFixed(6)}, ${currentLocation.longitude.toFixed(6)})?`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Share", onPress: () => console.log("Location shared") },
      ],
    );
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  const getBatteryColor = (level: number) => {
    if (level > 50) return "#4CAF50";
    if (level > 20) return "#FF9800";
    return "#F44336";
  };

  const getSignalBars = (strength: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <View
        key={i}
        style={[
          styles.signalBar,
          {
            backgroundColor: i < strength ? "#4CAF50" : "#E0E0E0",
            height: (i + 1) * 3 + 5,
          },
        ]}
      />
    ));
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView>
        {/* Device Status */}
        <View style={styles.statusSection}>
          <Text style={styles.sectionTitle}>Device Status</Text>

          <View style={styles.statusCard}>
            <View style={styles.statusGrid}>
              <View style={styles.statusItem}>
                <Battery
                  size={24}
                  color={getBatteryColor(deviceStatus.batteryLevel)}
                />
                <Text style={styles.statusValue}>
                  {Math.round(deviceStatus.batteryLevel)}%
                </Text>
                <Text style={styles.statusLabel}>Battery</Text>
              </View>

              <View style={styles.statusItem}>
                <View style={styles.signalContainer}>
                  <Signal size={24} color="#4CAF50" />
                  <View style={styles.signalBars}>
                    {getSignalBars(deviceStatus.signalStrength)}
                  </View>
                </View>
                <Text style={styles.statusValue}>
                  {deviceStatus.signalStrength}/5
                </Text>
                <Text style={styles.statusLabel}>Signal</Text>
              </View>

              <View style={styles.statusItem}>
                {deviceStatus.isOnline ? (
                  <Wifi size={24} color="#4CAF50" />
                ) : (
                  <WifiOff size={24} color="#F44336" />
                )}
                <Text style={styles.statusValue}>
                  {deviceStatus.isOnline ? "Online" : "Offline"}
                </Text>
                <Text style={styles.statusLabel}>Connection</Text>
              </View>

              <View style={styles.statusItem}>
                <Clock size={24} color="#003F87" />
                <Text style={styles.statusValue}>
                  {formatTimestamp(deviceStatus.lastUpdate)}
                </Text>
                <Text style={styles.statusLabel}>Last Update</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Current Location */}
        <View style={styles.locationSection}>
          <Text style={styles.sectionTitle}>Current Location</Text>

          <View style={styles.locationCard}>
            {currentLocation ? (
              <>
                <View style={styles.locationHeader}>
                  <MapPin size={24} color="#003F87" />
                  <View style={styles.locationInfo}>
                    <Text style={styles.coordinates}>
                      {currentLocation.latitude.toFixed(6)},{" "}
                      {currentLocation.longitude.toFixed(6)}
                    </Text>
                    <Text style={styles.accuracy}>
                      Accuracy: ±{currentLocation.accuracy.toFixed(1)}m
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.trackingIndicator,
                      isTracking && styles.trackingActive,
                    ]}
                  />
                </View>

                {currentLocation.speed && (
                  <View style={styles.locationDetails}>
                    <View style={styles.detailItem}>
                      <Truck size={16} color="#666" />
                      <Text style={styles.detailText}>
                        {currentLocation.speed.toFixed(1)} mph
                      </Text>
                    </View>

                    {currentLocation.heading && (
                      <View style={styles.detailItem}>
                        <Navigation size={16} color="#666" />
                        <Text style={styles.detailText}>
                          {Math.round(currentLocation.heading)}°
                        </Text>
                      </View>
                    )}
                  </View>
                )}

                <TouchableOpacity
                  style={styles.shareButton}
                  onPress={shareCurrentLocation}
                >
                  <MapPin size={16} color="#003F87" />
                  <Text style={styles.shareButtonText}>Share Location</Text>
                </TouchableOpacity>
              </>
            ) : (
              <View style={styles.noLocationContainer}>
                <AlertTriangle size={48} color="#FF9800" />
                <Text style={styles.noLocationText}>
                  Location not available
                </Text>
                <Text style={styles.noLocationSubtext}>
                  Check GPS and location permissions
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Tracking Settings */}
        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Tracking Settings</Text>

          <View style={styles.settingsCard}>
            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <MapPin size={20} color="#003F87" />
                <View style={styles.settingDetails}>
                  <Text style={styles.settingTitle}>Location Sharing</Text>
                  <Text style={styles.settingDescription}>
                    Share your location with dispatch
                  </Text>
                </View>
              </View>
              <Switch
                value={trackingSettings.locationSharing}
                onValueChange={() => toggleSetting("locationSharing")}
                trackColor={{ false: "#E0E0E0", true: "#003F87" }}
              />
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Clock size={20} color="#003F87" />
                <View style={styles.settingDetails}>
                  <Text style={styles.settingTitle}>Real-time Updates</Text>
                  <Text style={styles.settingDescription}>
                    Send location updates every 30 seconds
                  </Text>
                </View>
              </View>
              <Switch
                value={trackingSettings.realTimeUpdates}
                onValueChange={() => toggleSetting("realTimeUpdates")}
                trackColor={{ false: "#E0E0E0", true: "#003F87" }}
              />
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Users size={20} color="#003F87" />
                <View style={styles.settingDetails}>
                  <Text style={styles.settingTitle}>Supervisor Visibility</Text>
                  <Text style={styles.settingDescription}>
                    Allow supervisors to view your location
                  </Text>
                </View>
              </View>
              <Switch
                value={trackingSettings.supervisorVisibility}
                onValueChange={() => toggleSetting("supervisorVisibility")}
                trackColor={{ false: "#E0E0E0", true: "#003F87" }}
              />
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                {trackingSettings.customerUpdates ? (
                  <Eye size={20} color="#003F87" />
                ) : (
                  <EyeOff size={20} color="#666" />
                )}
                <View style={styles.settingDetails}>
                  <Text style={styles.settingTitle}>Customer Updates</Text>
                  <Text style={styles.settingDescription}>
                    Send delivery updates to customers
                  </Text>
                </View>
              </View>
              <Switch
                value={trackingSettings.customerUpdates}
                onValueChange={() => toggleSetting("customerUpdates")}
                trackColor={{ false: "#E0E0E0", true: "#003F87" }}
              />
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <AlertTriangle size={20} color="#F44336" />
                <View style={styles.settingDetails}>
                  <Text style={styles.settingTitle}>Emergency Tracking</Text>
                  <Text style={styles.settingDescription}>
                    Always track location during emergencies
                  </Text>
                </View>
              </View>
              <Switch
                value={trackingSettings.emergencyTracking}
                onValueChange={() => toggleSetting("emergencyTracking")}
                trackColor={{ false: "#E0E0E0", true: "#F44336" }}
              />
            </View>
          </View>
        </View>

        {/* Tracking History */}
        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>Recent Locations</Text>

          <View style={styles.historyCard}>
            {trackingHistory
              .slice(-5)
              .reverse()
              .map((location, index) => (
                <View key={location.timestamp} style={styles.historyItem}>
                  <View style={styles.historyDot} />
                  <View style={styles.historyDetails}>
                    <Text style={styles.historyCoordinates}>
                      {location.latitude.toFixed(4)},{" "}
                      {location.longitude.toFixed(4)}
                    </Text>
                    <Text style={styles.historyTime}>
                      {formatTimestamp(location.timestamp)}
                    </Text>
                  </View>
                  {location.speed && (
                    <Text style={styles.historySpeed}>
                      {location.speed.toFixed(0)} mph
                    </Text>
                  )}
                </View>
              ))}

            {trackingHistory.length === 0 && (
              <Text style={styles.noHistoryText}>
                No location history available
              </Text>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  statusSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  statusCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statusGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statusItem: {
    alignItems: "center",
  },
  statusValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginTop: 8,
  },
  statusLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  signalContainer: {
    position: "relative",
    alignItems: "center",
  },
  signalBars: {
    flexDirection: "row",
    alignItems: "flex-end",
    position: "absolute",
    bottom: -2,
    right: -8,
    gap: 1,
  },
  signalBar: {
    width: 2,
    borderRadius: 1,
  },
  locationSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  locationCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  locationHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 12,
  },
  locationInfo: {
    flex: 1,
  },
  coordinates: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  accuracy: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  trackingIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#E0E0E0",
  },
  trackingActive: {
    backgroundColor: "#4CAF50",
  },
  locationDetails: {
    flexDirection: "row",
    gap: 20,
    marginBottom: 16,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  detailText: {
    fontSize: 14,
    color: "#666",
  },
  shareButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E8F1FF",
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  shareButtonText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#003F87",
  },
  noLocationContainer: {
    alignItems: "center",
    paddingVertical: 40,
  },
  noLocationText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginTop: 16,
  },
  noLocationSubtext: {
    fontSize: 14,
    color: "#666",
    marginTop: 8,
    textAlign: "center",
  },
  settingsSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  settingsCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  settingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  settingInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  settingDetails: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  settingDescription: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  historySection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  historyCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    gap: 12,
  },
  historyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#003F87",
  },
  historyDetails: {
    flex: 1,
  },
  historyCoordinates: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
  },
  historyTime: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  historySpeed: {
    fontSize: 12,
    color: "#666",
  },
  noHistoryText: {
    textAlign: "center",
    fontSize: 14,
    color: "#666",
    paddingVertical: 20,
  },
});
