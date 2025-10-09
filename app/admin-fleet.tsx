import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
} from "react-native";
import { router } from "expo-router";
import {
  Truck,
  Search,
  Filter,
  Plus,
  Edit,
  Wrench,
  Fuel,
  MapPin,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  Battery,
} from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Vehicle {
  id: string;
  plateNumber: string;
  model: string;
  year: number;
  status: "active" | "maintenance" | "inactive";
  driverId?: string;
  driverName?: string;
  mileage: number;
  fuelLevel: number;
  lastMaintenance: string;
  nextMaintenance: string;
  location: string;
  batteryLevel?: number;
  issues: string[];
}

export default function AdminFleetScreen() {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");
  const [showActiveOnly, setShowActiveOnly] = useState(false);
  const [vehicles] = useState<Vehicle[]>([
    {
      id: "1",
      plateNumber: "USPS-001",
      model: "Ford Transit",
      year: 2022,
      status: "active",
      driverId: "1",
      driverName: "John Smith",
      mileage: 45230,
      fuelLevel: 78,
      lastMaintenance: "2024-01-15",
      nextMaintenance: "2024-04-15",
      location: "Route 42A - Downtown",
      batteryLevel: 95,
      issues: [],
    },
    {
      id: "2",
      plateNumber: "USPS-002",
      model: "Mercedes Sprinter",
      year: 2021,
      status: "maintenance",
      mileage: 67890,
      fuelLevel: 45,
      lastMaintenance: "2024-02-01",
      nextMaintenance: "2024-05-01",
      location: "Maintenance Bay 3",
      batteryLevel: 88,
      issues: ["Brake pads replacement", "Oil change"],
    },
    {
      id: "3",
      plateNumber: "USPS-003",
      model: "Ford Transit",
      year: 2020,
      status: "active",
      driverId: "2",
      driverName: "Sarah Johnson",
      mileage: 89450,
      fuelLevel: 92,
      lastMaintenance: "2024-01-20",
      nextMaintenance: "2024-04-20",
      location: "Route 15B - Suburbs",
      batteryLevel: 91,
      issues: [],
    },
  ]);

  const filteredVehicles = vehicles.filter((vehicle) => {
    const matchesSearch =
      vehicle.plateNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vehicle.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (vehicle.driverName &&
        vehicle.driverName.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFilter = !showActiveOnly || vehicle.status === "active";
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status: Vehicle["status"]) => {
    switch (status) {
      case "active":
        return "#4CAF50";
      case "maintenance":
        return "#FF9800";
      case "inactive":
        return "#9E9E9E";
      default:
        return "#9E9E9E";
    }
  };

  const getStatusText = (status: Vehicle["status"]) => {
    switch (status) {
      case "active":
        return "Active";
      case "maintenance":
        return "Maintenance";
      case "inactive":
        return "Inactive";
      default:
        return "Unknown";
    }
  };

  const getFuelLevelColor = (level: number) => {
    if (level > 50) return "#4CAF50";
    if (level > 25) return "#FF9800";
    return "#F44336";
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Search size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search vehicles..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => console.log("Add vehicle")}
        >
          <Plus size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.filterContainer}>
        <View style={styles.filterRow}>
          <Text style={styles.filterLabel}>Active Only</Text>
          <Switch
            value={showActiveOnly}
            onValueChange={setShowActiveOnly}
            trackColor={{ false: "#E0E0E0", true: "#003F87" }}
            thumbColor={showActiveOnly ? "#fff" : "#f4f3f4"}
          />
        </View>

        <TouchableOpacity style={styles.filterButton}>
          <Filter size={16} color="#666" />
          <Text style={styles.filterButtonText}>More Filters</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.vehiclesList}>
        {filteredVehicles.map((vehicle) => (
          <View key={vehicle.id} style={styles.vehicleCard}>
            <View style={styles.vehicleHeader}>
              <View style={styles.vehicleInfo}>
                <Text style={styles.plateNumber}>{vehicle.plateNumber}</Text>
                <Text style={styles.vehicleModel}>
                  {vehicle.year} {vehicle.model}
                </Text>
                <View style={styles.statusContainer}>
                  <View
                    style={[
                      styles.statusDot,
                      { backgroundColor: getStatusColor(vehicle.status) },
                    ]}
                  />
                  <Text
                    style={[
                      styles.statusText,
                      { color: getStatusColor(vehicle.status) },
                    ]}
                  >
                    {getStatusText(vehicle.status)}
                  </Text>
                </View>
              </View>

              <View style={styles.vehicleActions}>
                <TouchableOpacity style={styles.actionIcon}>
                  <Edit size={20} color="#666" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionIcon}>
                  <Wrench size={20} color="#666" />
                </TouchableOpacity>
              </View>
            </View>

            {vehicle.driverName && (
              <View style={styles.driverInfo}>
                <Text style={styles.driverLabel}>Assigned Driver:</Text>
                <Text style={styles.driverName}>{vehicle.driverName}</Text>
              </View>
            )}

            <View style={styles.locationInfo}>
              <MapPin size={16} color="#666" />
              <Text style={styles.locationText}>{vehicle.location}</Text>
            </View>

            <View style={styles.metricsContainer}>
              <View style={styles.metricItem}>
                <View style={styles.metricHeader}>
                  <Fuel
                    size={16}
                    color={getFuelLevelColor(vehicle.fuelLevel)}
                  />
                  <Text style={styles.metricLabel}>Fuel</Text>
                </View>
                <Text
                  style={[
                    styles.metricValue,
                    { color: getFuelLevelColor(vehicle.fuelLevel) },
                  ]}
                >
                  {vehicle.fuelLevel}%
                </Text>
              </View>

              <View style={styles.metricItem}>
                <View style={styles.metricHeader}>
                  <Truck size={16} color="#666" />
                  <Text style={styles.metricLabel}>Mileage</Text>
                </View>
                <Text style={styles.metricValue}>
                  {vehicle.mileage.toLocaleString()}
                </Text>
              </View>

              {vehicle.batteryLevel && (
                <View style={styles.metricItem}>
                  <View style={styles.metricHeader}>
                    <Battery size={16} color="#4CAF50" />
                    <Text style={styles.metricLabel}>Battery</Text>
                  </View>
                  <Text style={styles.metricValue}>
                    {vehicle.batteryLevel}%
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.maintenanceInfo}>
              <View style={styles.maintenanceItem}>
                <Calendar size={14} color="#666" />
                <Text style={styles.maintenanceText}>
                  Last: {vehicle.lastMaintenance}
                </Text>
              </View>
              <View style={styles.maintenanceItem}>
                <Clock size={14} color="#666" />
                <Text style={styles.maintenanceText}>
                  Next: {vehicle.nextMaintenance}
                </Text>
              </View>
            </View>

            {vehicle.issues.length > 0 && (
              <View style={styles.issuesContainer}>
                <View style={styles.issuesHeader}>
                  <AlertTriangle size={16} color="#F44336" />
                  <Text style={styles.issuesTitle}>Active Issues</Text>
                </View>
                {vehicle.issues.map((issue, index) => (
                  <Text key={index} style={styles.issueText}>
                    • {issue}
                  </Text>
                ))}
              </View>
            )}

            {vehicle.issues.length === 0 && vehicle.status === "active" && (
              <View style={styles.healthyStatus}>
                <CheckCircle size={16} color="#4CAF50" />
                <Text style={styles.healthyText}>
                  Vehicle in good condition
                </Text>
              </View>
            )}

            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, styles.trackButton]}
                onPress={() =>
                  router.push(`/vehicle-tracking/${vehicle.id}` as any)
                }
              >
                <MapPin size={16} color="#2196F3" />
                <Text style={[styles.actionButtonText, { color: "#2196F3" }]}>
                  Track
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.maintenanceButton]}
                onPress={() =>
                  router.push(`/vehicle-maintenance/${vehicle.id}` as any)
                }
              >
                <Wrench size={16} color="#FF9800" />
                <Text style={[styles.actionButtonText, { color: "#FF9800" }]}>
                  Maintenance
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.detailsButton]}
                onPress={() =>
                  router.push(`/vehicle-details/${vehicle.id}` as any)
                }
              >
                <Truck size={16} color="#4CAF50" />
                <Text style={[styles.actionButtonText, { color: "#4CAF50" }]}>
                  Details
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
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
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
    gap: 12,
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#333",
  },
  addButton: {
    backgroundColor: "#003F87",
    borderRadius: 12,
    padding: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  filterContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  filterLabel: {
    fontSize: 16,
    color: "#333",
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#fff",
    borderRadius: 8,
  },
  filterButtonText: {
    fontSize: 14,
    color: "#666",
  },
  vehiclesList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  vehicleCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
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
  plateNumber: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 2,
  },
  vehicleModel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 6,
  },
  statusContainer: {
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
    fontSize: 14,
    fontWeight: "500",
  },
  vehicleActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionIcon: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: "#f5f5f5",
  },
  driverInfo: {
    flexDirection: "row",
    marginBottom: 8,
  },
  driverLabel: {
    fontSize: 14,
    color: "#666",
    marginRight: 8,
  },
  driverName: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
  locationInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 16,
  },
  locationText: {
    fontSize: 14,
    color: "#666",
  },
  metricsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 16,
    paddingVertical: 12,
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
  },
  metricItem: {
    alignItems: "center",
  },
  metricHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: "#666",
  },
  metricValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  maintenanceInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  maintenanceItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  maintenanceText: {
    fontSize: 12,
    color: "#666",
  },
  issuesContainer: {
    backgroundColor: "#FFF3E0",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  issuesHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  issuesTitle: {
    fontSize: 14,
    fontWeight: "500",
    color: "#F44336",
  },
  issueText: {
    fontSize: 12,
    color: "#666",
    marginBottom: 2,
  },
  healthyStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  healthyText: {
    fontSize: 14,
    color: "#4CAF50",
    fontWeight: "500",
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  trackButton: {
    borderColor: "#2196F3",
    backgroundColor: "#E3F2FD",
  },
  maintenanceButton: {
    borderColor: "#FF9800",
    backgroundColor: "#FFF3E0",
  },
  detailsButton: {
    borderColor: "#4CAF50",
    backgroundColor: "#E8F5E8",
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: "500",
  },
});
