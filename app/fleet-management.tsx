import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Truck,
  MapPin,
  Fuel,
  AlertTriangle,
  CheckCircle,
  Clock,
  Settings,
  RefreshCw,
  Battery,
  Wrench,
  Navigation,
} from "lucide-react-native";

interface Vehicle {
  id: string;
  vehicleNumber: string;
  driverName: string;
  driverId: string;
  status: "active" | "idle" | "maintenance" | "offline";
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  fuel: {
    level: number;
    range: number;
    efficiency: number;
  };
  maintenance: {
    nextService: Date;
    mileage: number;
    alerts: string[];
  };
  performance: {
    deliveries: number;
    onTimeRate: number;
    fuelEfficiency: number;
    customerRating: number;
  };
  health: {
    engine: "good" | "warning" | "critical";
    brakes: "good" | "warning" | "critical";
    tires: "good" | "warning" | "critical";
    battery: number;
    temperature: number;
  };
  route: {
    totalStops: number;
    completedStops: number;
    estimatedCompletion: Date;
  };
}

interface FleetStats {
  totalVehicles: number;
  activeVehicles: number;
  idleVehicles: number;
  maintenanceVehicles: number;
  averageFuelLevel: number;
  totalDeliveries: number;
  onTimePerformance: number;
  fuelEfficiency: number;
}

