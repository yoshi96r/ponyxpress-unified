import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Package,
  Search,
  MapPin,
  Clock,
  CheckCircle,
  AlertTriangle,
  Truck,
  User,
  Phone,
  Camera,
  Navigation,
  Filter,
} from "lucide-react-native";
import { router } from "expo-router";

interface PackageDetails {
  id: string;
  trackingNumber: string;
  status:
    | "pending"
    | "in_transit"
    | "out_for_delivery"
    | "delivered"
    | "failed"
    | "returned";
  priority: "standard" | "express" | "priority";
  recipient: {
    name: string;
    address: string;
    phone?: string;
    instructions?: string;
  };
  dimensions: {
    weight: number;
    length: number;
    width: number;
    height: number;
  };
  timeline: {
    timestamp: string;
    status: string;
    location: string;
    description: string;
  }[];
  estimatedDelivery: string;
  actualDelivery?: string;
  signature?: string;
  photo?: string;
  notes?: string;
}

export default function AdvancedPackageTrackingScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [packages, setPackages] = useState<PackageDetails[]>([]);
  const [filteredPackages, setFilteredPackages] = useState<PackageDetails[]>(
    [],
  );
  const [selectedPackage, setSelectedPackage] = useState<PackageDetails | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("all");

  useEffect(() => {
    loadPackages();
  }, []);

  useEffect(() => {
    filterPackages();
  }, [packages, searchQuery, filterStatus]);

  const loadPackages = async () => {
    setLoading(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const mockPackages: PackageDetails[] = [
      {
        id: "1",
        trackingNumber: "9400110897700000000001",
        status: "out_for_delivery",
        priority: "express",
        recipient: {
          name: "John Smith",
          address: "123 Main Street, New York, NY 10001",
          phone: "+1 (555) 123-4567",
          instructions: "Leave at front door if no answer",
        },
        dimensions: {
          weight: 2.5,
          length: 12,
          width: 8,
          height: 4,
        },
        timeline: [
          {
            timestamp: "2024-01-15T08:00:00Z",
            status: "Package received",
            location: "New York Distribution Center",
            description: "Package received at facility",
          },
          {
            timestamp: "2024-01-15T10:30:00Z",
            status: "In transit",
            location: "New York Distribution Center",
            description: "Package sorted and loaded for delivery",
          },
          {
            timestamp: "2024-01-15T14:00:00Z",
            status: "Out for delivery",
            location: "Local Delivery Vehicle",
            description: "Package loaded on delivery vehicle",
          },
        ],
        estimatedDelivery: "2024-01-15T17:00:00Z",
      },
      {
        id: "2",
        trackingNumber: "9400110897700000000002",
        status: "delivered",
        priority: "standard",
        recipient: {
          name: "Sarah Johnson",
          address: "456 Oak Avenue, Brooklyn, NY 11201",
          phone: "+1 (555) 987-6543",
        },
        dimensions: {
          weight: 1.2,
          length: 10,
          width: 6,
          height: 2,
        },
        timeline: [
          {
            timestamp: "2024-01-14T09:00:00Z",
            status: "Package received",
            location: "Brooklyn Distribution Center",
            description: "Package received at facility",
          },
          {
            timestamp: "2024-01-14T11:00:00Z",
            status: "In transit",
            location: "Brooklyn Distribution Center",
            description: "Package sorted and loaded for delivery",
          },
          {
            timestamp: "2024-01-14T15:30:00Z",
            status: "Out for delivery",
            location: "Local Delivery Vehicle",
            description: "Package loaded on delivery vehicle",
          },
          {
            timestamp: "2024-01-14T16:45:00Z",
            status: "Delivered",
            location: "456 Oak Avenue",
            description: "Package delivered to recipient",
          },
        ],
        estimatedDelivery: "2024-01-14T17:00:00Z",
        actualDelivery: "2024-01-14T16:45:00Z",
        signature: "S. Johnson",
      },
    ];

    setPackages(mockPackages);
    setLoading(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPackages();
    setRefreshing(false);
  };

  const filterPackages = () => {
    let filtered = packages;

    if (searchQuery.trim()) {
      filtered = filtered.filter(
        (pkg) =>
          pkg.trackingNumber
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          pkg.recipient.name
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          pkg.recipient.address
            .toLowerCase()
            .includes(searchQuery.toLowerCase()),
      );
    }

    if (filterStatus !== "all") {
      filtered = filtered.filter((pkg) => pkg.status === filterStatus);
    }

    setFilteredPackages(filtered);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "delivered":
        return "#4CAF50";
      case "out_for_delivery":
        return "#2196F3";
      case "in_transit":
        return "#FF9800";
      case "failed":
        return "#F44336";
      case "returned":
        return "#9C27B0";
      default:
        return "#666";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "delivered":
        return CheckCircle;
      case "out_for_delivery":
        return Truck;
      case "in_transit":
        return Navigation;
      case "failed":
        return AlertTriangle;
      case "returned":
        return AlertTriangle;
      default:
        return Package;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "express":
        return "#F44336";
      case "priority":
        return "#FF9800";
      default:
        return "#666";
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const navigateToPackage = (pkg: PackageDetails) => {
    // Navigate to map with package location
    router.push("/map");
  };

  const callRecipient = (phone: string) => {
    Alert.alert("Call Recipient", `Call ${phone}?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Call", onPress: () => console.log("Calling:", phone) },
    ]);
  };

  const takePhoto = (packageId: string) => {
    router.push("/scanner"); // Reuse scanner for photo capture
  };

  const captureSignature = (packageId: string) => {
    router.push("/signature");
  };

  if (selectedPackage) {
    return (
      <SafeAreaView style={styles.container} edges={["bottom"]}>
        <View style={styles.detailHeader}>
          <TouchableOpacity
            onPress={() => setSelectedPackage(null)}
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.detailTitle}>Package Details</Text>
        </View>

        <ScrollView style={styles.detailContent}>
          <View style={styles.detailCard}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Tracking Number</Text>
              <Text style={styles.detailValue}>
                {selectedPackage.trackingNumber}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Status</Text>
              <View style={styles.statusContainer}>
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: getStatusColor(selectedPackage.status) },
                  ]}
                />
                <Text
                  style={[
                    styles.statusText,
                    { color: getStatusColor(selectedPackage.status) },
                  ]}
                >
                  {selectedPackage.status.replace("_", " ").toUpperCase()}
                </Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Priority</Text>
              <Text
                style={[
                  styles.priorityText,
                  { color: getPriorityColor(selectedPackage.priority) },
                ]}
              >
                {selectedPackage.priority.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.detailCard}>
            <Text style={styles.cardTitle}>Recipient Information</Text>
            <View style={styles.recipientInfo}>
              <User size={20} color="#003F87" />
              <Text style={styles.recipientName}>
                {selectedPackage.recipient.name}
              </Text>
            </View>
            <View style={styles.recipientInfo}>
              <MapPin size={20} color="#003F87" />
              <Text style={styles.recipientAddress}>
                {selectedPackage.recipient.address}
              </Text>
            </View>
            {selectedPackage.recipient.phone && (
              <TouchableOpacity
                style={styles.recipientInfo}
                onPress={() => callRecipient(selectedPackage.recipient.phone!)}
              >
                <Phone size={20} color="#003F87" />
                <Text style={styles.recipientPhone}>
                  {selectedPackage.recipient.phone}
                </Text>
              </TouchableOpacity>
            )}
            {selectedPackage.recipient.instructions && (
              <View style={styles.instructionsContainer}>
                <Text style={styles.instructionsLabel}>
                  Delivery Instructions:
                </Text>
                <Text style={styles.instructionsText}>
                  {selectedPackage.recipient.instructions}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.detailCard}>
            <Text style={styles.cardTitle}>Package Dimensions</Text>
            <View style={styles.dimensionsGrid}>
              <View style={styles.dimensionItem}>
                <Text style={styles.dimensionValue}>
                  {selectedPackage.dimensions.weight} lbs
                </Text>
                <Text style={styles.dimensionLabel}>Weight</Text>
              </View>
              <View style={styles.dimensionItem}>
                <Text style={styles.dimensionValue}>
                  {selectedPackage.dimensions.length}"
                </Text>
                <Text style={styles.dimensionLabel}>Length</Text>
              </View>
              <View style={styles.dimensionItem}>
                <Text style={styles.dimensionValue}>
                  {selectedPackage.dimensions.width}"
                </Text>
                <Text style={styles.dimensionLabel}>Width</Text>
              </View>
              <View style={styles.dimensionItem}>
                <Text style={styles.dimensionValue}>
                  {selectedPackage.dimensions.height}"
                </Text>
                <Text style={styles.dimensionLabel}>Height</Text>
              </View>
            </View>
          </View>

          <View style={styles.detailCard}>
            <Text style={styles.cardTitle}>Delivery Timeline</Text>
            {selectedPackage.timeline.map((event, index) => (
              <View key={index} style={styles.timelineItem}>
                <View style={styles.timelineDot} />
                <View style={styles.timelineContent}>
                  <Text style={styles.timelineStatus}>{event.status}</Text>
                  <Text style={styles.timelineLocation}>{event.location}</Text>
                  <Text style={styles.timelineDescription}>
                    {event.description}
                  </Text>
                  <Text style={styles.timelineTimestamp}>
                    {formatDateTime(event.timestamp)}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigateToPackage(selectedPackage)}
            >
              <Navigation size={20} color="#003F87" />
              <Text style={styles.actionButtonText}>Navigate</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => takePhoto(selectedPackage.id)}
            >
              <Camera size={20} color="#003F87" />
              <Text style={styles.actionButtonText}>Take Photo</Text>
            </TouchableOpacity>

            {selectedPackage.status === "out_for_delivery" && (
              <TouchableOpacity
                style={styles.deliverButton}
                onPress={() => captureSignature(selectedPackage.id)}
              >
                <CheckCircle size={20} color="#fff" />
                <Text style={styles.deliverButtonText}>Mark Delivered</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Package Tracking</Text>
        <Text style={styles.headerSubtitle}>Advanced package management</Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Search size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by tracking number, name, or address"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterContainer}
        >
          {[
            "all",
            "pending",
            "in_transit",
            "out_for_delivery",
            "delivered",
            "failed",
          ].map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.filterButton,
                filterStatus === status && styles.filterButtonActive,
              ]}
              onPress={() => setFilterStatus(status)}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  filterStatus === status && styles.filterButtonTextActive,
                ]}
              >
                {status.replace("_", " ").toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        style={styles.packagesList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#003F87" />
            <Text style={styles.loadingText}>Loading packages...</Text>
          </View>
        ) : filteredPackages.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Package size={48} color="#ccc" />
            <Text style={styles.emptyText}>No packages found</Text>
          </View>
        ) : (
          filteredPackages.map((pkg) => {
            const StatusIcon = getStatusIcon(pkg.status);
            return (
              <TouchableOpacity
                key={pkg.id}
                style={styles.packageCard}
                onPress={() => setSelectedPackage(pkg)}
              >
                <View style={styles.packageHeader}>
                  <View style={styles.packageInfo}>
                    <Text style={styles.trackingNumber}>
                      {pkg.trackingNumber}
                    </Text>
                    <Text style={styles.recipientName}>
                      {pkg.recipient.name}
                    </Text>
                  </View>
                  <View style={styles.packageStatus}>
                    <StatusIcon size={20} color={getStatusColor(pkg.status)} />
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusColor(pkg.status) },
                      ]}
                    >
                      {pkg.status.replace("_", " ").toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View style={styles.packageDetails}>
                  <View style={styles.packageDetail}>
                    <MapPin size={16} color="#666" />
                    <Text style={styles.packageDetailText} numberOfLines={1}>
                      {pkg.recipient.address}
                    </Text>
                  </View>
                  <View style={styles.packageDetail}>
                    <Clock size={16} color="#666" />
                    <Text style={styles.packageDetailText}>
                      Est: {formatDateTime(pkg.estimatedDelivery)}
                    </Text>
                  </View>
                </View>

                <View style={styles.packageFooter}>
                  <View
                    style={[
                      styles.priorityBadge,
                      { backgroundColor: getPriorityColor(pkg.priority) },
                    ]}
                  >
                    <Text style={styles.priorityBadgeText}>
                      {pkg.priority.toUpperCase()}
                    </Text>
                  </View>
                  <Text style={styles.packageWeight}>
                    {pkg.dimensions.weight} lbs
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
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
  header: {
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  searchContainer: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
  },
  filterContainer: {
    flexDirection: "row",
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: "#003F87",
  },
  filterButtonText: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },
  filterButtonTextActive: {
    color: "#fff",
  },
  packagesList: {
    flex: 1,
    padding: 20,
  },
  loadingContainer: {
    alignItems: "center",
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 16,
    color: "#666",
    marginTop: 12,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    marginTop: 12,
  },
  packageCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  packageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  packageInfo: {
    flex: 1,
  },
  trackingNumber: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  recipientName: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  packageStatus: {
    alignItems: "center",
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500",
  },
  packageDetails: {
    gap: 8,
    marginBottom: 12,
  },
  packageDetail: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  packageDetailText: {
    fontSize: 14,
    color: "#666",
    flex: 1,
  },
  packageFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  priorityBadgeText: {
    fontSize: 10,
    color: "#fff",
    fontWeight: "bold",
  },
  packageWeight: {
    fontSize: 12,
    color: "#666",
  },
  detailHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  backButton: {
    marginRight: 16,
  },
  backButtonText: {
    fontSize: 16,
    color: "#003F87",
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  detailContent: {
    flex: 1,
    padding: 20,
  },
  detailCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 14,
    color: "#666",
  },
  detailValue: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  priorityText: {
    fontSize: 14,
    fontWeight: "bold",
  },
  recipientInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 8,
  },
  recipientAddress: {
    fontSize: 14,
    color: "#333",
    flex: 1,
  },
  recipientPhone: {
    fontSize: 14,
    color: "#003F87",
    textDecorationLine: "underline",
  },
  instructionsContainer: {
    marginTop: 12,
    padding: 12,
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
  },
  instructionsLabel: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#666",
    marginBottom: 4,
  },
  instructionsText: {
    fontSize: 14,
    color: "#333",
  },
  dimensionsGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  dimensionItem: {
    alignItems: "center",
  },
  dimensionValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  dimensionLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  timelineItem: {
    flexDirection: "row",
    marginBottom: 16,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#003F87",
    marginTop: 4,
    marginRight: 12,
  },
  timelineContent: {
    flex: 1,
  },
  timelineStatus: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
  },
  timelineLocation: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  timelineDescription: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  timelineTimestamp: {
    fontSize: 10,
    color: "#999",
    marginTop: 4,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#003F87",
    gap: 8,
  },
  actionButtonText: {
    color: "#003F87",
    fontSize: 14,
    fontWeight: "500",
  },
  deliverButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: "#4CAF50",
    gap: 8,
  },
  deliverButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
});
