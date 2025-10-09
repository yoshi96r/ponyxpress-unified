import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  FlatList,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Search,
  Package,
  Clock,
  MapPin,
  CheckCircle,
  XCircle,
  Filter,
} from "lucide-react-native";

interface PackageHistoryItem {
  id: string;
  trackingNumber: string;
  recipient: string;
  address: string;
  status: "delivered" | "failed" | "returned";
  deliveryDate: string;
  deliveryTime: string;
  signature?: string;
  notes?: string;
  attempts: number;
}

export default function PackageHistoryScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<
    "all" | "delivered" | "failed" | "returned"
  >("all");
  const [packages, setPackages] = useState<PackageHistoryItem[]>([]);
  const [filteredPackages, setFilteredPackages] = useState<
    PackageHistoryItem[]
  >([]);

  useEffect(() => {
    loadPackageHistory();
  }, []);

  useEffect(() => {
    filterPackages();
  }, [searchQuery, selectedFilter, packages]);

  const loadPackageHistory = () => {
    // Mock data - in real app, this would come from API
    const mockPackages: PackageHistoryItem[] = [
      {
        id: "1",
        trackingNumber: "1Z999AA1234567890",
        recipient: "John Smith",
        address: "123 Main St, Anytown, ST 12345",
        status: "delivered",
        deliveryDate: "2024-01-15",
        deliveryTime: "14:30",
        signature: "J.Smith",
        attempts: 1,
      },
      {
        id: "2",
        trackingNumber: "1Z999BB1234567891",
        recipient: "Sarah Johnson",
        address: "456 Oak Ave, Anytown, ST 12345",
        status: "failed",
        deliveryDate: "2024-01-15",
        deliveryTime: "15:45",
        notes: "Customer not home, left notice",
        attempts: 2,
      },
      {
        id: "3",
        trackingNumber: "1Z999CC1234567892",
        recipient: "Mike Davis",
        address: "789 Pine Rd, Anytown, ST 12345",
        status: "delivered",
        deliveryDate: "2024-01-15",
        deliveryTime: "16:20",
        signature: "M.Davis",
        attempts: 1,
      },
      {
        id: "4",
        trackingNumber: "1Z999DD1234567893",
        recipient: "Lisa Wilson",
        address: "321 Elm St, Anytown, ST 12345",
        status: "returned",
        deliveryDate: "2024-01-14",
        deliveryTime: "13:15",
        notes: "Address not found",
        attempts: 3,
      },
    ];
    setPackages(mockPackages);
  };

  const filterPackages = () => {
    let filtered = packages;

    if (selectedFilter !== "all") {
      filtered = filtered.filter((pkg) => pkg.status === selectedFilter);
    }

    if (searchQuery) {
      filtered = filtered.filter(
        (pkg) =>
          pkg.trackingNumber
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          pkg.recipient.toLowerCase().includes(searchQuery.toLowerCase()) ||
          pkg.address.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    setFilteredPackages(filtered);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "delivered":
        return "#4CAF50";
      case "failed":
        return "#FF9800";
      case "returned":
        return "#F44336";
      default:
        return "#666";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "delivered":
        return CheckCircle;
      case "failed":
        return Clock;
      case "returned":
        return XCircle;
      default:
        return Package;
    }
  };

  const handlePackagePress = (packageItem: PackageHistoryItem) => {
    Alert.alert(
      "Package Details",
      `Tracking: ${packageItem.trackingNumber}\n` +
        `Recipient: ${packageItem.recipient}\n` +
        `Address: ${packageItem.address}\n` +
        `Status: ${packageItem.status.toUpperCase()}\n` +
        `Date: ${packageItem.deliveryDate}\n` +
        `Time: ${packageItem.deliveryTime}\n` +
        `Attempts: ${packageItem.attempts}\n` +
        (packageItem.signature ? `Signature: ${packageItem.signature}\n` : "") +
        (packageItem.notes ? `Notes: ${packageItem.notes}` : ""),
    );
  };

  const renderPackageItem = ({ item }: { item: PackageHistoryItem }) => {
    const StatusIcon = getStatusIcon(item.status);

    return (
      <TouchableOpacity
        style={styles.packageItem}
        onPress={() => handlePackagePress(item)}
      >
        <View style={styles.packageHeader}>
          <View style={styles.statusContainer}>
            <StatusIcon size={20} color={getStatusColor(item.status)} />
            <Text
              style={[styles.status, { color: getStatusColor(item.status) }]}
            >
              {item.status.toUpperCase()}
            </Text>
          </View>
          <Text style={styles.attempts}>
            {item.attempts} attempt{item.attempts !== 1 ? "s" : ""}
          </Text>
        </View>

        <Text style={styles.trackingNumber}>{item.trackingNumber}</Text>
        <Text style={styles.recipient}>{item.recipient}</Text>
        <Text style={styles.address}>{item.address}</Text>

        <View style={styles.packageFooter}>
          <View style={styles.timeInfo}>
            <Clock size={14} color="#666" />
            <Text style={styles.time}>
              {item.deliveryDate} at {item.deliveryTime}
            </Text>
          </View>
          {item.signature && (
            <Text style={styles.signature}>Signed: {item.signature}</Text>
          )}
        </View>

        {item.notes && <Text style={styles.notes}>{item.notes}</Text>}
      </TouchableOpacity>
    );
  };

  const filterButtons = [
    { key: "all", label: "All", count: packages.length },
    {
      key: "delivered",
      label: "Delivered",
      count: packages.filter((p) => p.status === "delivered").length,
    },
    {
      key: "failed",
      label: "Failed",
      count: packages.filter((p) => p.status === "failed").length,
    },
    {
      key: "returned",
      label: "Returned",
      count: packages.filter((p) => p.status === "returned").length,
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by tracking number, recipient, or address"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Filter Buttons */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
      >
        {filterButtons.map((filter) => (
          <TouchableOpacity
            key={filter.key}
            style={[
              styles.filterButton,
              selectedFilter === filter.key && styles.filterButtonActive,
            ]}
            onPress={() => setSelectedFilter(filter.key as any)}
          >
            <Text
              style={[
                styles.filterButtonText,
                selectedFilter === filter.key && styles.filterButtonTextActive,
              ]}
            >
              {filter.label} ({filter.count})
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Package List */}
      <FlatList
        data={filteredPackages}
        renderItem={renderPackageItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Package size={48} color="#ccc" />
            <Text style={styles.emptyText}>No packages found</Text>
            <Text style={styles.emptySubtext}>
              {searchQuery
                ? "Try adjusting your search"
                : "No delivery history available"}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  searchContainer: {
    padding: 20,
    backgroundColor: "#fff",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#333",
  },
  filterContainer: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    marginRight: 10,
  },
  filterButtonActive: {
    backgroundColor: "#003F87",
  },
  filterButtonText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  filterButtonTextActive: {
    color: "#fff",
  },
  listContainer: {
    padding: 20,
    paddingTop: 0,
  },
  packageItem: {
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
  packageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  status: {
    fontSize: 12,
    fontWeight: "bold",
  },
  attempts: {
    fontSize: 12,
    color: "#666",
  },
  trackingNumber: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#003F87",
    marginBottom: 4,
  },
  recipient: {
    fontSize: 16,
    color: "#333",
    fontWeight: "500",
    marginBottom: 2,
  },
  address: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  packageFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  timeInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  time: {
    fontSize: 12,
    color: "#666",
  },
  signature: {
    fontSize: 12,
    color: "#4CAF50",
    fontWeight: "500",
  },
  notes: {
    fontSize: 12,
    color: "#FF9800",
    fontStyle: "italic",
    marginTop: 4,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: "#666",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
  },
});