export default function FleetManagementScreen() {
  const insets = useSafeAreaInsets();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [fleetStats, setFleetStats] = useState<FleetStats | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<
    "all" | "active" | "idle" | "maintenance" | "alerts"
  >("all");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadFleetData();
  }, []);

  const loadFleetData = () => {
    const mockVehicles: Vehicle[] = [
      {
        id: "1",
        vehicleNumber: "USPS-001",
        driverName: "John Smith",
        driverId: "D001",
        status: "active",
        location: {
          latitude: 40.7128,
          longitude: -74.006,
          address: "123 Main St, New York, NY",
        },
        fuel: {
          level: 75,
          range: 180,
          efficiency: 12.5,
        },
        maintenance: {
          nextService: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
          mileage: 45230,
          alerts: [],
        },
        performance: {
          deliveries: 23,
          onTimeRate: 94,
          fuelEfficiency: 12.5,
          customerRating: 4.8,
        },
        health: {
          engine: "good",
          brakes: "good",
          tires: "warning",
          battery: 85,
          temperature: 195,
        },
        route: {
          totalStops: 35,
          completedStops: 23,
          estimatedCompletion: new Date(Date.now() + 4 * 60 * 60 * 1000),
        },
      },
      {
        id: "2",
        vehicleNumber: "USPS-002",
        driverName: "Sarah Johnson",
        driverId: "D002",
        status: "idle",
        location: {
          latitude: 40.7589,
          longitude: -73.9851,
          address: "USPS Distribution Center",
        },
        fuel: {
          level: 45,
          range: 108,
          efficiency: 11.8,
        },
        maintenance: {
          nextService: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
          mileage: 52100,
          alerts: ["Low tire pressure", "Oil change due"],
        },
        performance: {
          deliveries: 18,
          onTimeRate: 89,
          fuelEfficiency: 11.8,
          customerRating: 4.6,
        },
        health: {
          engine: "good",
          brakes: "warning",
          tires: "critical",
          battery: 72,
          temperature: 210,
        },
        route: {
          totalStops: 0,
          completedStops: 0,
          estimatedCompletion: new Date(),
        },
      },
      {
        id: "3",
        vehicleNumber: "USPS-003",
        driverName: "Mike Davis",
        driverId: "D003",
        status: "maintenance",
        location: {
          latitude: 40.7505,
          longitude: -73.9934,
          address: "Service Center",
        },
        fuel: {
          level: 90,
          range: 216,
          efficiency: 13.2,
        },
        maintenance: {
          nextService: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          mileage: 48750,
          alerts: ["Scheduled maintenance in progress"],
        },
        performance: {
          deliveries: 0,
          onTimeRate: 92,
          fuelEfficiency: 13.2,
          customerRating: 4.7,
        },
        health: {
          engine: "good",
          brakes: "good",
          tires: "good",
          battery: 88,
          temperature: 185,
        },
        route: {
          totalStops: 0,
          completedStops: 0,
          estimatedCompletion: new Date(),
        },
      },
    ];

    setVehicles(mockVehicles);

    const stats: FleetStats = {
      totalVehicles: mockVehicles.length,
      activeVehicles: mockVehicles.filter((v) => v.status === "active").length,
      idleVehicles: mockVehicles.filter((v) => v.status === "idle").length,
      maintenanceVehicles: mockVehicles.filter(
        (v) => v.status === "maintenance",
      ).length,
      averageFuelLevel:
        mockVehicles.reduce((sum, v) => sum + v.fuel.level, 0) /
        mockVehicles.length,
      totalDeliveries: mockVehicles.reduce(
        (sum, v) => sum + v.performance.deliveries,
        0,
      ),
      onTimePerformance:
        mockVehicles.reduce((sum, v) => sum + v.performance.onTimeRate, 0) /
        mockVehicles.length,
      fuelEfficiency:
        mockVehicles.reduce((sum, v) => sum + v.fuel.efficiency, 0) /
        mockVehicles.length,
    };

    setFleetStats(stats);
  };

  const refreshFleetData = async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    loadFleetData();
    setRefreshing(false);
  };

  const getStatusColor = (status: Vehicle["status"]) => {
    switch (status) {
      case "active":
        return "#28a745";
      case "idle":
        return "#ffc107";
      case "maintenance":
        return "#dc3545";
      case "offline":
        return "#6c757d";
      default:
        return "#6c757d";
    }
  };

  const getHealthColor = (health: "good" | "warning" | "critical") => {
    switch (health) {
      case "good":
        return "#28a745";
      case "warning":
        return "#ffc107";
      case "critical":
        return "#dc3545";
      default:
        return "#6c757d";
    }
  };

  const filteredVehicles = vehicles.filter((vehicle) => {
    switch (selectedFilter) {
      case "active":
        return vehicle.status === "active";
      case "idle":
        return vehicle.status === "idle";
      case "maintenance":
        return vehicle.status === "maintenance";
      case "alerts":
        return (
          vehicle.maintenance.alerts.length > 0 ||
          vehicle.health.engine !== "good" ||
          vehicle.health.brakes !== "good" ||
          vehicle.health.tires !== "good"
        );
      default:
        return true;
    }
  });

  const renderVehicleCard = ({ item }: { item: Vehicle }) => (
    <TouchableOpacity
      style={styles.vehicleCard}
      onPress={() =>
        Alert.alert("Vehicle Details", `View details for ${item.vehicleNumber}`)
      }
    >
      <View style={styles.vehicleHeader}>
        <View style={styles.vehicleInfo}>
          <Text style={styles.vehicleNumber}>{item.vehicleNumber}</Text>
          <Text style={styles.driverName}>{item.driverName}</Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) },
          ]}
        >
          <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.vehicleDetails}>
        <View style={styles.locationRow}>
          <MapPin size={16} color="#666" />
          <Text style={styles.locationText} numberOfLines={1}>
            {item.location.address}
          </Text>
        </View>

        <View style={styles.metricsRow}>
          <View style={styles.metric}>
            <Fuel size={16} color="#666" />
            <Text style={styles.metricText}>{item.fuel.level}%</Text>
          </View>
          <View style={styles.metric}>
            <Navigation size={16} color="#666" />
            <Text style={styles.metricText}>
              {item.route.completedStops}/{item.route.totalStops}
            </Text>
          </View>
          <View style={styles.metric}>
            <Battery size={16} color="#666" />
            <Text style={styles.metricText}>{item.health.battery}%</Text>
          </View>
        </View>

        <View style={styles.healthRow}>
          <View style={styles.healthItem}>
            <View
              style={[
                styles.healthIndicator,
                { backgroundColor: getHealthColor(item.health.engine) },
              ]}
            />
            <Text style={styles.healthLabel}>Engine</Text>
          </View>
          <View style={styles.healthItem}>
            <View
              style={[
                styles.healthIndicator,
                { backgroundColor: getHealthColor(item.health.brakes) },
              ]}
            />
            <Text style={styles.healthLabel}>Brakes</Text>
          </View>
          <View style={styles.healthItem}>
            <View
              style={[
                styles.healthIndicator,
                { backgroundColor: getHealthColor(item.health.tires) },
              ]}
            />
            <Text style={styles.healthLabel}>Tires</Text>
          </View>
        </View>

        {item.maintenance.alerts.length > 0 && (
          <View style={styles.alertsContainer}>
            <AlertTriangle size={16} color="#dc3545" />
            <Text style={styles.alertText}>
              {item.maintenance.alerts.length} alert(s)
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Fleet Management</Text>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={refreshFleetData}
          disabled={refreshing}
        >
          <RefreshCw size={20} color="#003F87" />
        </TouchableOpacity>
      </View>

      {fleetStats && (
        <View style={styles.statsContainer}>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Truck size={24} color="#003F87" />
              <Text style={styles.statValue}>{fleetStats.totalVehicles}</Text>
              <Text style={styles.statLabel}>Total Vehicles</Text>
            </View>
            <View style={styles.statCard}>
              <CheckCircle size={24} color="#28a745" />
              <Text style={styles.statValue}>{fleetStats.activeVehicles}</Text>
              <Text style={styles.statLabel}>Active</Text>
            </View>
            <View style={styles.statCard}>
              <Clock size={24} color="#ffc107" />
              <Text style={styles.statValue}>{fleetStats.idleVehicles}</Text>
              <Text style={styles.statLabel}>Idle</Text>
            </View>
            <View style={styles.statCard}>
              <Wrench size={24} color="#dc3545" />
              <Text style={styles.statValue}>
                {fleetStats.maintenanceVehicles}
              </Text>
              <Text style={styles.statLabel}>Maintenance</Text>
            </View>
          </View>

          <View style={styles.performanceStats}>
            <View style={styles.performanceStat}>
              <Text style={styles.performanceValue}>
                {fleetStats.averageFuelLevel.toFixed(0)}%
              </Text>
              <Text style={styles.performanceLabel}>Avg Fuel</Text>
            </View>
            <View style={styles.performanceStat}>
              <Text style={styles.performanceValue}>
                {fleetStats.totalDeliveries}
              </Text>
              <Text style={styles.performanceLabel}>Deliveries</Text>
            </View>
            <View style={styles.performanceStat}>
              <Text style={styles.performanceValue}>
                {fleetStats.onTimePerformance.toFixed(0)}%
              </Text>
              <Text style={styles.performanceLabel}>On Time</Text>
            </View>
            <View style={styles.performanceStat}>
              <Text style={styles.performanceValue}>
                {fleetStats.fuelEfficiency.toFixed(1)} MPG
              </Text>
              <Text style={styles.performanceLabel}>Efficiency</Text>
            </View>
          </View>
        </View>
      )}

      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {(["all", "active", "idle", "maintenance", "alerts"] as const).map(
            (filter) => (
              <TouchableOpacity
                key={filter}
                style={[
                  styles.filterChip,
                  selectedFilter === filter && styles.activeFilterChip,
                ]}
                onPress={() => setSelectedFilter(filter)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    selectedFilter === filter && styles.activeFilterChipText,
                  ]}
                >
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                </Text>
              </TouchableOpacity>
            ),
          )}
        </ScrollView>
      </View>

      <View style={styles.vehiclesHeader}>
        <Text style={styles.vehiclesTitle}>
          Vehicles ({filteredVehicles.length})
        </Text>
        <TouchableOpacity style={styles.settingsButton}>
          <Settings size={20} color="#003F87" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredVehicles}
        renderItem={renderVehicleCard}
        keyExtractor={(item) => item.id}
        style={styles.vehiclesList}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={refreshFleetData}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#003F87",
  },
  refreshButton: {
    padding: 8,
  },
  statsContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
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
  performanceStats: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
  },
  performanceStat: {
    flex: 1,
    alignItems: "center",
  },
  performanceValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#003F87",
    marginBottom: 4,
  },
  performanceLabel: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
  },
  filtersContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  filterChip: {
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
  },
  activeFilterChip: {
    backgroundColor: "#003F87",
  },
  filterChipText: {
    fontSize: 14,
    color: "#003F87",
    fontWeight: "600",
  },
  activeFilterChipText: {
    color: "#fff",
  },
  vehiclesHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  vehiclesTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#003F87",
  },
  settingsButton: {
    padding: 8,
  },
  vehiclesList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  vehicleCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  vehicleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleNumber: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#003F87",
    marginBottom: 4,
  },
  driverName: {
    fontSize: 14,
    color: "#666",
  },
  statusBadge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#fff",
  },
  vehicleDetails: {
    gap: 12,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  locationText: {
    flex: 1,
    fontSize: 14,
    color: "#666",
  },
  metricsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  metric: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metricText: {
    fontSize: 14,
    color: "#333",
    fontWeight: "600",
  },
  healthRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  healthItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  healthIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  healthLabel: {
    fontSize: 12,
    color: "#666",
  },
  alertsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#fff5f5",
    borderRadius: 6,
    padding: 8,
  },
  alertText: {
    fontSize: 12,
    color: "#dc3545",
    fontWeight: "600",
  },
});
