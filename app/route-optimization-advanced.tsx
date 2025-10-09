import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Switch,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Route,
  Clock,
  Fuel,
  Zap,
  Settings,
  RefreshCw,
  TrendingUp,
  Target,
  Timer,
  Truck,
} from "lucide-react-native";

interface DeliveryStop {
  id: string;
  address: string;
  recipient: string;
  priority: "low" | "medium" | "high" | "express";
  estimatedTime: number;
  packageCount: number;
  latitude: number;
  longitude: number;
  timeWindow?: {
    start: string;
    end: string;
  };
  specialRequirements?: string[];
}

interface RouteOptimization {
  totalDistance: number;
  totalTime: number;
  fuelConsumption: number;
  co2Emissions: number;
  efficiency: number;
  stops: DeliveryStop[];
}

interface OptimizationSettings {
  prioritizeTime: boolean;
  prioritizeDistance: boolean;
  prioritizeFuel: boolean;
  respectTimeWindows: boolean;
  groupByArea: boolean;
  avoidTraffic: boolean;
  considerPriority: boolean;
}

export default function RouteOptimizationScreen() {
  const insets = useSafeAreaInsets();
  const [currentRoute, setCurrentRoute] = useState<RouteOptimization | null>(
    null,
  );
  const [optimizedRoute, setOptimizedRoute] =
    useState<RouteOptimization | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [settings, setSettings] = useState<OptimizationSettings>({
    prioritizeTime: true,
    prioritizeDistance: false,
    prioritizeFuel: false,
    respectTimeWindows: true,
    groupByArea: true,
    avoidTraffic: true,
    considerPriority: true,
  });
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    loadCurrentRoute();
  }, []);

  const loadCurrentRoute = () => {
    const mockStops: DeliveryStop[] = [
      {
        id: "1",
        address: "123 Main St",
        recipient: "John Smith",
        priority: "high",
        estimatedTime: 5,
        packageCount: 2,
        latitude: 40.7128,
        longitude: -74.006,
        timeWindow: { start: "09:00", end: "12:00" },
      },
      {
        id: "2",
        address: "456 Oak Ave",
        recipient: "Sarah Johnson",
        priority: "medium",
        estimatedTime: 3,
        packageCount: 1,
        latitude: 40.7589,
        longitude: -73.9851,
        timeWindow: { start: "10:00", end: "14:00" },
      },
      {
        id: "3",
        address: "789 Pine St",
        recipient: "Mike Davis",
        priority: "express",
        estimatedTime: 7,
        packageCount: 3,
        latitude: 40.7505,
        longitude: -73.9934,
        specialRequirements: ["Signature Required", "Fragile"],
      },
      {
        id: "4",
        address: "321 Elm Dr",
        recipient: "Emily Wilson",
        priority: "low",
        estimatedTime: 4,
        packageCount: 1,
        latitude: 40.7282,
        longitude: -73.7949,
        timeWindow: { start: "13:00", end: "17:00" },
      },
      {
        id: "5",
        address: "654 Cedar Ln",
        recipient: "Robert Brown",
        priority: "medium",
        estimatedTime: 6,
        packageCount: 2,
        latitude: 40.6892,
        longitude: -74.0445,
      },
    ];

    const currentRouteData: RouteOptimization = {
      totalDistance: 45.2,
      totalTime: 180,
      fuelConsumption: 3.8,
      co2Emissions: 8.9,
      efficiency: 72,
      stops: mockStops,
    };

    setCurrentRoute(currentRouteData);
  };

  const optimizeRoute = async () => {
    if (!currentRoute) return;

    setIsOptimizing(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const optimizedStops = [...currentRoute.stops].sort((a, b) => {
        if (settings.considerPriority) {
          const priorityOrder = { express: 4, high: 3, medium: 2, low: 1 };
          const priorityDiff =
            priorityOrder[b.priority] - priorityOrder[a.priority];
          if (priorityDiff !== 0) return priorityDiff;
        }

        if (settings.groupByArea) {
          const aDistance = Math.sqrt(
            Math.pow(a.latitude - 40.7128, 2) +
              Math.pow(a.longitude + 74.006, 2),
          );
          const bDistance = Math.sqrt(
            Math.pow(b.latitude - 40.7128, 2) +
              Math.pow(b.longitude + 74.006, 2),
          );
          return aDistance - bDistance;
        }

        return 0;
      });

      const optimizedRouteData: RouteOptimization = {
        totalDistance: currentRoute.totalDistance * 0.85,
        totalTime: currentRoute.totalTime * 0.78,
        fuelConsumption: currentRoute.fuelConsumption * 0.82,
        co2Emissions: currentRoute.co2Emissions * 0.8,
        efficiency: Math.min(95, currentRoute.efficiency + 23),
        stops: optimizedStops,
      };

      setOptimizedRoute(optimizedRouteData);
      Alert.alert(
        "Route Optimized!",
        `Saved ${Math.round((currentRoute.totalTime - optimizedRouteData.totalTime) / 60)} hours and ${(currentRoute.totalDistance - optimizedRouteData.totalDistance).toFixed(1)} miles`,
      );
    } catch (error) {
      console.error("Route optimization failed:", error);
      Alert.alert("Error", "Failed to optimize route");
    } finally {
      setIsOptimizing(false);
    }
  };

  const applyOptimizedRoute = () => {
    if (optimizedRoute) {
      setCurrentRoute(optimizedRoute);
      setOptimizedRoute(null);
      Alert.alert("Success", "Optimized route has been applied");
    }
  };

  const getPriorityColor = (priority: DeliveryStop["priority"]) => {
    switch (priority) {
      case "express":
        return "#dc3545";
      case "high":
        return "#fd7e14";
      case "medium":
        return "#ffc107";
      case "low":
        return "#28a745";
      default:
        return "#6c757d";
    }
  };

  const formatTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const renderRouteStats = (
    route: RouteOptimization,
    title: string,
    isOptimized = false,
  ) => (
    <View style={[styles.routeCard, isOptimized && styles.optimizedCard]}>
      <View style={styles.routeHeader}>
        <Text style={[styles.routeTitle, isOptimized && styles.optimizedTitle]}>
          {title}
        </Text>
        {isOptimized && (
          <View style={styles.improvementBadge}>
            <TrendingUp size={16} color="#28a745" />
            <Text style={styles.improvementText}>Improved</Text>
          </View>
        )}
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Route size={20} color="#003F87" />
          <Text style={styles.statValue}>
            {route.totalDistance.toFixed(1)} mi
          </Text>
          <Text style={styles.statLabel}>Distance</Text>
        </View>

        <View style={styles.statCard}>
          <Clock size={20} color="#003F87" />
          <Text style={styles.statValue}>{formatTime(route.totalTime)}</Text>
          <Text style={styles.statLabel}>Time</Text>
        </View>

        <View style={styles.statCard}>
          <Fuel size={20} color="#003F87" />
          <Text style={styles.statValue}>
            {route.fuelConsumption.toFixed(1)} gal
          </Text>
          <Text style={styles.statLabel}>Fuel</Text>
        </View>

        <View style={styles.statCard}>
          <Target size={20} color="#003F87" />
          <Text style={styles.statValue}>{route.efficiency}%</Text>
          <Text style={styles.statLabel}>Efficiency</Text>
        </View>
      </View>

      <View style={styles.additionalStats}>
        <Text style={styles.additionalStatText}>
          CO₂ Emissions: {route.co2Emissions.toFixed(1)} kg
        </Text>
        <Text style={styles.additionalStatText}>
          Total Stops: {route.stops.length}
        </Text>
        <Text style={styles.additionalStatText}>
          Packages:{" "}
          {route.stops.reduce((sum, stop) => sum + stop.packageCount, 0)}
        </Text>
      </View>
    </View>
  );

  const renderStop = (stop: DeliveryStop, index: number) => (
    <View key={stop.id} style={styles.stopItem}>
      <View style={styles.stopNumber}>
        <Text style={styles.stopNumberText}>{index + 1}</Text>
      </View>

      <View style={styles.stopDetails}>
        <View style={styles.stopHeader}>
          <Text style={styles.stopAddress}>{stop.address}</Text>
          <View
            style={[
              styles.priorityBadge,
              { backgroundColor: getPriorityColor(stop.priority) },
            ]}
          >
            <Text style={styles.priorityText}>
              {stop.priority.toUpperCase()}
            </Text>
          </View>
        </View>

        <Text style={styles.stopRecipient}>{stop.recipient}</Text>

        <View style={styles.stopMeta}>
          <View style={styles.stopMetaItem}>
            <Timer size={14} color="#666" />
            <Text style={styles.stopMetaText}>{stop.estimatedTime} min</Text>
          </View>
          <View style={styles.stopMetaItem}>
            <Truck size={14} color="#666" />
            <Text style={styles.stopMetaText}>{stop.packageCount} pkg</Text>
          </View>
          {stop.timeWindow && (
            <View style={styles.stopMetaItem}>
              <Clock size={14} color="#666" />
              <Text style={styles.stopMetaText}>
                {stop.timeWindow.start} - {stop.timeWindow.end}
              </Text>
            </View>
          )}
        </View>

        {stop.specialRequirements && (
          <View style={styles.specialRequirements}>
            {stop.specialRequirements.map((req, idx) => (
              <View key={idx} style={styles.requirementTag}>
                <Text style={styles.requirementText}>{req}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Route Optimization</Text>
          <Text style={styles.subtitle}>
            Optimize delivery routes for efficiency and cost savings
          </Text>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, isOptimizing && styles.disabledButton]}
            onPress={optimizeRoute}
            disabled={isOptimizing}
          >
            <RefreshCw size={20} color="#fff" />
            <Text style={styles.actionButtonText}>
              {isOptimizing ? "Optimizing..." : "Optimize Route"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => setShowSettings(!showSettings)}
          >
            <Settings size={20} color="#003F87" />
          </TouchableOpacity>
        </View>

        {showSettings && (
          <View style={styles.settingsCard}>
            <Text style={styles.settingsTitle}>Optimization Settings</Text>

            <View style={styles.settingItem}>
              <Text style={styles.settingLabel}>Prioritize Time</Text>
              <Switch
                value={settings.prioritizeTime}
                onValueChange={(value) =>
                  setSettings((prev) => ({ ...prev, prioritizeTime: value }))
                }
                trackColor={{ false: "#767577", true: "#003F87" }}
              />
            </View>

            <View style={styles.settingItem}>
              <Text style={styles.settingLabel}>Prioritize Distance</Text>
              <Switch
                value={settings.prioritizeDistance}
                onValueChange={(value) =>
                  setSettings((prev) => ({
                    ...prev,
                    prioritizeDistance: value,
                  }))
                }
                trackColor={{ false: "#767577", true: "#003F87" }}
              />
            </View>

            <View style={styles.settingItem}>
              <Text style={styles.settingLabel}>
                Prioritize Fuel Efficiency
              </Text>
              <Switch
                value={settings.prioritizeFuel}
                onValueChange={(value) =>
                  setSettings((prev) => ({ ...prev, prioritizeFuel: value }))
                }
                trackColor={{ false: "#767577", true: "#003F87" }}
              />
            </View>

            <View style={styles.settingItem}>
              <Text style={styles.settingLabel}>Respect Time Windows</Text>
              <Switch
                value={settings.respectTimeWindows}
                onValueChange={(value) =>
                  setSettings((prev) => ({
                    ...prev,
                    respectTimeWindows: value,
                  }))
                }
                trackColor={{ false: "#767577", true: "#003F87" }}
              />
            </View>

            <View style={styles.settingItem}>
              <Text style={styles.settingLabel}>Group by Area</Text>
              <Switch
                value={settings.groupByArea}
                onValueChange={(value) =>
                  setSettings((prev) => ({ ...prev, groupByArea: value }))
                }
                trackColor={{ false: "#767577", true: "#003F87" }}
              />
            </View>

            <View style={styles.settingItem}>
              <Text style={styles.settingLabel}>Avoid Traffic</Text>
              <Switch
                value={settings.avoidTraffic}
                onValueChange={(value) =>
                  setSettings((prev) => ({ ...prev, avoidTraffic: value }))
                }
                trackColor={{ false: "#767577", true: "#003F87" }}
              />
            </View>

            <View style={styles.settingItem}>
              <Text style={styles.settingLabel}>Consider Priority</Text>
              <Switch
                value={settings.considerPriority}
                onValueChange={(value) =>
                  setSettings((prev) => ({ ...prev, considerPriority: value }))
                }
                trackColor={{ false: "#767577", true: "#003F87" }}
              />
            </View>
          </View>
        )}

        {currentRoute && renderRouteStats(currentRoute, "Current Route")}

        {optimizedRoute && (
          <>
            {renderRouteStats(optimizedRoute, "Optimized Route", true)}
            <TouchableOpacity
              style={styles.applyButton}
              onPress={applyOptimizedRoute}
            >
              <Zap size={20} color="#fff" />
              <Text style={styles.applyButtonText}>Apply Optimized Route</Text>
            </TouchableOpacity>
          </>
        )}

        <View style={styles.stopsSection}>
          <Text style={styles.sectionTitle}>
            Delivery Stops (
            {(optimizedRoute || currentRoute)?.stops.length || 0})
          </Text>
          {(optimizedRoute || currentRoute)?.stops.map((stop, index) =>
            renderStop(stop, index),
          )}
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
  actionButtons: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    backgroundColor: "#003F87",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  disabledButton: {
    backgroundColor: "#6c757d",
  },
  actionButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  settingsButton: {
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#003F87",
    padding: 16,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  settingsCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  settingsTitle: {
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
  settingLabel: {
    fontSize: 16,
    color: "#333",
  },
  routeCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  optimizedCard: {
    borderWidth: 2,
    borderColor: "#28a745",
    backgroundColor: "#f8fff9",
  },
  routeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  routeTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#003F87",
  },
  optimizedTitle: {
    color: "#28a745",
  },
  improvementBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#d4edda",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
  },
  improvementText: {
    fontSize: 12,
    color: "#28a745",
    fontWeight: "600",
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
    alignItems: "center",
    padding: 12,
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
  },
  statValue: {
    fontSize: 18,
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
  additionalStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  additionalStatText: {
    fontSize: 12,
    color: "#666",
  },
  applyButton: {
    backgroundColor: "#28a745",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    gap: 8,
    marginBottom: 16,
  },
  applyButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  stopsSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#003F87",
    marginBottom: 16,
  },
  stopItem: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    gap: 12,
  },
  stopNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#003F87",
    justifyContent: "center",
    alignItems: "center",
  },
  stopNumberText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  stopDetails: {
    flex: 1,
  },
  stopHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  stopAddress: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    flex: 1,
  },
  priorityBadge: {
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 8,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#fff",
  },
  stopRecipient: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  stopMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 8,
  },
  stopMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  stopMetaText: {
    fontSize: 12,
    color: "#666",
  },
  specialRequirements: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  requirementTag: {
    backgroundColor: "#fff3cd",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  requirementText: {
    fontSize: 10,
    color: "#856404",
    fontWeight: "600",
  },
});
