import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Truck,
  Package,
  MapPin,
  Clock,
  CheckCircle,
  AlertTriangle,
  BarChart3,
} from "lucide-react-native";
import { useStorage } from "@/providers/StorageProvider";

interface LoadItem {
  id: string;
  packageId: string;
  address: string;
  priority: "high" | "medium" | "low";
  weight: number; // in pounds
  dimensions: {
    length: number;
    width: number;
    height: number;
  };
  deliveryWindow: {
    start: string;
    end: string;
  };
  specialInstructions?: string;
  status: "pending" | "loaded" | "delivered";
}

interface LoadPlan {
  id: string;
  date: string;
  vehicleId: string;
  totalPackages: number;
  totalWeight: number;
  estimatedVolume: number;
  maxCapacity: {
    weight: number;
    volume: number;
  };
  items: LoadItem[];
  optimizationScore: number;
  status: "draft" | "approved" | "active";
}

export default function LoadPlanningScreen() {
  const { getItem, setItem } = useStorage();
  const [currentPlan, setCurrentPlan] = useState<LoadPlan | null>(null);
  const [loadItems, setLoadItems] = useState<LoadItem[]>([]);
  const [isOptimizing, setIsOptimizing] = useState<boolean>(false);
  const [vehicleCapacity, setVehicleCapacity] = useState({
    weight: 2000, // pounds
    volume: 800, // cubic feet
  });

  useEffect(() => {
    loadPlanData();
    generateMockItems();
  }, []);

  const loadPlanData = async () => {
    try {
      const plan = await getItem("current_load_plan");
      if (plan) {
        setCurrentPlan(JSON.parse(plan));
      }
    } catch (error) {
      console.error("Error loading plan data:", error);
    }
  };

  const generateMockItems = () => {
    const mockItems: LoadItem[] = [
      {
        id: "PKG001",
        packageId: "PKG001",
        address: "123 Main St, Anytown, ST 12345",
        priority: "high",
        weight: 5.2,
        dimensions: { length: 12, width: 8, height: 6 },
        deliveryWindow: { start: "09:00", end: "12:00" },
        specialInstructions: "Fragile - Handle with care",
        status: "pending",
      },
      {
        id: "PKG002",
        packageId: "PKG002",
        address: "456 Oak Ave, Anytown, ST 12345",
        priority: "medium",
        weight: 12.8,
        dimensions: { length: 18, width: 12, height: 10 },
        deliveryWindow: { start: "10:00", end: "14:00" },
        status: "pending",
      },
      {
        id: "PKG003",
        packageId: "PKG003",
        address: "789 Pine Rd, Anytown, ST 12345",
        priority: "low",
        weight: 3.1,
        dimensions: { length: 8, width: 6, height: 4 },
        deliveryWindow: { start: "13:00", end: "17:00" },
        status: "pending",
      },
      {
        id: "PKG004",
        packageId: "PKG004",
        address: "321 Elm St, Anytown, ST 12345",
        priority: "high",
        weight: 8.7,
        dimensions: { length: 14, width: 10, height: 8 },
        deliveryWindow: { start: "08:00", end: "11:00" },
        specialInstructions: "Signature required",
        status: "pending",
      },
      {
        id: "PKG005",
        packageId: "PKG005",
        address: "654 Maple Dr, Anytown, ST 12345",
        priority: "medium",
        weight: 15.3,
        dimensions: { length: 20, width: 14, height: 12 },
        deliveryWindow: { start: "11:00", end: "15:00" },
        status: "pending",
      },
    ];
    setLoadItems(mockItems);
  };

  const calculateVolume = (dimensions: {
    length: number;
    width: number;
    height: number;
  }) => {
    return (dimensions.length * dimensions.width * dimensions.height) / 1728; // Convert cubic inches to cubic feet
  };

  const optimizeLoad = async () => {
    setIsOptimizing(true);

    try {
      // Simulate optimization algorithm
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Sort by priority and delivery window
      const optimizedItems = [...loadItems].sort((a, b) => {
        // Priority first
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        }

        // Then by delivery window start time
        return a.deliveryWindow.start.localeCompare(b.deliveryWindow.start);
      });

      const totalWeight = optimizedItems.reduce(
        (sum, item) => sum + item.weight,
        0,
      );
      const totalVolume = optimizedItems.reduce(
        (sum, item) => sum + calculateVolume(item.dimensions),
        0,
      );

      const optimizationScore = Math.min(
        ((vehicleCapacity.weight - totalWeight) / vehicleCapacity.weight) * 100,
        ((vehicleCapacity.volume - totalVolume) / vehicleCapacity.volume) * 100,
      );

      const newPlan: LoadPlan = {
        id: `PLAN_${Date.now()}`,
        date: new Date().toISOString().split("T")[0],
        vehicleId: "TRUCK_001",
        totalPackages: optimizedItems.length,
        totalWeight,
        estimatedVolume: totalVolume,
        maxCapacity: vehicleCapacity,
        items: optimizedItems,
        optimizationScore: Math.max(0, optimizationScore),
        status: "draft",
      };

      await setItem("current_load_plan", JSON.stringify(newPlan));
      setCurrentPlan(newPlan);

      Alert.alert(
        "Optimization Complete",
        `Load plan optimized with ${optimizationScore.toFixed(1)}% efficiency.`,
      );
    } catch (error) {
      console.error("Error optimizing load:", error);
      Alert.alert(
        "Optimization Failed",
        "Failed to optimize load plan. Please try again.",
      );
    } finally {
      setIsOptimizing(false);
    }
  };

  const approvePlan = async () => {
    if (!currentPlan) return;

    try {
      const approvedPlan = { ...currentPlan, status: "approved" as const };
      await setItem("current_load_plan", JSON.stringify(approvedPlan));
      setCurrentPlan(approvedPlan);

      Alert.alert(
        "Plan Approved",
        "Load plan has been approved and is ready for execution.",
      );
    } catch (error) {
      console.error("Error approving plan:", error);
      Alert.alert(
        "Approval Failed",
        "Failed to approve load plan. Please try again.",
      );
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "#EF4444";
      case "medium":
        return "#F59E0B";
      case "low":
        return "#10B981";
      default:
        return "#6B7280";
    }
  };

  const getCapacityPercentage = (used: number, max: number) => {
    return Math.min((used / max) * 100, 100);
  };

  const getCapacityColor = (percentage: number) => {
    if (percentage > 90) return "#EF4444";
    if (percentage > 75) return "#F59E0B";
    return "#10B981";
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Truck size={32} color="#003F87" />
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Load Planning & Optimization</Text>
            <Text style={styles.headerSubtitle}>
              Optimize package loading for efficiency
            </Text>
          </View>
        </View>

        {/* Vehicle Capacity */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <BarChart3 size={24} color="#003F87" />
            <Text style={styles.cardTitle}>Vehicle Capacity</Text>
          </View>

          {currentPlan && (
            <>
              <View style={styles.capacityItem}>
                <Text style={styles.capacityLabel}>Weight</Text>
                <View style={styles.capacityBar}>
                  <View
                    style={[
                      styles.capacityFill,
                      {
                        width: `${getCapacityPercentage(currentPlan.totalWeight, vehicleCapacity.weight)}%`,
                        backgroundColor: getCapacityColor(
                          getCapacityPercentage(
                            currentPlan.totalWeight,
                            vehicleCapacity.weight,
                          ),
                        ),
                      },
                    ]}
                  />
                </View>
                <Text style={styles.capacityText}>
                  {currentPlan.totalWeight.toFixed(1)} /{" "}
                  {vehicleCapacity.weight} lbs
                </Text>
              </View>

              <View style={styles.capacityItem}>
                <Text style={styles.capacityLabel}>Volume</Text>
                <View style={styles.capacityBar}>
                  <View
                    style={[
                      styles.capacityFill,
                      {
                        width: `${getCapacityPercentage(currentPlan.estimatedVolume, vehicleCapacity.volume)}%`,
                        backgroundColor: getCapacityColor(
                          getCapacityPercentage(
                            currentPlan.estimatedVolume,
                            vehicleCapacity.volume,
                          ),
                        ),
                      },
                    ]}
                  />
                </View>
                <Text style={styles.capacityText}>
                  {currentPlan.estimatedVolume.toFixed(1)} /{" "}
                  {vehicleCapacity.volume} ft³
                </Text>
              </View>
            </>
          )}
        </View>

        {/* Optimization Controls */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Load Optimization</Text>

          {currentPlan && (
            <View style={styles.optimizationStats}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {currentPlan.totalPackages}
                </Text>
                <Text style={styles.statLabel}>Packages</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {currentPlan.optimizationScore.toFixed(1)}%
                </Text>
                <Text style={styles.statLabel}>Efficiency</Text>
              </View>
              <View style={styles.statItem}>
                <Text
                  style={[
                    styles.statValue,
                    {
                      color:
                        currentPlan.status === "approved"
                          ? "#10B981"
                          : "#F59E0B",
                    },
                  ]}
                >
                  {currentPlan.status.toUpperCase()}
                </Text>
                <Text style={styles.statLabel}>Status</Text>
              </View>
            </View>
          )}

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[
                styles.actionButton,
                styles.optimizeButton,
                isOptimizing && styles.disabledButton,
              ]}
              onPress={optimizeLoad}
              disabled={isOptimizing}
            >
              <Text style={styles.actionButtonText}>
                {isOptimizing ? "Optimizing..." : "Optimize Load"}
              </Text>
            </TouchableOpacity>

            {currentPlan && currentPlan.status === "draft" && (
              <TouchableOpacity
                style={[styles.actionButton, styles.approveButton]}
                onPress={approvePlan}
              >
                <CheckCircle size={16} color="#FFFFFF" />
                <Text style={styles.actionButtonText}>Approve</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Package List */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Package size={24} color="#003F87" />
            <Text style={styles.cardTitle}>
              Package List ({loadItems.length})
            </Text>
          </View>

          {loadItems.map((item, index) => (
            <View key={item.id} style={styles.packageItem}>
              <View style={styles.packageHeader}>
                <View style={styles.packageInfo}>
                  <Text style={styles.packageId}>{item.packageId}</Text>
                  <View
                    style={[
                      styles.priorityBadge,
                      { backgroundColor: getPriorityColor(item.priority) },
                    ]}
                  >
                    <Text style={styles.priorityText}>
                      {item.priority.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <Text style={styles.packageWeight}>{item.weight} lbs</Text>
              </View>

              <View style={styles.packageDetails}>
                <MapPin size={14} color="#6B7280" />
                <Text style={styles.packageAddress}>{item.address}</Text>
              </View>

              <View style={styles.packageDetails}>
                <Clock size={14} color="#6B7280" />
                <Text style={styles.packageTime}>
                  {item.deliveryWindow.start} - {item.deliveryWindow.end}
                </Text>
              </View>

              {item.specialInstructions && (
                <View style={styles.packageDetails}>
                  <AlertTriangle size={14} color="#F59E0B" />
                  <Text style={styles.packageInstructions}>
                    {item.specialInstructions}
                  </Text>
                </View>
              )}

              <Text style={styles.packageDimensions}>
                Dimensions: {item.dimensions.length}" × {item.dimensions.width}"
                × {item.dimensions.height}"
              </Text>

              {currentPlan && (
                <Text style={styles.loadOrder}>Load Order: #{index + 1}</Text>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerText: {
    marginLeft: 16,
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#6B7280",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1F2937",
    marginLeft: 12,
  },
  capacityItem: {
    marginBottom: 16,
  },
  capacityLabel: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 8,
  },
  capacityBar: {
    height: 8,
    backgroundColor: "#E5E7EB",
    borderRadius: 4,
    marginBottom: 4,
  },
  capacityFill: {
    height: "100%",
    borderRadius: 4,
  },
  capacityText: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "right",
  },
  optimizationStats: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 16,
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#003F87",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#6B7280",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
  },
  actionButton: {
    flex: 1,
    borderRadius: 8,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  optimizeButton: {
    backgroundColor: "#003F87",
  },
  approveButton: {
    backgroundColor: "#10B981",
  },
  disabledButton: {
    backgroundColor: "#9CA3AF",
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  packageItem: {
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#E5E7EB",
  },
  packageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  packageInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  packageId: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1F2937",
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  packageWeight: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#003F87",
  },
  packageDetails: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
    gap: 8,
  },
  packageAddress: {
    fontSize: 14,
    color: "#6B7280",
    flex: 1,
  },
  packageTime: {
    fontSize: 14,
    color: "#6B7280",
  },
  packageInstructions: {
    fontSize: 14,
    color: "#F59E0B",
    fontStyle: "italic",
    flex: 1,
  },
  packageDimensions: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 4,
  },
  loadOrder: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#003F87",
    marginTop: 4,
  },
});
