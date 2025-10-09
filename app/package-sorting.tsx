import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  FlatList,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Package,
  Search,
  Filter,
  SortAsc,
  MapPin,
  Clock,
  Truck,
  CheckCircle,
  AlertCircle,
} from "lucide-react-native";

interface PackageItem {
  id: string;
  trackingNumber: string;
  recipient: string;
  address: string;
  zipCode: string;
  priority: "low" | "medium" | "high" | "express";
  status: "pending" | "loaded" | "out_for_delivery" | "delivered" | "exception";
  weight: number;
  dimensions: string;
  deliveryDate: Date;
  specialInstructions?: string;
  requiresSignature: boolean;
  estimatedDeliveryTime?: string;
}

type SortOption = "address" | "priority" | "time" | "zipCode" | "weight";
type FilterOption =
  | "all"
  | "pending"
  | "loaded"
  | "out_for_delivery"
  | "high_priority";

export default function PackageSortingScreen() {
  const insets = useSafeAreaInsets();
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("address");
  const [filterBy, setFilterBy] = useState<FilterOption>("all");
  const [selectedPackages, setSelectedPackages] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadMockPackages();
  }, []);

  const loadMockPackages = () => {
    const mockPackages: PackageItem[] = [
      {
        id: "1",
        trackingNumber: "USPS1234567890",
        recipient: "John Smith",
        address: "123 Main St, Apt 4B",
        zipCode: "10001",
        priority: "high",
        status: "pending",
        weight: 2.5,
        dimensions: "12x8x6",
        deliveryDate: new Date(),
        requiresSignature: true,
        estimatedDeliveryTime: "10:00 AM - 12:00 PM",
      },
      {
        id: "2",
        trackingNumber: "USPS0987654321",
        recipient: "Sarah Johnson",
        address: "456 Oak Ave",
        zipCode: "10002",
        priority: "medium",
        status: "loaded",
        weight: 1.2,
        dimensions: "8x6x4",
        deliveryDate: new Date(),
        requiresSignature: false,
        estimatedDeliveryTime: "2:00 PM - 4:00 PM",
      },
      {
        id: "3",
        trackingNumber: "USPS1122334455",
        recipient: "Mike Davis",
        address: "789 Pine St",
        zipCode: "10001",
        priority: "express",
        status: "out_for_delivery",
        weight: 0.8,
        dimensions: "6x4x2",
        deliveryDate: new Date(),
        requiresSignature: true,
        specialInstructions: "Leave at front door",
        estimatedDeliveryTime: "9:00 AM - 11:00 AM",
      },
      {
        id: "4",
        trackingNumber: "USPS5566778899",
        recipient: "Emily Wilson",
        address: "321 Elm Dr",
        zipCode: "10003",
        priority: "low",
        status: "pending",
        weight: 3.1,
        dimensions: "14x10x8",
        deliveryDate: new Date(),
        requiresSignature: false,
        estimatedDeliveryTime: "3:00 PM - 5:00 PM",
      },
    ];
    setPackages(mockPackages);
  };

  const filteredAndSortedPackages = () => {
    let filtered = packages.filter((pkg) => {
      const matchesSearch =
        pkg.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pkg.recipient.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pkg.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pkg.zipCode.includes(searchQuery);

      const matchesFilter = (() => {
        switch (filterBy) {
          case "pending":
            return pkg.status === "pending";
          case "loaded":
            return pkg.status === "loaded";
          case "out_for_delivery":
            return pkg.status === "out_for_delivery";
          case "high_priority":
            return pkg.priority === "high" || pkg.priority === "express";
          default:
            return true;
        }
      })();

      return matchesSearch && matchesFilter;
    });

    filtered.sort((a, b) => {
      switch (sortBy) {
        case "address":
          return a.address.localeCompare(b.address);
        case "priority":
          const priorityOrder = { express: 4, high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case "time":
          return (a.estimatedDeliveryTime || "").localeCompare(
            b.estimatedDeliveryTime || "",
          );
        case "zipCode":
          return a.zipCode.localeCompare(b.zipCode);
        case "weight":
          return b.weight - a.weight;
        default:
          return 0;
      }
    });

    return filtered;
  };

  const togglePackageSelection = (packageId: string) => {
    setSelectedPackages((prev) =>
      prev.includes(packageId)
        ? prev.filter((id) => id !== packageId)
        : [...prev, packageId],
    );
  };

  const selectAllPackages = () => {
    const allIds = filteredAndSortedPackages().map((pkg) => pkg.id);
    setSelectedPackages(allIds);
  };

  const clearSelection = () => {
    setSelectedPackages([]);
  };

  const bulkUpdateStatus = (newStatus: PackageItem["status"]) => {
    setPackages((prev) =>
      prev.map((pkg) =>
        selectedPackages.includes(pkg.id) ? { ...pkg, status: newStatus } : pkg,
      ),
    );
    setSelectedPackages([]);
    Alert.alert("Success", `Updated ${selectedPackages.length} packages`);
  };

  const getPriorityColor = (priority: PackageItem["priority"]) => {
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

  const getStatusIcon = (status: PackageItem["status"]) => {
    switch (status) {
      case "pending":
        return <Clock size={16} color="#ffc107" />;
      case "loaded":
        return <Truck size={16} color="#17a2b8" />;
      case "out_for_delivery":
        return <MapPin size={16} color="#007bff" />;
      case "delivered":
        return <CheckCircle size={16} color="#28a745" />;
      case "exception":
        return <AlertCircle size={16} color="#dc3545" />;
      default:
        return <Package size={16} color="#6c757d" />;
    }
  };

  const renderPackageItem = ({ item }: { item: PackageItem }) => {
    const isSelected = selectedPackages.includes(item.id);

    return (
      <TouchableOpacity
        style={[styles.packageItem, isSelected && styles.selectedPackage]}
        onPress={() => togglePackageSelection(item.id)}
      >
        <View style={styles.packageHeader}>
          <View style={styles.packageInfo}>
            <Text style={styles.trackingNumber}>{item.trackingNumber}</Text>
            <View style={styles.statusRow}>
              {getStatusIcon(item.status)}
              <Text style={styles.statusText}>
                {item.status.replace("_", " ")}
              </Text>
            </View>
          </View>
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

        <View style={styles.packageDetails}>
          <Text style={styles.recipient}>{item.recipient}</Text>
          <Text style={styles.address}>{item.address}</Text>
          <Text style={styles.zipCode}>ZIP: {item.zipCode}</Text>

          <View style={styles.packageMeta}>
            <Text style={styles.metaText}>Weight: {item.weight} lbs</Text>
            <Text style={styles.metaText}>Size: {item.dimensions}&quot;</Text>
            {item.estimatedDeliveryTime && (
              <Text style={styles.metaText}>
                ETA: {item.estimatedDeliveryTime}
              </Text>
            )}
          </View>

          {item.requiresSignature && (
            <View style={styles.signatureRequired}>
              <Text style={styles.signatureText}>Signature Required</Text>
            </View>
          )}

          {item.specialInstructions && (
            <Text style={styles.specialInstructions}>
              Note: {item.specialInstructions}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const getPackageStats = () => {
    const total = packages.length;
    const pending = packages.filter((p) => p.status === "pending").length;
    const loaded = packages.filter((p) => p.status === "loaded").length;
    const outForDelivery = packages.filter(
      (p) => p.status === "out_for_delivery",
    ).length;
    const highPriority = packages.filter(
      (p) => p.priority === "high" || p.priority === "express",
    ).length;

    return { total, pending, loaded, outForDelivery, highPriority };
  };

  const stats = getPackageStats();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Package Sorting</Text>
        <Text style={styles.subtitle}>
          Organize and manage delivery packages
        </Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{stats.pending}</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{stats.loaded}</Text>
          <Text style={styles.statLabel}>Loaded</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{stats.highPriority}</Text>
          <Text style={styles.statLabel}>Priority</Text>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Search size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search packages..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Filter size={20} color="#003F87" />
        </TouchableOpacity>
      </View>

      {showFilters && (
        <View style={styles.filtersContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.filterRow}>
              <Text style={styles.filterLabel}>Sort:</Text>
              {(
                [
                  "address",
                  "priority",
                  "time",
                  "zipCode",
                  "weight",
                ] as SortOption[]
              ).map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.filterChip,
                    sortBy === option && styles.activeFilterChip,
                  ]}
                  onPress={() => setSortBy(option)}
                >
                  <SortAsc
                    size={14}
                    color={sortBy === option ? "#fff" : "#003F87"}
                  />
                  <Text
                    style={[
                      styles.filterChipText,
                      sortBy === option && styles.activeFilterChipText,
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.filterRow}>
              <Text style={styles.filterLabel}>Filter:</Text>
              {(
                [
                  "all",
                  "pending",
                  "loaded",
                  "out_for_delivery",
                  "high_priority",
                ] as FilterOption[]
              ).map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.filterChip,
                    filterBy === option && styles.activeFilterChip,
                  ]}
                  onPress={() => setFilterBy(option)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      filterBy === option && styles.activeFilterChipText,
                    ]}
                  >
                    {option.replace("_", " ")}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      )}

      {selectedPackages.length > 0 && (
        <View style={styles.bulkActions}>
          <Text style={styles.bulkActionsText}>
            {selectedPackages.length} selected
          </Text>
          <View style={styles.bulkButtons}>
            <TouchableOpacity
              style={styles.bulkButton}
              onPress={() => bulkUpdateStatus("loaded")}
            >
              <Text style={styles.bulkButtonText}>Mark Loaded</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.bulkButton}
              onPress={() => bulkUpdateStatus("out_for_delivery")}
            >
              <Text style={styles.bulkButtonText}>Out for Delivery</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.bulkButton, styles.clearButton]}
              onPress={clearSelection}
            >
              <Text style={styles.clearButtonText}>Clear</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>
          Packages ({filteredAndSortedPackages().length})
        </Text>
        <TouchableOpacity
          style={styles.selectAllButton}
          onPress={selectAllPackages}
        >
          <Text style={styles.selectAllText}>Select All</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredAndSortedPackages()}
        renderItem={renderPackageItem}
        keyExtractor={(item) => item.id}
        style={styles.packageList}
        showsVerticalScrollIndicator={false}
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
    padding: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#003F87",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
  },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
    marginHorizontal: 4,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#003F87",
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  searchContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  filterButton: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  filtersContainer: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 8,
    padding: 12,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#003F87",
    marginRight: 12,
    minWidth: 50,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    gap: 4,
  },
  activeFilterChip: {
    backgroundColor: "#003F87",
  },
  filterChipText: {
    fontSize: 12,
    color: "#003F87",
    textTransform: "capitalize",
  },
  activeFilterChipText: {
    color: "#fff",
  },
  bulkActions: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 8,
    padding: 12,
  },
  bulkActionsText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#003F87",
    marginBottom: 8,
  },
  bulkButtons: {
    flexDirection: "row",
    gap: 8,
  },
  bulkButton: {
    backgroundColor: "#003F87",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  bulkButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  clearButton: {
    backgroundColor: "#6c757d",
  },
  clearButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#003F87",
  },
  selectAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  selectAllText: {
    fontSize: 14,
    color: "#003F87",
    fontWeight: "600",
  },
  packageList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  packageItem: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: "transparent",
  },
  selectedPackage: {
    borderColor: "#003F87",
    backgroundColor: "#f8f9ff",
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
    color: "#003F87",
    marginBottom: 4,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusText: {
    fontSize: 12,
    color: "#666",
    textTransform: "capitalize",
  },
  priorityBadge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#fff",
  },
  packageDetails: {
    gap: 4,
  },
  recipient: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  address: {
    fontSize: 14,
    color: "#666",
  },
  zipCode: {
    fontSize: 12,
    color: "#666",
    fontWeight: "600",
  },
  packageMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 8,
  },
  metaText: {
    fontSize: 12,
    color: "#666",
  },
  signatureRequired: {
    backgroundColor: "#fff3cd",
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: "flex-start",
    marginTop: 8,
  },
  signatureText: {
    fontSize: 10,
    color: "#856404",
    fontWeight: "600",
  },
  specialInstructions: {
    fontSize: 12,
    color: "#007bff",
    fontStyle: "italic",
    marginTop: 4,
  },
});
