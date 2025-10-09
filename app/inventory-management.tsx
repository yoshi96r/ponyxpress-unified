import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Package,
  Search,
  Plus,
  Minus,
  CheckCircle,
  AlertTriangle,
  BarChart3,
  Filter,
  ScanLine,
} from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface InventoryItem {
  id: string;
  trackingNumber: string;
  type: "package" | "envelope" | "priority" | "express";
  status: "loaded" | "delivered" | "attempted" | "returned";
  recipient: string;
  address: string;
  weight?: number;
  dimensions?: string;
  specialInstructions?: string;
  timestamp: string;
}

interface InventoryStats {
  total: number;
  loaded: number;
  delivered: number;
  attempted: number;
  returned: number;
}

export default function InventoryManagementScreen() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [filteredInventory, setFilteredInventory] = useState<InventoryItem[]>(
    [],
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string>("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [stats, setStats] = useState<InventoryStats>({
    total: 0,
    loaded: 0,
    delivered: 0,
    attempted: 0,
    returned: 0,
  });

  useEffect(() => {
    loadInventory();
  }, []);

  useEffect(() => {
    filterInventory();
    calculateStats();
  }, [inventory, searchQuery, selectedFilter]);

  const loadInventory = async () => {
    try {
      const stored = await AsyncStorage.getItem("inventory");
      if (stored) {
        const data = JSON.parse(stored);
        setInventory(data);
      } else {
        // Load sample data
        const sampleData: InventoryItem[] = [
          {
            id: "1",
            trackingNumber: "1Z999AA1234567890",
            type: "package",
            status: "loaded",
            recipient: "John Smith",
            address: "123 Main St, Anytown, ST 12345",
            weight: 2.5,
            dimensions: "12x8x6",
            timestamp: new Date().toISOString(),
          },
          {
            id: "2",
            trackingNumber: "1Z999BB1234567891",
            type: "envelope",
            status: "delivered",
            recipient: "Jane Doe",
            address: "456 Oak Ave, Somewhere, ST 12346",
            timestamp: new Date().toISOString(),
          },
        ];
        setInventory(sampleData);
        await AsyncStorage.setItem("inventory", JSON.stringify(sampleData));
      }
    } catch (error) {
      console.error("Error loading inventory:", error);
    }
  };

  const filterInventory = () => {
    let filtered = inventory;

    if (searchQuery) {
      filtered = filtered.filter(
        (item) =>
          item.trackingNumber
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          item.recipient.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.address.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    if (selectedFilter !== "all") {
      filtered = filtered.filter((item) => item.status === selectedFilter);
    }

    setFilteredInventory(filtered);
  };

  const calculateStats = () => {
    const newStats = {
      total: inventory.length,
      loaded: inventory.filter((item) => item.status === "loaded").length,
      delivered: inventory.filter((item) => item.status === "delivered").length,
      attempted: inventory.filter((item) => item.status === "attempted").length,
      returned: inventory.filter((item) => item.status === "returned").length,
    };
    setStats(newStats);
  };

  const updateItemStatus = async (
    id: string,
    newStatus: InventoryItem["status"],
  ) => {
    const updatedInventory = inventory.map((item) =>
      item.id === id ? { ...item, status: newStatus } : item,
    );
    setInventory(updatedInventory);
    await AsyncStorage.setItem("inventory", JSON.stringify(updatedInventory));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "loaded":
        return "#2196F3";
      case "delivered":
        return "#4CAF50";
      case "attempted":
        return "#FF9800";
      case "returned":
        return "#F44336";
      default:
        return "#666";
    }
  };

  const getTypeIcon = (type: string) => {
    return <Package size={20} color="#003F87" />;
  };

  const renderInventoryItem = (item: InventoryItem) => (
    <View key={item.id} style={styles.inventoryItem}>
      <View style={styles.itemHeader}>
        <View style={styles.itemInfo}>
          {getTypeIcon(item.type)}
          <View style={styles.itemDetails}>
            <Text style={styles.trackingNumber}>{item.trackingNumber}</Text>
            <Text style={styles.recipient}>{item.recipient}</Text>
          </View>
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

      <Text style={styles.address}>{item.address}</Text>

      {item.weight && (
        <Text style={styles.metadata}>Weight: {item.weight} lbs</Text>
      )}

      {item.dimensions && (
        <Text style={styles.metadata}>Dimensions: {item.dimensions}</Text>
      )}

      {item.specialInstructions && (
        <Text style={styles.instructions}>{item.specialInstructions}</Text>
      )}

      <View style={styles.itemActions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: "#4CAF50" }]}
          onPress={() => updateItemStatus(item.id, "delivered")}
        >
          <CheckCircle size={16} color="#fff" />
          <Text style={styles.actionButtonText}>Delivered</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: "#FF9800" }]}
          onPress={() => updateItemStatus(item.id, "attempted")}
        >
          <AlertTriangle size={16} color="#fff" />
          <Text style={styles.actionButtonText}>Attempted</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Search size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by tracking, recipient, or address"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <TouchableOpacity style={styles.scanButton}>
          <ScanLine size={20} color="#003F87" />
        </TouchableOpacity>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: "#2196F3" }]}>
            {stats.loaded}
          </Text>
          <Text style={styles.statLabel}>Loaded</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: "#4CAF50" }]}>
            {stats.delivered}
          </Text>
          <Text style={styles.statLabel}>Delivered</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: "#FF9800" }]}>
            {stats.attempted}
          </Text>
          <Text style={styles.statLabel}>Attempted</Text>
        </View>
      </View>

      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {["all", "loaded", "delivered", "attempted", "returned"].map(
            (filter) => (
              <TouchableOpacity
                key={filter}
                style={[
                  styles.filterButton,
                  selectedFilter === filter && styles.activeFilterButton,
                ]}
                onPress={() => setSelectedFilter(filter)}
              >
                <Text
                  style={[
                    styles.filterButtonText,
                    selectedFilter === filter && styles.activeFilterButtonText,
                  ]}
                >
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                </Text>
              </TouchableOpacity>
            ),
          )}
        </ScrollView>
      </View>

      <ScrollView style={styles.inventoryList}>
        {filteredInventory.map(renderInventoryItem)}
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
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#fff",
    gap: 12,
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#333",
  },
  scanButton: {
    padding: 12,
    backgroundColor: "#E8F1FF",
    borderRadius: 12,
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  filterContainer: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#fff",
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  activeFilterButton: {
    backgroundColor: "#003F87",
    borderColor: "#003F87",
  },
  filterButtonText: {
    fontSize: 14,
    color: "#666",
  },
  activeFilterButtonText: {
    color: "#fff",
  },
  inventoryList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  inventoryItem: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  itemInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  itemDetails: {
    flex: 1,
  },
  trackingNumber: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  recipient: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#fff",
  },
  address: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  metadata: {
    fontSize: 12,
    color: "#999",
    marginBottom: 4,
  },
  instructions: {
    fontSize: 12,
    color: "#FF9800",
    fontStyle: "italic",
    marginBottom: 12,
  },
  itemActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#fff",
  },
});
