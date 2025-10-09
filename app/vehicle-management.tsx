import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Truck,
  MapPin,
  Clock,
  Fuel,
  AlertTriangle,
  CheckCircle,
  Settings,
  BarChart3,
  Calendar,
  Wrench,
  Battery,
  Thermometer,
} from "lucide-react-native";

interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  licensePlate: string;
  mileage: number;
  fuelLevel: number;
  batteryLevel: number;
  engineTemp: number;
  lastMaintenance: string;
  nextMaintenance: string;
  status: "active" | "maintenance" | "inactive";
  image: string;
}

interface MaintenanceAlert {
  id: string;
  type: "oil_change" | "tire_rotation" | "brake_check" | "inspection";
  priority: "high" | "medium" | "low";
  dueDate: string;
  milesDue: number;
  description: string;
}

interface VehicleStats {
  totalMiles: number;
  avgFuelEfficiency: number;
  maintenanceCost: number;
  uptime: number;
}

const { width } = Dimensions.get("window");

export default function VehicleManagementScreen() {
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [maintenanceAlerts, setMaintenanceAlerts] = useState<
    MaintenanceAlert[]
  >([]);
  const [vehicleStats, setVehicleStats] = useState<VehicleStats>({
    totalMiles: 0,
    avgFuelEfficiency: 0,
    maintenanceCost: 0,
    uptime: 0,
  });

  useEffect(() => {
    loadVehicleData();
  }, []);

  const loadVehicleData = () => {
    // Mock vehicle data
    const mockVehicles: Vehicle[] = [
      {
        id: "1",
        make: "Ford",
        model: "Transit",
        year: 2022,
        licensePlate: "USPS-001",
        mileage: 45230,
        fuelLevel: 75,
        batteryLevel: 95,
        engineTemp: 195,
        lastMaintenance: "2024-01-01",
        nextMaintenance: "2024-04-01",
        status: "active",
        image:
          "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=200&fit=crop",
      },
      {
        id: "2",
        make: "Mercedes",
        model: "Sprinter",
        year: 2021,
        licensePlate: "USPS-002",
        mileage: 52100,
        fuelLevel: 45,
        batteryLevel: 88,
        engineTemp: 200,
        lastMaintenance: "2023-12-15",
        nextMaintenance: "2024-03-15",
        status: "active",
        image:
          "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=300&h=200&fit=crop",
      },
    ];

    const mockAlerts: MaintenanceAlert[] = [
      {
        id: "1",
        type: "oil_change",
        priority: "high",
        dueDate: "2024-02-01",
        milesDue: 500,
        description: "Oil change due in 500 miles",
      },
      {
        id: "2",
        type: "tire_rotation",
        priority: "medium",
        dueDate: "2024-02-15",
        milesDue: 1200,
        description: "Tire rotation recommended",
      },
    ];

    setVehicles(mockVehicles);
    setMaintenanceAlerts(mockAlerts);
    setSelectedVehicle(mockVehicles[0]);

    setVehicleStats({
      totalMiles: 97330,
      avgFuelEfficiency: 18.5,
      maintenanceCost: 2450,
      uptime: 94.2,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "#4CAF50";
      case "maintenance":
        return "#FF9800";
      case "inactive":
        return "#F44336";
      default:
        return "#666";
    }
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

  const getMaintenanceIcon = (type: string) => {
    switch (type) {
      case "oil_change":
        return Fuel;
      case "tire_rotation":
        return Settings;
      case "brake_check":
        return AlertTriangle;
      case "inspection":
        return CheckCircle;
      default:
        return Wrench;
    }
  };

  const scheduleMaintenanceAlert = (alert: MaintenanceAlert) => {
    Alert.alert("Schedule Maintenance", `Schedule ${alert.description}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Schedule",
        onPress: () => {
          Alert.alert("Success", "Maintenance has been scheduled");
        },
      },
    ]);
  };

  const getFuelLevelColor = (level: number) => {
    if (level > 50) return "#4CAF50";
    if (level > 25) return "#FF9800";
    return "#F44336";
  };

  const getBatteryLevelColor = (level: number) => {
    if (level > 80) return "#4CAF50";
    if (level > 50) return "#FF9800";
    return "#F44336";
  };

  const getEngineTemperatureColor = (temp: number) => {
    if (temp < 210) return "#4CAF50";
    if (temp < 230) return "#FF9800";
    return "#F44336";
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {vehicleStats.totalMiles.toLocaleString()}
          </Text>
          <Text style={styles.statLabel}>Total Miles</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{vehicleStats.avgFuelEfficiency}</Text>
          <Text style={styles.statLabel}>MPG</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>${vehicleStats.maintenanceCost}</Text>
          <Text style={styles.statLabel}>Maintenance</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{vehicleStats.uptime}%</Text>
          <Text style={styles.statLabel}>Uptime</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Vehicle Selector */}
        <View style={styles.vehicleSelector}>
          <Text style={styles.sectionTitle}>Select Vehicle</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {vehicles.map((vehicle) => (
              <TouchableOpacity
                key={vehicle.id}
                style={[
                  styles.vehicleCard,
                  selectedVehicle?.id === vehicle.id &&
                    styles.vehicleCardSelected,
                ]}
                onPress={() => setSelectedVehicle(vehicle)}
              >
                <Image
                  source={{ uri: vehicle.image }}
                  style={styles.vehicleImage}
                />
                <View style={styles.vehicleInfo}>
                  <Text style={styles.vehicleName}>
                    {vehicle.year} {vehicle.make} {vehicle.model}
                  </Text>
                  <Text style={styles.licensePlate}>
                    {vehicle.licensePlate}
                  </Text>
                  <View style={styles.vehicleStatus}>
                    <View
                      style={[
                        styles.statusDot,
                        { backgroundColor: getStatusColor(vehicle.status) },
                      ]}
                    />
                    <Text style={styles.statusText}>
                      {vehicle.status.toUpperCase()}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {selectedVehicle && (
          <>
            {/* Vehicle Details */}
            <View style={styles.vehicleDetails}>
              <Text style={styles.sectionTitle}>Vehicle Status</Text>

              <View style={styles.detailsGrid}>
                <View style={styles.detailItem}>
                  <View style={styles.detailIcon}>
                    <MapPin size={20} color="#666" />
                  </View>
                  <View style={styles.detailInfo}>
                    <Text style={styles.detailLabel}>Mileage</Text>
                    <Text style={styles.detailValue}>
                      {selectedVehicle.mileage.toLocaleString()} mi
                    </Text>
                  </View>
                </View>

                <View style={styles.detailItem}>
                  <View style={styles.detailIcon}>
                    <Fuel
                      size={20}
                      color={getFuelLevelColor(selectedVehicle.fuelLevel)}
                    />
                  </View>
                  <View style={styles.detailInfo}>
                    <Text style={styles.detailLabel}>Fuel Level</Text>
                    <Text
                      style={[
                        styles.detailValue,
                        { color: getFuelLevelColor(selectedVehicle.fuelLevel) },
                      ]}
                    >
                      {selectedVehicle.fuelLevel}%
                    </Text>
                  </View>
                </View>

                <View style={styles.detailItem}>
                  <View style={styles.detailIcon}>
                    <Battery
                      size={20}
                      color={getBatteryLevelColor(selectedVehicle.batteryLevel)}
                    />
                  </View>
                  <View style={styles.detailInfo}>
                    <Text style={styles.detailLabel}>Battery</Text>
                    <Text
                      style={[
                        styles.detailValue,
                        {
                          color: getBatteryLevelColor(
                            selectedVehicle.batteryLevel,
                          ),
                        },
                      ]}
                    >
                      {selectedVehicle.batteryLevel}%
                    </Text>
                  </View>
                </View>

                <View style={styles.detailItem}>
                  <View style={styles.detailIcon}>
                    <Thermometer
                      size={20}
                      color={getEngineTemperatureColor(
                        selectedVehicle.engineTemp,
                      )}
                    />
                  </View>
                  <View style={styles.detailInfo}>
                    <Text style={styles.detailLabel}>Engine Temp</Text>
                    <Text
                      style={[
                        styles.detailValue,
                        {
                          color: getEngineTemperatureColor(
                            selectedVehicle.engineTemp,
                          ),
                        },
                      ]}
                    >
                      {selectedVehicle.engineTemp}°F
                    </Text>
                  </View>
                </View>
              </View>

              {/* Maintenance Info */}
              <View style={styles.maintenanceInfo}>
                <View style={styles.maintenanceItem}>
                  <Calendar size={16} color="#666" />
                  <Text style={styles.maintenanceText}>
                    Last: {selectedVehicle.lastMaintenance}
                  </Text>
                </View>
                <View style={styles.maintenanceItem}>
                  <Calendar size={16} color="#FF9800" />
                  <Text style={styles.maintenanceText}>
                    Next: {selectedVehicle.nextMaintenance}
                  </Text>
                </View>
              </View>
            </View>

            {/* Maintenance Alerts */}
            <View style={styles.alertsSection}>
              <Text style={styles.sectionTitle}>Maintenance Alerts</Text>

              {maintenanceAlerts.map((alert) => {
                const IconComponent = getMaintenanceIcon(alert.type);

                return (
                  <TouchableOpacity
                    key={alert.id}
                    style={styles.alertItem}
                    onPress={() => scheduleMaintenanceAlert(alert)}
                  >
                    <View style={styles.alertIcon}>
                      <IconComponent
                        size={20}
                        color={getPriorityColor(alert.priority)}
                      />
                    </View>

                    <View style={styles.alertInfo}>
                      <Text style={styles.alertDescription}>
                        {alert.description}
                      </Text>
                      <Text style={styles.alertDue}>
                        Due: {alert.dueDate} ({alert.milesDue} miles)
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.priorityBadge,
                        { backgroundColor: getPriorityColor(alert.priority) },
                      ]}
                    >
                      <Text style={styles.priorityText}>
                        {alert.priority.toUpperCase()}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Quick Actions */}
            <View style={styles.actionsSection}>
              <Text style={styles.sectionTitle}>Quick Actions</Text>

              <View style={styles.actionsGrid}>
                <TouchableOpacity style={styles.actionButton}>
                  <Fuel size={24} color="#003F87" />
                  <Text style={styles.actionText}>Fuel Log</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionButton}>
                  <Wrench size={24} color="#003F87" />
                  <Text style={styles.actionText}>Maintenance</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionButton}>
                  <BarChart3 size={24} color="#003F87" />
                  <Text style={styles.actionText}>Reports</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionButton}>
                  <AlertTriangle size={24} color="#003F87" />
                  <Text style={styles.actionText}>Issues</Text>
                </TouchableOpacity>
              </View>
            </View>
          </>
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
  statsContainer: {
    flexDirection: "row",
    backgroundColor: "#003F87",
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#B3D9FF",
  },
  vehicleSelector: {
    backgroundColor: "#fff",
    paddingVertical: 20,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  vehicleCard: {
    width: width * 0.7,
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    borderWidth: 2,
    borderColor: "transparent",
  },
  vehicleCardSelected: {
    borderColor: "#003F87",
    backgroundColor: "#E3F2FD",
  },
  vehicleImage: {
    width: "100%",
    height: 120,
    borderRadius: 8,
    marginBottom: 12,
  },
  vehicleInfo: {
    alignItems: "center",
  },
  vehicleName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  licensePlate: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  vehicleStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },
  vehicleDetails: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 20,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    width: "45%",
    gap: 12,
  },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
  },
  detailInfo: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  maintenanceInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
  },
  maintenanceItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  maintenanceText: {
    fontSize: 14,
    color: "#666",
  },
  alertsSection: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  alertItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    gap: 12,
  },
  alertIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  alertInfo: {
    flex: 1,
  },
  alertDescription: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 2,
  },
  alertDue: {
    fontSize: 12,
    color: "#666",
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
  actionsSection: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  actionButton: {
    width: "47%",
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    gap: 8,
  },
  actionText: {
    fontSize: 14,
    color: "#003F87",
    fontWeight: "600",
  },
});
