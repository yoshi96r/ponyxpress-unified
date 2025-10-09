import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Camera,
  Scan,
  Package,
  MapPin,
  Clock,
  CheckCircle,
  AlertTriangle,
  Search,
  Filter,
  Download,
  Upload,
  Truck,
  User,
  Calendar,
  BarChart3,
} from "lucide-react-native";

interface ScanRecord {
  id: string;
  trackingNumber: string;
  timestamp: Date;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  scanType: "pickup" | "delivery" | "transit" | "exception";
  status: "success" | "failed" | "pending";
  packageInfo: {
    weight?: number;
    dimensions?: string;
    recipient?: string;
    specialInstructions?: string;
  };
  driverNotes?: string;
  signature?: string;
  photo?: string;
}

export default function AdvancedScannerScreen() {
  const [scanRecords, setScanRecords] = useState<ScanRecord[]>([
    {
      id: "1",
      trackingNumber: "1Z999AA1234567890",
      timestamp: new Date(),
      location: {
        latitude: 40.7128,
        longitude: -74.006,
        address: "123 Main St, New York, NY 10001",
      },
      scanType: "delivery",
      status: "success",
      packageInfo: {
        weight: 2.5,
        dimensions: "12x8x6",
        recipient: "John Smith",
        specialInstructions: "Leave at front door",
      },
      driverNotes: "Package delivered successfully",
    },
    {
      id: "2",
      trackingNumber: "1Z999BB9876543210",
      timestamp: new Date(Date.now() - 3600000),
      location: {
        latitude: 40.7589,
        longitude: -73.9851,
        address: "456 Oak Ave, New York, NY 10002",
      },
      scanType: "pickup",
      status: "success",
      packageInfo: {
        weight: 1.2,
        dimensions: "8x6x4",
        recipient: "Jane Doe",
      },
      driverNotes: "Pickup completed",
    },
  ]);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<
    "all" | "pickup" | "delivery" | "transit" | "exception"
  >("all");
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<ScanRecord | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const filteredRecords = scanRecords.filter((record) => {
    const matchesSearch =
      record.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.packageInfo.recipient
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      record.location.address.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter =
      filterType === "all" || record.scanType === filterType;

    return matchesSearch && matchesFilter;
  });

  const getScanTypeColor = (type: string) => {
    switch (type) {
      case "pickup":
        return "#4CAF50";
      case "delivery":
        return "#2196F3";
      case "transit":
        return "#FF9800";
      case "exception":
        return "#F44336";
      default:
        return "#666";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "#4CAF50";
      case "failed":
        return "#F44336";
      case "pending":
        return "#FF9800";
      default:
        return "#666";
    }
  };

  const openScanner = () => {
    if (Platform.OS === "web") {
      console.log("Scanner not available on web");
      return;
    }
    // Navigate to camera scanner
    console.log("Opening camera scanner...");
  };

  const exportData = () => {
    console.log("Exporting scan data...");
    // Implement data export functionality
  };

  const syncData = () => {
    console.log("Syncing scan data...");
    // Implement data sync functionality
  };

  const viewRecordDetails = (record: ScanRecord) => {
    setSelectedRecord(record);
    setShowDetailModal(true);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header Actions */}
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.primaryButton} onPress={openScanner}>
            <Camera size={20} color="#fff" />
            <Text style={styles.primaryButtonText}>Scan Package</Text>
          </TouchableOpacity>

          <View style={styles.secondaryActions}>
            <TouchableOpacity style={styles.iconButton} onPress={exportData}>
              <Download size={20} color="#003F87" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton} onPress={syncData}>
              <Upload size={20} color="#003F87" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search and Filter */}
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Search size={20} color="#666" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by tracking number, recipient, or address..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => setShowFilterModal(true)}
          >
            <Filter size={20} color="#003F87" />
          </TouchableOpacity>
        </View>

        {/* Stats Overview */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Package size={24} color="#4CAF50" />
            <Text style={styles.statValue}>24</Text>
            <Text style={styles.statLabel}>Today&apos;s Scans</Text>
          </View>

          <View style={styles.statCard}>
            <CheckCircle size={24} color="#2196F3" />
            <Text style={styles.statValue}>22</Text>
            <Text style={styles.statLabel}>Successful</Text>
          </View>

          <View style={styles.statCard}>
            <AlertTriangle size={24} color="#FF9800" />
            <Text style={styles.statValue}>2</Text>
            <Text style={styles.statLabel}>Exceptions</Text>
          </View>
        </View>

        {/* Scan Records */}
        <View style={styles.recordsSection}>
          <Text style={styles.sectionTitle}>
            Recent Scans ({filteredRecords.length})
          </Text>

          {filteredRecords.map((record) => (
            <TouchableOpacity
              key={record.id}
              style={styles.recordCard}
              onPress={() => viewRecordDetails(record)}
            >
              <View style={styles.recordHeader}>
                <View style={styles.recordInfo}>
                  <Text style={styles.trackingNumber}>
                    {record.trackingNumber}
                  </Text>
                  <Text style={styles.timestamp}>
                    {record.timestamp.toLocaleTimeString()} •{" "}
                    {record.timestamp.toLocaleDateString()}
                  </Text>
                </View>

                <View style={styles.recordBadges}>
                  <View
                    style={[
                      styles.typeBadge,
                      { backgroundColor: getScanTypeColor(record.scanType) },
                    ]}
                  >
                    <Text style={styles.badgeText}>
                      {record.scanType.toUpperCase()}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(record.status) },
                    ]}
                  >
                    <CheckCircle size={12} color="#fff" />
                  </View>
                </View>
              </View>

              <View style={styles.recordDetails}>
                <View style={styles.detailRow}>
                  <MapPin size={16} color="#666" />
                  <Text style={styles.detailText}>
                    {record.location.address}
                  </Text>
                </View>

                {record.packageInfo.recipient && (
                  <View style={styles.detailRow}>
                    <User size={16} color="#666" />
                    <Text style={styles.detailText}>
                      {record.packageInfo.recipient}
                    </Text>
                  </View>
                )}

                {record.packageInfo.weight && (
                  <View style={styles.detailRow}>
                    <Package size={16} color="#666" />
                    <Text style={styles.detailText}>
                      {record.packageInfo.weight} lbs •{" "}
                      {record.packageInfo.dimensions}
                    </Text>
                  </View>
                )}
              </View>

              {record.driverNotes && (
                <View style={styles.notesSection}>
                  <Text style={styles.notesText}>{record.driverNotes}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <View style={styles.actionGrid}>
            <TouchableOpacity style={styles.actionButton}>
              <Scan size={24} color="#003F87" />
              <Text style={styles.actionText}>Bulk Scan</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <Truck size={24} color="#003F87" />
              <Text style={styles.actionText}>Vehicle Scan</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <BarChart3 size={24} color="#003F87" />
              <Text style={styles.actionText}>Scan Report</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <Calendar size={24} color="#003F87" />
              <Text style={styles.actionText}>Schedule Pickup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Filter Modal */}
      <Modal
        visible={showFilterModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowFilterModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Filter Scans</Text>

            {["all", "pickup", "delivery", "transit", "exception"].map(
              (type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.filterOption,
                    filterType === type && styles.filterOptionSelected,
                  ]}
                  onPress={() => {
                    setFilterType(type as any);
                    setShowFilterModal(false);
                  }}
                >
                  <Text
                    style={[
                      styles.filterOptionText,
                      filterType === type && styles.filterOptionTextSelected,
                    ]}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </TouchableOpacity>
              ),
            )}

            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowFilterModal(false)}
            >
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Detail Modal */}
      <Modal
        visible={showDetailModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDetailModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.detailModalContent}>
            {selectedRecord && (
              <>
                <Text style={styles.modalTitle}>Scan Details</Text>

                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Tracking Number</Text>
                  <Text style={styles.detailValue}>
                    {selectedRecord.trackingNumber}
                  </Text>
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Scan Type</Text>
                  <View
                    style={[
                      styles.typeBadge,
                      {
                        backgroundColor: getScanTypeColor(
                          selectedRecord.scanType,
                        ),
                      },
                    ]}
                  >
                    <Text style={styles.badgeText}>
                      {selectedRecord.scanType.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Location</Text>
                  <Text style={styles.detailValue}>
                    {selectedRecord.location.address}
                  </Text>
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Timestamp</Text>
                  <Text style={styles.detailValue}>
                    {selectedRecord.timestamp.toLocaleString()}
                  </Text>
                </View>

                {selectedRecord.packageInfo.recipient && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Recipient</Text>
                    <Text style={styles.detailValue}>
                      {selectedRecord.packageInfo.recipient}
                    </Text>
                  </View>
                )}

                {selectedRecord.driverNotes && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Driver Notes</Text>
                    <Text style={styles.detailValue}>
                      {selectedRecord.driverNotes}
                    </Text>
                  </View>
                )}

                <TouchableOpacity
                  style={styles.modalCloseButton}
                  onPress={() => setShowDetailModal(false)}
                >
                  <Text style={styles.modalCloseText}>Close</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  scrollContent: {
    paddingBottom: 20,
  },
  headerActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  primaryButton: {
    backgroundColor: "#003F87",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  secondaryActions: {
    flexDirection: "row",
    gap: 8,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  searchSection: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 16,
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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: "#333",
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 20,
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
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
    textAlign: "center",
  },
  recordsSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  recordCard: {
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
  recordHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  recordInfo: {
    flex: 1,
  },
  trackingNumber: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 12,
    color: "#666",
  },
  recordBadges: {
    flexDirection: "row",
    gap: 8,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  recordDetails: {
    gap: 8,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: "#666",
    flex: 1,
  },
  notesSection: {
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    padding: 12,
  },
  notesText: {
    fontSize: 14,
    color: "#333",
    fontStyle: "italic",
  },
  quickActions: {
    paddingHorizontal: 20,
  },
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  actionButton: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  actionText: {
    fontSize: 12,
    color: "#333",
    fontWeight: "500",
    marginTop: 8,
    textAlign: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: "80%",
    maxWidth: 300,
  },
  detailModalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: "90%",
    maxWidth: 400,
    maxHeight: "80%",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
    textAlign: "center",
  },
  filterOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  filterOptionSelected: {
    backgroundColor: "#003F87",
  },
  filterOptionText: {
    fontSize: 16,
    color: "#333",
    textAlign: "center",
  },
  filterOptionTextSelected: {
    color: "#fff",
  },
  modalCloseButton: {
    backgroundColor: "#f0f0f0",
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  modalCloseText: {
    fontSize: 16,
    color: "#333",
    textAlign: "center",
    fontWeight: "500",
  },
  detailSection: {
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
    fontWeight: "500",
  },
  detailValue: {
    fontSize: 16,
    color: "#333",
  },
});
