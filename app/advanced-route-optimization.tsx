import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Dimensions,
} from "react-native";
import {
  Route,
  Navigation,
  Clock,
  Fuel,
  MapPin,
  TrendingUp,
  Settings,
  Zap,
  Target,
  BarChart3,
} from "lucide-react-native";
import { useStorage } from "@/providers/StorageProvider";

interface RouteStop {
  id: string;
  address: string;
  packageCount: number;
  estimatedTime: number;
  priority: "low" | "medium" | "high";
  timeWindow?: {
    start: string;
    end: string;
  };
  coordinates: {
    lat: number;
    lng: number;
  };
  completed: boolean;
}

interface OptimizationSettings {
  prioritizeTimeWindows: boolean;
  minimizeFuelConsumption: boolean;
  avoidTraffic: boolean;
  balanceWorkload: boolean;
  considerPackagePriority: boolean;
  maxDeliveryTime: number;
  preferredStartTime: string;
}

interface RouteMetrics {
  totalDistance: number;
  estimatedTime: number;
  fuelCost: number;
  co2Emissions: number;
  efficiency: number;
  onTimeDeliveries: number;
}

const { width } = Dimensions.get("window");

export default function AdvancedRouteOptimizationScreen() {
  const { getItem, setItem } = useStorage();
  const [currentRoute, setCurrentRoute] = useState<RouteStop[]>([]);
  const [optimizedRoute, setOptimizedRoute] = useState<RouteStop[]>([]);
  const [settings, setSettings] = useState<OptimizationSettings>({
    prioritizeTimeWindows: true,
    minimizeFuelConsumption: true,
    avoidTraffic: true,
    balanceWorkload: false,
    considerPackagePriority: true,
    maxDeliveryTime: 480, // 8 hours in minutes
    preferredStartTime: "08:00",
  });
  const [currentMetrics, setCurrentMetrics] = useState<RouteMetrics | null>(
    null,
  );
  const [optimizedMetrics, setOptimizedMetrics] = useState<RouteMetrics | null>(
    null,
  );
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<
    "genetic" | "ant_colony" | "simulated_annealing"
  >("genetic");

  useEffect(() => {
    loadRouteData();
  }, []);

  const loadRouteData = async () => {
    try {
      const routeData = await getItem("current_route_stops");
      if (routeData) {
        const stops = JSON.parse(routeData);
        setCurrentRoute(stops);
        calculateMetrics(stops, setCurrentMetrics);
      } else {
        const mockRoute = generateMockRoute();
        setCurrentRoute(mockRoute);
        calculateMetrics(mockRoute, setCurrentMetrics);
        await setItem("current_route_stops", JSON.stringify(mockRoute));
      }

      const settingsData = await getItem("optimization_settings");
      if (settingsData) {
        setSettings(JSON.parse(settingsData));
      }
    } catch (error) {
      console.error("Failed to load route data:", error);
    }
  };

  const generateMockRoute = (): RouteStop[] => [
    {
      id: "1",
      address: "123 Main St, Downtown",
      packageCount: 3,
      estimatedTime: 15,
      priority: "high",
      timeWindow: { start: "09:00", end: "11:00" },
      coordinates: { lat: 40.7128, lng: -74.006 },
      completed: false,
    },
    {
      id: "2",
      address: "456 Oak Ave, Midtown",
      packageCount: 1,
      estimatedTime: 8,
      priority: "medium",
      coordinates: { lat: 40.7589, lng: -73.9851 },
      completed: false,
    },
    {
      id: "3",
      address: "789 Pine St, Uptown",
      packageCount: 5,
      estimatedTime: 25,
      priority: "high",
      timeWindow: { start: "14:00", end: "16:00" },
      coordinates: { lat: 40.7831, lng: -73.9712 },
      completed: false,
    },
    {
      id: "4",
      address: "321 Elm Dr, Suburbs",
      packageCount: 2,
      estimatedTime: 12,
      priority: "low",
      coordinates: { lat: 40.6892, lng: -74.0445 },
      completed: false,
    },
    {
      id: "5",
      address: "654 Maple Ln, East Side",
      packageCount: 4,
      estimatedTime: 18,
      priority: "medium",
      timeWindow: { start: "10:00", end: "12:00" },
      coordinates: { lat: 40.7282, lng: -73.9942 },
      completed: false,
    },
  ];

  const calculateMetrics = (
    route: RouteStop[],
    setMetrics: (metrics: RouteMetrics) => void,
  ) => {
    const totalDistance = calculateTotalDistance(route);
    const estimatedTime =
      route.reduce((sum, stop) => sum + stop.estimatedTime, 0) +
      route.length * 5; // 5 min travel between stops
    const fuelCost = (totalDistance / 8.5) * 3.5; // Assuming 8.5 MPG and $3.50/gallon
    const co2Emissions = totalDistance * 0.89; // lbs CO2 per mile
    const efficiency = (route.length / estimatedTime) * 60; // stops per hour
    const onTimeDeliveries =
      (route.filter((stop) => !stop.timeWindow || isWithinTimeWindow(stop))
        .length /
        route.length) *
      100;

    setMetrics({
      totalDistance,
      estimatedTime,
      fuelCost,
      co2Emissions,
      efficiency,
      onTimeDeliveries,
    });
  };

  const calculateTotalDistance = (route: RouteStop[]): number => {
    let totalDistance = 0;
    for (let i = 0; i < route.length - 1; i++) {
      const distance = calculateDistance(
        route[i].coordinates,
        route[i + 1].coordinates,
      );
      totalDistance += distance;
    }
    return totalDistance;
  };

  const calculateDistance = (
    coord1: { lat: number; lng: number },
    coord2: { lat: number; lng: number },
  ): number => {
    const R = 3959; // Earth's radius in miles
    const dLat = ((coord2.lat - coord1.lat) * Math.PI) / 180;
    const dLng = ((coord2.lng - coord1.lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((coord1.lat * Math.PI) / 180) *
        Math.cos((coord2.lat * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const isWithinTimeWindow = (stop: RouteStop): boolean => {
    if (!stop.timeWindow) return true;
    // Simplified time window check
    return true;
  };

  const optimizeRoute = async () => {
    setIsOptimizing(true);

    try {
      // Simulate optimization process
      await new Promise((resolve) => setTimeout(resolve, 2000));

      let optimized = [...currentRoute];

      // Apply different optimization algorithms
      switch (selectedAlgorithm) {
        case "genetic":
          optimized = applyGeneticAlgorithm(optimized);
          break;
        case "ant_colony":
          optimized = applyAntColonyOptimization(optimized);
          break;
        case "simulated_annealing":
          optimized = applySimulatedAnnealing(optimized);
          break;
      }

      setOptimizedRoute(optimized);
      calculateMetrics(optimized, setOptimizedMetrics);

      console.log("✅ Route optimized using", selectedAlgorithm);
    } catch (error) {
      console.error("Optimization failed:", error);
    } finally {
      setIsOptimizing(false);
    }
  };

  const applyGeneticAlgorithm = (route: RouteStop[]): RouteStop[] => {
    // Simplified genetic algorithm simulation
    const optimized = [...route];

    // Prioritize high-priority stops
    if (settings.considerPackagePriority) {
      optimized.sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      });
    }

    // Consider time windows
    if (settings.prioritizeTimeWindows) {
      optimized.sort((a, b) => {
        if (a.timeWindow && !b.timeWindow) return -1;
        if (!a.timeWindow && b.timeWindow) return 1;
        if (a.timeWindow && b.timeWindow) {
          return a.timeWindow.start.localeCompare(b.timeWindow.start);
        }
        return 0;
      });
    }

    return optimized;
  };

  const applyAntColonyOptimization = (route: RouteStop[]): RouteStop[] => {
    // Simplified ACO simulation - minimize total distance
    const optimized = [...route];

    // Sort by proximity (simplified)
    optimized.sort((a, b) => {
      const distanceA = Math.sqrt(
        a.coordinates.lat ** 2 + a.coordinates.lng ** 2,
      );
      const distanceB = Math.sqrt(
        b.coordinates.lat ** 2 + b.coordinates.lng ** 2,
      );
      return distanceA - distanceB;
    });

    return optimized;
  };

  const applySimulatedAnnealing = (route: RouteStop[]): RouteStop[] => {
    // Simplified SA simulation - balance multiple factors
    const optimized = [...route];

    // Balance package count and priority
    optimized.sort((a, b) => {
      const scoreA =
        a.packageCount *
        (a.priority === "high" ? 3 : a.priority === "medium" ? 2 : 1);
      const scoreB =
        b.packageCount *
        (b.priority === "high" ? 3 : b.priority === "medium" ? 2 : 1);
      return scoreB - scoreA;
    });

    return optimized;
  };

  const applyOptimizedRoute = async () => {
    if (optimizedRoute.length > 0) {
      setCurrentRoute(optimizedRoute);
      setCurrentMetrics(optimizedMetrics);
      await setItem("current_route_stops", JSON.stringify(optimizedRoute));
      console.log("✅ Optimized route applied");
    }
  };

  const updateSettings = async (newSettings: Partial<OptimizationSettings>) => {
    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings);
    await setItem("optimization_settings", JSON.stringify(updatedSettings));
  };

  const renderMetricsComparison = () => {
    if (!currentMetrics || !optimizedMetrics) return null;

    const improvements = {
      distance:
        ((currentMetrics.totalDistance - optimizedMetrics.totalDistance) /
          currentMetrics.totalDistance) *
        100,
      time:
        ((currentMetrics.estimatedTime - optimizedMetrics.estimatedTime) /
          currentMetrics.estimatedTime) *
        100,
      fuel:
        ((currentMetrics.fuelCost - optimizedMetrics.fuelCost) /
          currentMetrics.fuelCost) *
        100,
      efficiency:
        ((optimizedMetrics.efficiency - currentMetrics.efficiency) /
          currentMetrics.efficiency) *
        100,
    };

    return (
      <View style={styles.comparisonContainer}>
        <Text style={styles.sectionTitle}>Optimization Results</Text>

        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <MapPin size={20} color="#003F87" />
            <Text style={styles.metricValue}>
              {optimizedMetrics.totalDistance.toFixed(1)} mi
            </Text>
            <Text style={styles.metricLabel}>Total Distance</Text>
            <Text
              style={[
                styles.improvement,
                { color: improvements.distance > 0 ? "#28A745" : "#DC3545" },
              ]}
            >
              {improvements.distance > 0 ? "-" : "+"}
              {Math.abs(improvements.distance).toFixed(1)}%
            </Text>
          </View>

          <View style={styles.metricCard}>
            <Clock size={20} color="#003F87" />
            <Text style={styles.metricValue}>
              {Math.floor(optimizedMetrics.estimatedTime / 60)}h{" "}
              {optimizedMetrics.estimatedTime % 60}m
            </Text>
            <Text style={styles.metricLabel}>Est. Time</Text>
            <Text
              style={[
                styles.improvement,
                { color: improvements.time > 0 ? "#28A745" : "#DC3545" },
              ]}
            >
              {improvements.time > 0 ? "-" : "+"}
              {Math.abs(improvements.time).toFixed(1)}%
            </Text>
          </View>

          <View style={styles.metricCard}>
            <Fuel size={20} color="#003F87" />
            <Text style={styles.metricValue}>
              ${optimizedMetrics.fuelCost.toFixed(2)}
            </Text>
            <Text style={styles.metricLabel}>Fuel Cost</Text>
            <Text
              style={[
                styles.improvement,
                { color: improvements.fuel > 0 ? "#28A745" : "#DC3545" },
              ]}
            >
              {improvements.fuel > 0 ? "-" : "+"}
              {Math.abs(improvements.fuel).toFixed(1)}%
            </Text>
          </View>

          <View style={styles.metricCard}>
            <TrendingUp size={20} color="#003F87" />
            <Text style={styles.metricValue}>
              {optimizedMetrics.efficiency.toFixed(1)}
            </Text>
            <Text style={styles.metricLabel}>Efficiency</Text>
            <Text
              style={[
                styles.improvement,
                { color: improvements.efficiency > 0 ? "#28A745" : "#DC3545" },
              ]}
            >
              {improvements.efficiency > 0 ? "+" : ""}
              {improvements.efficiency.toFixed(1)}%
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderRouteStop = (
    stop: RouteStop,
    index: number,
    isOptimized = false,
  ) => (
    <View key={stop.id} style={styles.stopItem}>
      <View style={styles.stopNumber}>
        <Text style={styles.stopNumberText}>{index + 1}</Text>
      </View>

      <View style={styles.stopDetails}>
        <Text style={styles.stopAddress}>{stop.address}</Text>
        <View style={styles.stopMeta}>
          <Text style={styles.stopPackages}>{stop.packageCount} packages</Text>
          <Text style={styles.stopTime}>{stop.estimatedTime} min</Text>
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
        {stop.timeWindow && (
          <Text style={styles.timeWindow}>
            Window: {stop.timeWindow.start} - {stop.timeWindow.end}
          </Text>
        )}
      </View>

      {isOptimized && (
        <View style={styles.optimizedBadge}>
          <Zap size={12} color="#FFC107" />
        </View>
      )}
    </View>
  );

  const getPriorityColor = (priority: RouteStop["priority"]) => {
    switch (priority) {
      case "high":
        return "#DC3545";
      case "medium":
        return "#FFC107";
      case "low":
        return "#28A745";
      default:
        return "#6C757D";
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        {/* Algorithm Selection */}
        <View style={styles.algorithmSection}>
          <Text style={styles.sectionTitle}>Optimization Algorithm</Text>
          <View style={styles.algorithmButtons}>
            {(["genetic", "ant_colony", "simulated_annealing"] as const).map(
              (algorithm) => (
                <TouchableOpacity
                  key={algorithm}
                  style={[
                    styles.algorithmButton,
                    selectedAlgorithm === algorithm &&
                      styles.algorithmButtonActive,
                  ]}
                  onPress={() => setSelectedAlgorithm(algorithm)}
                >
                  <Text
                    style={[
                      styles.algorithmButtonText,
                      selectedAlgorithm === algorithm &&
                        styles.algorithmButtonTextActive,
                    ]}
                  >
                    {algorithm
                      .replace("_", " ")
                      .replace(/\b\w/g, (l) => l.toUpperCase())}
                  </Text>
                </TouchableOpacity>
              ),
            )}
          </View>
        </View>

        {/* Optimization Settings */}
        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Optimization Settings</Text>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Prioritize Time Windows</Text>
            <Switch
              value={settings.prioritizeTimeWindows}
              onValueChange={(value) =>
                updateSettings({ prioritizeTimeWindows: value })
              }
              trackColor={{ false: "#ccc", true: "#003F87" }}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Minimize Fuel Consumption</Text>
            <Switch
              value={settings.minimizeFuelConsumption}
              onValueChange={(value) =>
                updateSettings({ minimizeFuelConsumption: value })
              }
              trackColor={{ false: "#ccc", true: "#003F87" }}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Avoid Traffic</Text>
            <Switch
              value={settings.avoidTraffic}
              onValueChange={(value) => updateSettings({ avoidTraffic: value })}
              trackColor={{ false: "#ccc", true: "#003F87" }}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Consider Package Priority</Text>
            <Switch
              value={settings.considerPackagePriority}
              onValueChange={(value) =>
                updateSettings({ considerPackagePriority: value })
              }
              trackColor={{ false: "#ccc", true: "#003F87" }}
            />
          </View>
        </View>

        {/* Optimization Button */}
        <View style={styles.actionSection}>
          <TouchableOpacity
            style={[
              styles.optimizeButton,
              isOptimizing && styles.optimizeButtonDisabled,
            ]}
            onPress={optimizeRoute}
            disabled={isOptimizing}
          >
            <BarChart3 size={20} color="#fff" />
            <Text style={styles.optimizeButtonText}>
              {isOptimizing ? "Optimizing..." : "Optimize Route"}
            </Text>
          </TouchableOpacity>

          {optimizedRoute.length > 0 && (
            <TouchableOpacity
              style={styles.applyButton}
              onPress={applyOptimizedRoute}
            >
              <Target size={20} color="#fff" />
              <Text style={styles.applyButtonText}>Apply Optimized Route</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Metrics Comparison */}
        {renderMetricsComparison()}

        {/* Current Route */}
        <View style={styles.routeSection}>
          <Text style={styles.sectionTitle}>
            Current Route ({currentRoute.length} stops)
          </Text>
          {currentRoute.map((stop, index) =>
            renderRouteStop(stop, index, false),
          )}
        </View>

        {/* Optimized Route */}
        {optimizedRoute.length > 0 && (
          <View style={styles.routeSection}>
            <Text style={styles.sectionTitle}>
              Optimized Route ({optimizedRoute.length} stops)
            </Text>
            {optimizedRoute.map((stop, index) =>
              renderRouteStop(stop, index, true),
            )}
          </View>
        )}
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
  },
  algorithmSection: {
    backgroundColor: "#fff",
    margin: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#003F87",
    marginBottom: 16,
  },
  algorithmButtons: {
    gap: 8,
  },
  algorithmButton: {
    backgroundColor: "#f8f9fa",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  algorithmButtonActive: {
    backgroundColor: "#003F87",
  },
  algorithmButtonText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  algorithmButtonTextActive: {
    color: "#fff",
  },
  settingsSection: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  settingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f8f9fa",
  },
  settingLabel: {
    fontSize: 16,
    color: "#333",
    flex: 1,
  },
  actionSection: {
    marginHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  optimizeButton: {
    backgroundColor: "#003F87",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  optimizeButtonDisabled: {
    backgroundColor: "#ccc",
  },
  optimizeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  applyButton: {
    backgroundColor: "#28A745",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  applyButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  comparisonContainer: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  metricCard: {
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    width: (width - 80) / 2,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#003F87",
    marginTop: 8,
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  improvement: {
    fontSize: 12,
    fontWeight: "bold",
  },
  routeSection: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  stopItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f8f9fa",
    position: "relative",
  },
  stopNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#003F87",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  stopNumberText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  stopDetails: {
    flex: 1,
  },
  stopAddress: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  stopMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 4,
  },
  stopPackages: {
    fontSize: 12,
    color: "#666",
  },
  stopTime: {
    fontSize: 12,
    color: "#666",
  },
  priorityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#fff",
  },
  timeWindow: {
    fontSize: 12,
    color: "#FFC107",
    fontWeight: "500",
  },
  optimizedBadge: {
    position: "absolute",
    top: 8,
    right: 8,
  },
});
