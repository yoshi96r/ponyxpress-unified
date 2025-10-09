import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  MapPin,
  Navigation,
  Clock,
  Package,
  Zap,
  RotateCcw,
  Play,
  Pause,
  CheckCircle,
  AlertTriangle,
} from "lucide-react-native";

interface DeliveryStop {
  id: string;
  address: string;
  recipient: string;
  packages: number;
  priority: "high" | "medium" | "low";
  estimatedTime: string;
  status: "pending" | "in-progress" | "completed" | "failed";
  coordinates: { lat: number; lng: number };
  specialInstructions?: string;
}

interface RouteStats {
  totalStops: number;
  completedStops: number;
  totalPackages: number;
  estimatedTime: string;
  actualTime: string;
  efficiency: number;
}

export default function RoutePlannerScreen() {
  const [currentStop, setCurrentStop] = useState(0);
  const [isRouteActive, setIsRouteActive] = useState(false);
  const [routeStartTime, setRouteStartTime] = useState<Date | null>(null);
  const [stops, setStops] = useState<DeliveryStop[]>([]);
  const [routeStats, setRouteStats] = useState<RouteStats>({
    totalStops: 0,
    completedStops: 0,
    totalPackages: 0,
    estimatedTime: "0h 0m",
    actualTime: "0h 0m",
    efficiency: 100,
  });

  useEffect(() => {
    loadRouteData();
  }, []);

  useEffect(() => {
    updateRouteStats();
  }, [stops]);

  const loadRouteData = () => {
    // Mock route data - in real app, this would come from API
    const mockStops: DeliveryStop[] = [
      {
        id: "1",
        address: "123 Main St, Anytown, ST 12345",
        recipient: "John Smith",
        packages: 2,
        priority: "high",
        estimatedTime: "15 min",
        status: "pending",
        coordinates: { lat: 40.7128, lng: -74.006 },
        specialInstructions: "Ring doorbell twice",
      },
      {
        id: "2",
        address: "456 Oak Ave, Anytown, ST 12345",
        recipient: "Sarah Johnson",
        packages: 1,
        priority: "medium",
        estimatedTime: "10 min",
        status: "pending",
        coordinates: { lat: 40.7589, lng: -73.9851 },
      },
      {
        id: "3",
        address: "789 Pine Rd, Anytown, ST 12345",
        recipient: "Mike Davis",
        packages: 3,
        priority: "low",
        estimatedTime: "20 min",
        status: "pending",
        coordinates: { lat: 40.7505, lng: -73.9934 },
        specialInstructions: "Leave at side door",
      },
      {
        id: "4",
        address: "321 Elm St, Anytown, ST 12345",
        recipient: "Lisa Wilson",
        packages: 1,
        priority: "high",
        estimatedTime: "12 min",
        status: "pending",
        coordinates: { lat: 40.7282, lng: -73.9942 },
      },
    ];
    setStops(mockStops);
  };

  const updateRouteStats = () => {
    const totalStops = stops.length;
    const completedStops = stops.filter(
      (stop) => stop.status === "completed",
    ).length;
    const totalPackages = stops.reduce((sum, stop) => sum + stop.packages, 0);

    setRouteStats({
      totalStops,
      completedStops,
      totalPackages,
      estimatedTime: "4h 30m",
      actualTime: routeStartTime
        ? calculateActualTime(routeStartTime)
        : "0h 0m",
      efficiency:
        totalStops > 0 ? Math.round((completedStops / totalStops) * 100) : 100,
    });
  };

  const calculateActualTime = (startTime: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - startTime.getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const startRoute = () => {
    setIsRouteActive(true);
    setRouteStartTime(new Date());
    Alert.alert(
      "Route Started",
      "Your delivery route has been activated. Drive safely!",
    );
  };

  const pauseRoute = () => {
    setIsRouteActive(false);
    Alert.alert(
      "Route Paused",
      "Your route has been paused. Tap resume when ready to continue.",
    );
  };

  const optimizeRoute = () => {
    Alert.alert(
      "Optimize Route",
      "This will reorder your stops for maximum efficiency. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Optimize",
          onPress: () => {
            // Mock optimization - in real app, this would call route optimization API
            const optimizedStops = [...stops].sort((a, b) => {
              const priorityOrder = { high: 3, medium: 2, low: 1 };
              return priorityOrder[b.priority] - priorityOrder[a.priority];
            });
            setStops(optimizedStops);
            Alert.alert("Success", "Route has been optimized for efficiency!");
          },
        },
      ],
    );
  };

  const completeStop = (stopId: string) => {
    setStops((prevStops) =>
      prevStops.map((stop) =>
        stop.id === stopId ? { ...stop, status: "completed" } : stop,
      ),
    );

    if (currentStop < stops.length - 1) {
      setCurrentStop(currentStop + 1);
    }
  };

  const markStopFailed = (stopId: string) => {
    Alert.alert("Mark as Failed", "Why did this delivery fail?", [
      {
        text: "Customer not home",
        onPress: () => updateStopStatus(stopId, "failed"),
      },
      {
        text: "Wrong address",
        onPress: () => updateStopStatus(stopId, "failed"),
      },
      {
        text: "Access denied",
        onPress: () => updateStopStatus(stopId, "failed"),
      },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const updateStopStatus = (stopId: string, status: DeliveryStop["status"]) => {
    setStops((prevStops) =>
      prevStops.map((stop) =>
        stop.id === stopId ? { ...stop, status } : stop,
      ),
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "#F44336";
      case "medium":
        return "#FF9800";
      case "low":
        return "#4CAF50";
      default:
        return "#666";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return CheckCircle;
      case "failed":
        return AlertTriangle;
      case "in-progress":
        return Navigation;
      default:
        return MapPin;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Route Stats Header */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {routeStats.completedStops}/{routeStats.totalStops}
          </Text>
          <Text style={styles.statLabel}>Stops</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{routeStats.totalPackages}</Text>
          <Text style={styles.statLabel}>Packages</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{routeStats.efficiency}%</Text>
          <Text style={styles.statLabel}>Efficiency</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{routeStats.actualTime}</Text>
          <Text style={styles.statLabel}>Time</Text>
        </View>
      </View>

      {/* Route Controls */}
      <View style={styles.controlsContainer}>
        {!isRouteActive ? (
          <TouchableOpacity style={styles.startButton} onPress={startRoute}>
            <Play size={20} color="#fff" />
            <Text style={styles.startButtonText}>Start Route</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.pauseButton} onPress={pauseRoute}>
            <Pause size={20} color="#fff" />
            <Text style={styles.pauseButtonText}>Pause Route</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.optimizeButton} onPress={optimizeRoute}>
          <Zap size={18} color="#003F87" />
          <Text style={styles.optimizeButtonText}>Optimize</Text>
        </TouchableOpacity>
      </View>

      {/* Stops List */}
      <ScrollView
        style={styles.stopsContainer}
        showsVerticalScrollIndicator={false}
      >
        {stops.map((stop, index) => {
          const StatusIcon = getStatusIcon(stop.status);
          const isCurrentStop = index === currentStop && isRouteActive;

          return (
            <View
              key={stop.id}
              style={[
                styles.stopItem,
                isCurrentStop && styles.currentStopItem,
                stop.status === "completed" && styles.completedStopItem,
                stop.status === "failed" && styles.failedStopItem,
              ]}
            >
              <View style={styles.stopHeader}>
                <View style={styles.stopInfo}>
                  <View style={styles.stopNumber}>
                    <Text style={styles.stopNumberText}>{index + 1}</Text>
                  </View>
                  <View style={styles.stopDetails}>
                    <Text style={styles.recipient}>{stop.recipient}</Text>
                    <Text style={styles.address}>{stop.address}</Text>
                  </View>
                </View>
                <View style={styles.stopMeta}>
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
                  <StatusIcon
                    size={20}
                    color={stop.status === "completed" ? "#4CAF50" : "#666"}
                  />
                </View>
              </View>

              <View style={styles.stopStats}>
                <View style={styles.stopStat}>
                  <Package size={16} color="#666" />
                  <Text style={styles.stopStatText}>
                    {stop.packages} pkg{stop.packages !== 1 ? "s" : ""}
                  </Text>
                </View>
                <View style={styles.stopStat}>
                  <Clock size={16} color="#666" />
                  <Text style={styles.stopStatText}>{stop.estimatedTime}</Text>
                </View>
              </View>

              {stop.specialInstructions && (
                <Text style={styles.instructions}>
                  📝 {stop.specialInstructions}
                </Text>
              )}

              {stop.status === "pending" && isCurrentStop && (
                <View style={styles.stopActions}>
                  <TouchableOpacity
                    style={styles.completeButton}
                    onPress={() => completeStop(stop.id)}
                  >
                    <CheckCircle size={16} color="#fff" />
                    <Text style={styles.completeButtonText}>Complete</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.failButton}
                    onPress={() => markStopFailed(stop.id)}
                  >
                    <AlertTriangle size={16} color="#fff" />
                    <Text style={styles.failButtonText}>Failed</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  statsContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingVertical: 20,
    paddingHorizontal: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#003F87",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
  },
  controlsContainer: {
    flexDirection: "row",
    padding: 20,
    gap: 12,
  },
  startButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#4CAF50",
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  startButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  pauseButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FF9800",
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  pauseButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  optimizeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E3F2FD",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 6,
  },
  optimizeButtonText: {
    color: "#003F87",
    fontSize: 14,
    fontWeight: "600",
  },
  stopsContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  stopItem: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  currentStopItem: {
    borderLeftWidth: 4,
    borderLeftColor: "#4CAF50",
    backgroundColor: "#F8FFF8",
  },
  completedStopItem: {
    opacity: 0.7,
    backgroundColor: "#F0F0F0",
  },
  failedStopItem: {
    borderLeftWidth: 4,
    borderLeftColor: "#F44336",
    backgroundColor: "#FFF8F8",
  },
  stopHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  stopInfo: {
    flexDirection: "row",
    flex: 1,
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
  recipient: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 2,
  },
  address: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  stopMeta: {
    alignItems: "flex-end",
    gap: 8,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  priorityText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  stopStats: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 8,
  },
  stopStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  stopStatText: {
    fontSize: 12,
    color: "#666",
  },
  instructions: {
    fontSize: 12,
    color: "#FF9800",
    fontStyle: "italic",
    marginBottom: 12,
  },
  stopActions: {
    flexDirection: "row",
    gap: 8,
  },
  completeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#4CAF50",
    paddingVertical: 8,
    borderRadius: 6,
    gap: 6,
  },
  completeButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  failButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F44336",
    paddingVertical: 8,
    borderRadius: 6,
    gap: 6,
  },
  failButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
});
