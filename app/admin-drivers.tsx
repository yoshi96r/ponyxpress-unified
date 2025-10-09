import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
} from "react-native";
import { router } from "expo-router";
import {
  Users,
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  Star,
  Clock,
  MapPin,
  Phone,
  Mail,
  Award,
  AlertCircle,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface Driver {
  id: string;
  name: string;
  email: string;
  phone: string;
  rating: number;
  status: "active" | "inactive" | "on_route";
  totalDeliveries: number;
  onTimeRate: number;
  currentRoute?: string;
  lastActive: string;
  vehicleId: string;
}

export default function AdminDriversScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showActiveOnly, setShowActiveOnly] = useState(false);
  const [drivers] = useState<Driver[]>([
    {
      id: "1",
      name: "John Smith",
      email: "john.smith@usps.gov",
      phone: "(555) 123-4567",
      rating: 4.8,
      status: "on_route",
      totalDeliveries: 1247,
      onTimeRate: 96.2,
      currentRoute: "Route 42A",
      lastActive: "2 min ago",
      vehicleId: "VH-001",
    },
    {
      id: "2",
      name: "Sarah Johnson",
      email: "sarah.johnson@usps.gov",
      phone: "(555) 234-5678",
      rating: 4.9,
      status: "active",
      totalDeliveries: 892,
      onTimeRate: 98.1,
      lastActive: "5 min ago",
      vehicleId: "VH-002",
    },
    {
      id: "3",
      name: "Mike Davis",
      email: "mike.davis@usps.gov",
      phone: "(555) 345-6789",
      rating: 4.6,
      status: "inactive",
      totalDeliveries: 2156,
      onTimeRate: 94.7,
      lastActive: "2 hours ago",
      vehicleId: "VH-003",
    },
  ]);

  const filteredDrivers = drivers.filter((driver) => {
    const matchesSearch =
      driver.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      driver.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter =
      !showActiveOnly ||
      driver.status === "active" ||
      driver.status === "on_route";
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status: Driver["status"]) => {
    switch (status) {
      case "active":
        return "#4CAF50";
      case "on_route":
        return "#2196F3";
      case "inactive":
        return "#9E9E9E";
      default:
        return "#9E9E9E";
    }
  };

  const getStatusText = (status: Driver["status"]) => {
    switch (status) {
      case "active":
        return "Available";
      case "on_route":
        return "On Route";
      case "inactive":
        return "Offline";
      default:
        return "Unknown";
    }
  };

  const handleEditDriver = (driverId: string) => {
    Alert.alert("Edit Driver", `Edit driver ${driverId}`, [
      { text: "Cancel", style: "cancel" },
      { text: "Edit", onPress: () => console.log("Edit driver:", driverId) },
    ]);
  };

  const handleDeleteDriver = (driverId: string) => {
    Alert.alert(
      "Delete Driver",
      "Are you sure you want to delete this driver?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => console.log("Delete driver:", driverId),
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Search size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search drivers..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() =>
            Alert.alert("Add Driver", "Add new driver functionality")
          }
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

      <ScrollView style={styles.driversList}>
        {filteredDrivers.map((driver) => (
          <View key={driver.id} style={styles.driverCard}>
            <View style={styles.driverHeader}>
              <View style={styles.driverInfo}>
                <Text style={styles.driverName}>{driver.name}</Text>
                <View style={styles.statusContainer}>
                  <View
                    style={[
                      styles.statusDot,
                      { backgroundColor: getStatusColor(driver.status) },
                    ]}
                  />
                  <Text
                    style={[
                      styles.statusText,
                      { color: getStatusColor(driver.status) },
                    ]}
                  >
                    {getStatusText(driver.status)}
                  </Text>
                </View>
              </View>

              <View style={styles.ratingContainer}>
                <Star size={16} color="#FFD700" fill="#FFD700" />
                <Text style={styles.ratingText}>{driver.rating}</Text>
              </View>
            </View>

            <View style={styles.driverDetails}>
              <View style={styles.detailRow}>
                <Mail size={14} color="#666" />
                <Text style={styles.detailText}>{driver.email}</Text>
              </View>

              <View style={styles.detailRow}>
                <Phone size={14} color="#666" />
                <Text style={styles.detailText}>{driver.phone}</Text>
              </View>

              {driver.currentRoute && (
                <View style={styles.detailRow}>
                  <MapPin size={14} color="#666" />
                  <Text style={styles.detailText}>{driver.currentRoute}</Text>
                </View>
              )}

              <View style={styles.detailRow}>
                <Clock size={14} color="#666" />
                <Text style={styles.detailText}>
                  Last active: {driver.lastActive}
                </Text>
              </View>
            </View>

            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{driver.totalDeliveries}</Text>
                <Text style={styles.statLabel}>Deliveries</Text>
              </View>

              <View style={styles.statItem}>
                <Text style={styles.statValue}>{driver.onTimeRate}%</Text>
                <Text style={styles.statLabel}>On-Time Rate</Text>
              </View>

              <View style={styles.statItem}>
                <Text style={styles.statValue}>{driver.vehicleId}</Text>
                <Text style={styles.statLabel}>Vehicle</Text>
              </View>
            </View>

            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, styles.editButton]}
                onPress={() => handleEditDriver(driver.id)}
              >
                <Edit size={16} color="#2196F3" />
                <Text style={[styles.actionButtonText, { color: "#2196F3" }]}>
                  Edit
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.viewButton]}
                onPress={() =>
                  router.push(`/driver-details/${driver.id}` as any)
                }
              >
                <Award size={16} color="#4CAF50" />
                <Text style={[styles.actionButtonText, { color: "#4CAF50" }]}>
                  Details
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => handleDeleteDriver(driver.id)}
              >
                <Trash2 size={16} color="#F44336" />
                <Text style={[styles.actionButtonText, { color: "#F44336" }]}>
                  Delete
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {filteredDrivers.length === 0 && (
        <View style={styles.emptyState}>
          <AlertCircle size={48} color="#ccc" />
          <Text style={styles.emptyStateText}>No drivers found</Text>
          <Text style={styles.emptyStateSubtext}>
            Try adjusting your search or filters
          </Text>
        </View>
      )}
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
  driversList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  driverCard: {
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
  driverHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  driverInfo: {
    flex: 1,
  },
  driverName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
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
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  driverDetails: {
    marginBottom: 16,
    gap: 8,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: "#666",
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 16,
    paddingVertical: 12,
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#003F87",
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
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
  editButton: {
    borderColor: "#2196F3",
    backgroundColor: "#E3F2FD",
  },
  viewButton: {
    borderColor: "#4CAF50",
    backgroundColor: "#E8F5E8",
  },
  deleteButton: {
    borderColor: "#F44336",
    backgroundColor: "#FFEBEE",
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: "500",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#666",
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: "#999",
    marginTop: 8,
    textAlign: "center",
  },
});
