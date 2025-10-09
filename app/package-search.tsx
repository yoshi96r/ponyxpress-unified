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
} from "react-native";
import {
  Search,
  Package,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Filter,
  ScanLine,
  Navigation,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useRoute } from "@/providers/RouteProvider";

interface PackageSearchResult {
  id: string;
  trackingNumber: string;
  status: "pending" | "delivered" | "failed" | "attempted";
  priority: "standard" | "express" | "priority";
  address: string;
  recipient: string;
  stopSequence: number;
  deliveryInstructions?: string;
  requiresSignature: boolean;
  weight: string;
  dimensions: string;
  lastUpdate: string;
}

type FilterType = "all" | "pending" | "delivered" | "failed" | "priority";

export default function PackageSearchScreen() {
  const { currentRoute } = useRoute();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<PackageSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (currentRoute) {
      loadAllPackages();
    }
  }, [currentRoute]);

  const loadAllPackages = () => {
    if (!currentRoute) return;

    const allPackages: PackageSearchResult[] = [];

    currentRoute.stops.forEach((stop, stopIndex) => {
      stop.packages.forEach((pkg) => {
        allPackages.push({
          id: pkg.id,
          trackingNumber: pkg.trackingNumber,
          status: pkg.status,
          priority: pkg.priority,
          address: stop.address,
          recipient: `Customer ${pkg.id}`,
          stopSequence: stop.sequence,
          requiresSignature:
            pkg.priority === "priority" || pkg.priority === "express",
          weight: `${Math.floor(Math.random() * 10) + 1} lbs`,
          dimensions: `${Math.floor(Math.random() * 12) + 6}" x ${Math.floor(Math.random() * 8) + 4}" x ${Math.floor(Math.random() * 6) + 2}"`,
          lastUpdate: new Date(
            Date.now() - Math.random() * 24 * 60 * 60 * 1000,
          ).toISOString(),
          deliveryInstructions:
            Math.random() > 0.7 ? "Leave at front door" : undefined,
        });
      });
    });

    setSearchResults(allPackages);
  };

  const performSearch = async (query: string) => {
    if (!query.trim()) {
      loadAllPackages();
      return;
    }

    setIsSearching(true);

    try {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 500));

      const filtered = searchResults.filter(
        (pkg) =>
          pkg.trackingNumber.toLowerCase().includes(query.toLowerCase()) ||
          pkg.address.toLowerCase().includes(query.toLowerCase()) ||
          pkg.recipient.toLowerCase().includes(query.toLowerCase()),
      );

      setSearchResults(filtered);
    } catch (error) {
      console.error("Search failed:", error);
      Alert.alert(
        "Search Error",
        "Failed to search packages. Please try again.",
      );
    } finally {
      setIsSearching(false);
    }
  };

  const applyFilter = (filter: FilterType) => {
    setActiveFilter(filter);
    loadAllPackages();

    // Apply filter after loading all packages
    setTimeout(() => {
      let filtered = searchResults;

      switch (filter) {
        case "pending":
          filtered = searchResults.filter((pkg) => pkg.status === "pending");
          break;
        case "delivered":
          filtered = searchResults.filter((pkg) => pkg.status === "delivered");
          break;
        case "failed":
          filtered = searchResults.filter((pkg) => pkg.status === "failed");
          break;
        case "priority":
          filtered = searchResults.filter(
            (pkg) => pkg.priority === "priority" || pkg.priority === "express",
          );
          break;
        default:
          // 'all' - no filtering
          break;
      }

      setSearchResults(filtered);
    }, 100);
  };

  const navigateToPackage = (pkg: PackageSearchResult) => {
    Alert.alert(
      "Navigate to Package",
      `Navigate to stop ${pkg.stopSequence} for package ${pkg.trackingNumber}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Navigate",
          onPress: () => {
            // In a real app, this would update the current stop in RouteProvider
            router.push("/map");
          },
        },
      ],
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "delivered":
        return <CheckCircle size={16} color="#4CAF50" />;
      case "failed":
        return <XCircle size={16} color="#F44336" />;
      case "attempted":
        return <AlertTriangle size={16} color="#FF9800" />;
      default:
        return <Clock size={16} color="#666" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "delivered":
        return "#4CAF50";
      case "failed":
        return "#F44336";
      case "attempted":
        return "#FF9800";
      default:
        return "#666";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "priority":
        return "#F44336";
      case "express":
        return "#FF9800";
      default:
        return "#666";
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return (
      date.toLocaleDateString() +
      " " +
      date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      })
    );
  };

  const filters = [
    { id: "all", label: "All", count: searchResults.length },
    {
      id: "pending",
      label: "Pending",
      count: searchResults.filter((p) => p.status === "pending").length,
    },
    {
      id: "delivered",
      label: "Delivered",
      count: searchResults.filter((p) => p.status === "delivered").length,
    },
    {
      id: "failed",
      label: "Failed",
      count: searchResults.filter((p) => p.status === "failed").length,
    },
    {
      id: "priority",
      label: "Priority",
      count: searchResults.filter(
        (p) => p.priority === "priority" || p.priority === "express",
      ).length,
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Package Search</Text>
        <TouchableOpacity
          style={styles.scanButton}
          onPress={() => router.push("/scanner")}
        >
          <ScanLine size={20} color="#003F87" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by tracking number, address, or recipient"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={() => performSearch(searchQuery)}
            returnKeyType="search"
          />
          {isSearching && <ActivityIndicator size="small" color="#003F87" />}
        </View>

        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Filter size={20} color="#003F87" />
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      {showFilters && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterTabs}
          contentContainerStyle={styles.filterTabsContent}
        >
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter.id}
              style={[
                styles.filterTab,
                activeFilter === filter.id && styles.filterTabActive,
              ]}
              onPress={() => applyFilter(filter.id as FilterType)}
            >
              <Text
                style={[
                  styles.filterTabText,
                  activeFilter === filter.id && styles.filterTabTextActive,
                ]}
              >
                {filter.label} ({filter.count})
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Results */}
      <ScrollView style={styles.results}>
        {searchResults.length === 0 ? (
          <View style={styles.emptyState}>
            <Package size={48} color="#ccc" />
            <Text style={styles.emptyTitle}>No Packages Found</Text>
            <Text style={styles.emptyMessage}>
              {searchQuery
                ? "Try adjusting your search terms"
                : "No packages available"}
            </Text>
          </View>
        ) : (
          searchResults.map((pkg) => (
            <TouchableOpacity
              key={pkg.id}
              style={styles.packageCard}
              onPress={() => navigateToPackage(pkg)}
            >
              <View style={styles.packageHeader}>
                <View style={styles.packageInfo}>
                  <Text style={styles.trackingNumber}>
                    {pkg.trackingNumber}
                  </Text>
                  <View style={styles.statusContainer}>
                    {getStatusIcon(pkg.status)}
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusColor(pkg.status) },
                      ]}
                    >
                      {pkg.status.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View style={styles.packageMeta}>
                  <Text
                    style={[
                      styles.priorityText,
                      { color: getPriorityColor(pkg.priority) },
                    ]}
                  >
                    {pkg.priority.toUpperCase()}
                  </Text>
                  <Text style={styles.stopNumber}>
                    Stop #{pkg.stopSequence}
                  </Text>
                </View>
              </View>

              <View style={styles.packageDetails}>
                <View style={styles.addressContainer}>
                  <MapPin size={14} color="#666" />
                  <Text style={styles.address}>{pkg.address}</Text>
                </View>

                <Text style={styles.recipient}>To: {pkg.recipient}</Text>

                <View style={styles.packageSpecs}>
                  <Text style={styles.specText}>Weight: {pkg.weight}</Text>
                  <Text style={styles.specText}>Size: {pkg.dimensions}</Text>
                  {pkg.requiresSignature && (
                    <Text style={styles.signatureRequired}>
                      Signature Required
                    </Text>
                  )}
                </View>

                {pkg.deliveryInstructions && (
                  <Text style={styles.instructions}>
                    Instructions: {pkg.deliveryInstructions}
                  </Text>
                )}

                <Text style={styles.lastUpdate}>
                  Last updated: {formatTimestamp(pkg.lastUpdate)}
                </Text>
              </View>

              <View style={styles.packageActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => navigateToPackage(pkg)}
                >
                  <Navigation size={16} color="#003F87" />
                  <Text style={styles.actionButtonText}>Navigate</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => router.push("/scanner")}
                >
                  <ScanLine size={16} color="#003F87" />
                  <Text style={styles.actionButtonText}>Scan</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  scanButton: {
    padding: 8,
  },
  searchContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    gap: 12,
  },
  searchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: "#333",
  },
  filterButton: {
    padding: 12,
    backgroundColor: "#E8F1FF",
    borderRadius: 8,
  },
  filterTabs: {
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  filterTabsContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#f0f0f0",
    borderRadius: 20,
  },
  filterTabActive: {
    backgroundColor: "#003F87",
  },
  filterTabText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  filterTabTextActive: {
    color: "#fff",
  },
  results: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#666",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
    lineHeight: 20,
  },
  packageCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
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
    marginBottom: 4,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  packageMeta: {
    alignItems: "flex-end",
  },
  priorityText: {
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 2,
  },
  stopNumber: {
    fontSize: 12,
    color: "#666",
  },
  packageDetails: {
    marginBottom: 12,
    gap: 6,
  },
  addressContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  address: {
    flex: 1,
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
  },
  recipient: {
    fontSize: 14,
    color: "#666",
  },
  packageSpecs: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  specText: {
    fontSize: 12,
    color: "#666",
  },
  signatureRequired: {
    fontSize: 12,
    color: "#FF9800",
    fontWeight: "bold",
  },
  instructions: {
    fontSize: 12,
    color: "#666",
    fontStyle: "italic",
  },
  lastUpdate: {
    fontSize: 11,
    color: "#999",
  },
  packageActions: {
    flexDirection: "row",
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    backgroundColor: "#E8F1FF",
    borderRadius: 6,
    gap: 4,
  },
  actionButtonText: {
    fontSize: 12,
    color: "#003F87",
    fontWeight: "500",
  },
});
