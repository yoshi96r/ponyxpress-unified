import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Dimensions,
} from "react-native";
import {
  Package,
  MapPin,
  Clock,
  CheckCircle,
  AlertCircle,
  Truck,
  Search,
  Filter,
  Camera,
  FileText,
  Phone,
  Navigation,
} from "lucide-react-native";
import { useStorage } from "@/providers/StorageProvider";

interface DeliveryItem {
  id: string;
  trackingNumber: string;
  recipientName: string;
  recipientPhone?: string;
  address: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  status:
    | "pending"
    | "in_transit"
    | "out_for_delivery"
    | "delivered"
    | "failed"
    | "returned";
  priority: "standard" | "priority" | "express" | "overnight";
  packageType: "envelope" | "box" | "tube" | "irregular";
  weight: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
  specialInstructions?: string;
  deliveryWindow?: {
    start: string;
    end: string;
  };
  attempts: number;
  maxAttempts: number;
  deliveryTime?: Date;
  signature?: string;
  photo?: string;
  notes?: string;
  estimatedDeliveryTime: string;
  actualDeliveryTime?: string;
  customerRating?: number;
  proofOfDelivery?: {
    signature?: string;
    photo?: string;
    location?: {
      lat: number;
      lng: number;
    };
  };
}

const { width } = Dimensions.get("window");

export default function DeliveryTrackingScreen() {
  const { getItem, setItem } = useStorage();
  const [deliveries, setDeliveries] = useState<DeliveryItem[]>([]);
  const [filteredDeliveries, setFilteredDeliveries] = useState<DeliveryItem[]>(
    [],
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedPriority, setSelectedPriority] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState<DeliveryItem | null>(
    null,
  );
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  useEffect(() => {
    loadDeliveryData();
    getCurrentLocation();
  }, []);

  useEffect(() => {
    filterDeliveries();
  }, [deliveries, searchQuery, selectedStatus, selectedPriority]);

  const loadDeliveryData = async () => {
    try {
      const deliveryData = await getItem("delivery_tracking");
      if (deliveryData) {
        const parsedDeliveries = JSON.parse(deliveryData);
        parsedDeliveries.forEach((delivery: any) => {
          if (delivery.deliveryTime) {
            delivery.deliveryTime = new Date(delivery.deliveryTime);
          }
        });
        setDeliveries(parsedDeliveries);
      } else {
        const mockDeliveries = generateMockDeliveries();
        setDeliveries(mockDeliveries);
        await setItem("delivery_tracking", JSON.stringify(mockDeliveries));
      }
    } catch (error) {
      console.error("Failed to load delivery data:", error);
    }
  };

  const getCurrentLocation = () => {
    // Mock current location
    setCurrentLocation({ lat: 40.7128, lng: -74.006 });
  };

  const generateMockDeliveries = (): DeliveryItem[] => [
    {
      id: "1",
      trackingNumber: "1Z999AA1234567890",
      recipientName: "John Smith",
      recipientPhone: "+1-555-0123",
      address: "123 Main St, New York, NY 10001",
      coordinates: { lat: 40.7128, lng: -74.006 },
      status: "out_for_delivery",
      priority: "standard",
      packageType: "box",
      weight: 2.5,
      dimensions: { length: 12, width: 8, height: 6 },
      specialInstructions: "Leave at front door if no answer",
      deliveryWindow: { start: "09:00", end: "17:00" },
      attempts: 0,
      maxAttempts: 3,
      estimatedDeliveryTime: "2:30 PM",
    },
    {
      id: "2",
      trackingNumber: "1Z999AA1234567891",
      recipientName: "Jane Doe",
      recipientPhone: "+1-555-0124",
      address: "456 Oak Ave, Brooklyn, NY 11201",
      coordinates: { lat: 40.6892, lng: -73.9442 },
      status: "delivered",
      priority: "priority",
      packageType: "envelope",
      weight: 0.5,
      attempts: 1,
      maxAttempts: 3,
      estimatedDeliveryTime: "11:00 AM",
      actualDeliveryTime: "10:45 AM",
      deliveryTime: new Date(Date.now() - 2 * 60 * 60 * 1000),
      signature: "J. Doe",
      customerRating: 5,
      proofOfDelivery: {
        signature: "J. Doe",
        location: { lat: 40.6892, lng: -73.9442 },
      },
    },
    {
      id: "3",
      trackingNumber: "1Z999AA1234567892",
      recipientName: "Bob Johnson",
      address: "789 Pine St, Queens, NY 11375",
      coordinates: { lat: 40.7282, lng: -73.7949 },
      status: "failed",
      priority: "express",
      packageType: "box",
      weight: 5.0,
      dimensions: { length: 16, width: 12, height: 8 },
      attempts: 2,
      maxAttempts: 3,
      estimatedDeliveryTime: "4:00 PM",
      notes: "Customer not available, will retry tomorrow",
    },
    {
      id: "4",
      trackingNumber: "1Z999AA1234567893",
      recipientName: "Alice Wilson",
      recipientPhone: "+1-555-0126",
      address: "321 Elm Dr, Manhattan, NY 10016",
      coordinates: { lat: 40.7505, lng: -73.9934 },
      status: "pending",
      priority: "overnight",
      packageType: "tube",
      weight: 1.2,
      deliveryWindow: { start: "08:00", end: "10:00" },
      attempts: 0,
      maxAttempts: 3,
      estimatedDeliveryTime: "9:00 AM",
      specialInstructions: "Signature required, business address",
    },
  ];

  const filterDeliveries = () => {
    let filtered = deliveries;

    if (searchQuery) {
      filtered = filtered.filter(
        (delivery) =>
          delivery.trackingNumber
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          delivery.recipientName
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          delivery.address.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    if (selectedStatus !== "all") {
      filtered = filtered.filter(
        (delivery) => delivery.status === selectedStatus,
      );
    }

    if (selectedPriority !== "all") {
      filtered = filtered.filter(
        (delivery) => delivery.priority === selectedPriority,
      );
    }

    setFilteredDeliveries(filtered);
  };

  const updateDeliveryStatus = async (
    deliveryId: string,
    newStatus: DeliveryItem["status"],
    additionalData?: Partial<DeliveryItem>,
  ) => {
    const updatedDeliveries = deliveries.map((delivery) => {
      if (delivery.id === deliveryId) {
        const updated = {
          ...delivery,
          status: newStatus,
          ...additionalData,
        };

        if (newStatus === "delivered") {
          updated.deliveryTime = new Date();
          updated.actualDeliveryTime = new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          });
        } else if (newStatus === "failed") {
          updated.attempts = delivery.attempts + 1;
        }

        return updated;
      }
      return delivery;
    });

    setDeliveries(updatedDeliveries);
    await setItem("delivery_tracking", JSON.stringify(updatedDeliveries));
    console.log(`✅ Delivery ${deliveryId} status updated to ${newStatus}`);
  };

  const calculateDistance = (
    coord1: { lat: number; lng: number },
    coord2: { lat: number; lng: number },
  ): number => {
    const R = 3959; // Earth's radius in miles
    const dLat = ((coord2.lat - coord1.lat) * Math.PI) / 180;
    const dLng = ((coord2.lng - coord1.lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((coord1.lat * Math.PI) / 180) *
        Math.cos((coord2.lat * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const getStatusColor = (status: DeliveryItem["status"]) => {
    switch (status) {
      case "pending":
        return "#6C757D";
      case "in_transit":
        return "#17A2B8";
      case "out_for_delivery":
        return "#FFC107";
      case "delivered":
        return "#28A745";
      case "failed":
        return "#DC3545";
      case "returned":
        return "#6F42C1";
      default:
        return "#6C757D";
    }
  };

  const getStatusIcon = (status: DeliveryItem["status"]) => {
    switch (status) {
      case "pending":
        return <Clock size={16} color={getStatusColor(status)} />;
      case "in_transit":
        return <Truck size={16} color={getStatusColor(status)} />;
      case "out_for_delivery":
        return <Navigation size={16} color={getStatusColor(status)} />;
      case "delivered":
        return <CheckCircle size={16} color={getStatusColor(status)} />;
      case "failed":
        return <AlertCircle size={16} color={getStatusColor(status)} />;
      case "returned":
        return <Package size={16} color={getStatusColor(status)} />;
      default:
        return <Package size={16} color={getStatusColor(status)} />;
    }
  };

  const getPriorityColor = (priority: DeliveryItem["priority"]) => {
    switch (priority) {
      case "overnight":
        return "#DC3545";
      case "express":
        return "#FD7E14";
      case "priority":
        return "#FFC107";
      case "standard":
        return "#28A745";
      default:
        return "#6C757D";
    }
  };

  const renderDeliveryItem = (delivery: DeliveryItem) => {
    const distance = currentLocation
      ? calculateDistance(currentLocation, delivery.coordinates)
      : 0;

    return (
      <TouchableOpacity
        key={delivery.id}
        style={styles.deliveryItem}
        onPress={() => {
          setSelectedDelivery(delivery);
          setShowDeliveryModal(true);
        }}
      >
        <View style={styles.deliveryHeader}>
          <View style={styles.deliveryInfo}>
            <Text style={styles.trackingNumber}>{delivery.trackingNumber}</Text>
            <Text style={styles.recipientName}>{delivery.recipientName}</Text>
          </View>

          <View style={styles.deliveryStatus}>
            {getStatusIcon(delivery.status)}
            <View
              style={[
                styles.priorityBadge,
                { backgroundColor: getPriorityColor(delivery.priority) },
              ]}
            >
              <Text style={styles.priorityText}>
                {delivery.priority.toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.deliveryDetails}>
          <View style={styles.addressRow}>
            <MapPin size={14} color="#666" />
            <Text style={styles.address} numberOfLines={1}>
              {delivery.address}
            </Text>
            {currentLocation && (
              <Text style={styles.distance}>{distance.toFixed(1)} mi</Text>
            )}
          </View>

          <View style={styles.timeRow}>
            <Clock size={14} color="#666" />
            <Text style={styles.estimatedTime}>
              Est: {delivery.estimatedDeliveryTime}
            </Text>
            {delivery.actualDeliveryTime && (
              <Text style={styles.actualTime}>
                Actual: {delivery.actualDeliveryTime}
              </Text>
            )}
          </View>

          <View style={styles.packageInfo}>
            <Text style={styles.packageType}>
              {delivery.packageType.toUpperCase()}
            </Text>
            <Text style={styles.weight}>{delivery.weight} lbs</Text>
            <Text style={styles.attempts}>
              Attempts: {delivery.attempts}/{delivery.maxAttempts}
            </Text>
          </View>
        </View>

        {delivery.specialInstructions && (
          <View style={styles.instructionsRow}>
            <FileText size={12} color="#FFC107" />
            <Text style={styles.instructions} numberOfLines={1}>
              {delivery.specialInstructions}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderDeliveryModal = () => {
    if (!selectedDelivery) return null;

    return (
      <Modal
        visible={showDeliveryModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Delivery Details</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowDeliveryModal(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {/* Tracking Info */}
            <View style={styles.detailSection}>
              <Text style={styles.detailTitle}>Tracking Information</Text>
              <Text style={styles.detailText}>
                Tracking: {selectedDelivery.trackingNumber}
              </Text>
              <View style={styles.statusRow}>
                {getStatusIcon(selectedDelivery.status)}
                <Text style={styles.statusText}>
                  {selectedDelivery.status.replace("_", " ").toUpperCase()}
                </Text>
              </View>
              <Text style={styles.detailText}>
                Priority: {selectedDelivery.priority.toUpperCase()}
              </Text>
            </View>

            {/* Recipient Info */}
            <View style={styles.detailSection}>
              <Text style={styles.detailTitle}>Recipient</Text>
              <Text style={styles.detailText}>
                {selectedDelivery.recipientName}
              </Text>
              <Text style={styles.detailText}>{selectedDelivery.address}</Text>
              {selectedDelivery.recipientPhone && (
                <TouchableOpacity style={styles.phoneRow}>
                  <Phone size={16} color="#003F87" />
                  <Text style={styles.phoneText}>
                    {selectedDelivery.recipientPhone}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Package Details */}
            <View style={styles.detailSection}>
              <Text style={styles.detailTitle}>Package Details</Text>
              <Text style={styles.detailText}>
                Type: {selectedDelivery.packageType.toUpperCase()}
              </Text>
              <Text style={styles.detailText}>
                Weight: {selectedDelivery.weight} lbs
              </Text>
              {selectedDelivery.dimensions && (
                <Text style={styles.detailText}>
                  Dimensions: {selectedDelivery.dimensions.length}&quot; ×{" "}
                  {selectedDelivery.dimensions.width}&quot; ×{" "}
                  {selectedDelivery.dimensions.height}&quot;
                </Text>
              )}
            </View>

            {/* Delivery Window */}
            {selectedDelivery.deliveryWindow && (
              <View style={styles.detailSection}>
                <Text style={styles.detailTitle}>Delivery Window</Text>
                <Text style={styles.detailText}>
                  {selectedDelivery.deliveryWindow.start} -{" "}
                  {selectedDelivery.deliveryWindow.end}
                </Text>
              </View>
            )}

            {/* Special Instructions */}
            {selectedDelivery.specialInstructions && (
              <View style={styles.detailSection}>
                <Text style={styles.detailTitle}>Special Instructions</Text>
                <Text style={styles.detailText}>
                  {selectedDelivery.specialInstructions}
                </Text>
              </View>
            )}

            {/* Delivery History */}
            <View style={styles.detailSection}>
              <Text style={styles.detailTitle}>Delivery History</Text>
              <Text style={styles.detailText}>
                Attempts: {selectedDelivery.attempts}/
                {selectedDelivery.maxAttempts}
              </Text>
              {selectedDelivery.deliveryTime && (
                <Text style={styles.detailText}>
                  Delivered: {selectedDelivery.deliveryTime.toLocaleString()}
                </Text>
              )}
              {selectedDelivery.signature && (
                <Text style={styles.detailText}>
                  Signature: {selectedDelivery.signature}
                </Text>
              )}
              {selectedDelivery.notes && (
                <Text style={styles.detailText}>
                  Notes: {selectedDelivery.notes}
                </Text>
              )}
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              {selectedDelivery.status === "out_for_delivery" && (
                <>
                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      { backgroundColor: "#28A745" },
                    ]}
                    onPress={() => {
                      updateDeliveryStatus(selectedDelivery.id, "delivered", {
                        signature: "Digital Signature",
                        proofOfDelivery: {
                          signature: "Digital Signature",
                          location: currentLocation || undefined,
                        },
                      });
                      setShowDeliveryModal(false);
                    }}
                  >
                    <CheckCircle size={20} color="#fff" />
                    <Text style={styles.actionButtonText}>Mark Delivered</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      { backgroundColor: "#FFC107" },
                    ]}
                    onPress={() => {
                      // Open camera for proof of delivery
                      console.log("Opening camera for proof of delivery");
                    }}
                  >
                    <Camera size={20} color="#fff" />
                    <Text style={styles.actionButtonText}>Take Photo</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      { backgroundColor: "#DC3545" },
                    ]}
                    onPress={() => {
                      updateDeliveryStatus(selectedDelivery.id, "failed", {
                        notes: "Delivery attempt failed",
                      });
                      setShowDeliveryModal(false);
                    }}
                  >
                    <AlertCircle size={20} color="#fff" />
                    <Text style={styles.actionButtonText}>Mark Failed</Text>
                  </TouchableOpacity>
                </>
              )}

              {selectedDelivery.status === "pending" && (
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: "#17A2B8" }]}
                  onPress={() => {
                    updateDeliveryStatus(
                      selectedDelivery.id,
                      "out_for_delivery",
                    );
                    setShowDeliveryModal(false);
                  }}
                >
                  <Truck size={20} color="#fff" />
                  <Text style={styles.actionButtonText}>Start Delivery</Text>
                </TouchableOpacity>
              )}

              {selectedDelivery.recipientPhone && (
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: "#003F87" }]}
                  onPress={() => {
                    console.log(
                      "Calling customer:",
                      selectedDelivery.recipientPhone,
                    );
                  }}
                >
                  <Phone size={20} color="#fff" />
                  <Text style={styles.actionButtonText}>Call Customer</Text>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>
        </View>
      </Modal>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header with Search and Filter */}
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Search size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search deliveries..."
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

      {/* Filter Options */}
      {showFilters && (
        <View style={styles.filterContainer}>
          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>Status:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {[
                "all",
                "pending",
                "in_transit",
                "out_for_delivery",
                "delivered",
                "failed",
                "returned",
              ].map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.filterChip,
                    selectedStatus === status && styles.filterChipActive,
                  ]}
                  onPress={() => setSelectedStatus(status)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      selectedStatus === status && styles.filterChipTextActive,
                    ]}
                  >
                    {status.replace("_", " ").toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>Priority:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {["all", "standard", "priority", "express", "overnight"].map(
                (priority) => (
                  <TouchableOpacity
                    key={priority}
                    style={[
                      styles.filterChip,
                      selectedPriority === priority && styles.filterChipActive,
                    ]}
                    onPress={() => setSelectedPriority(priority)}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        selectedPriority === priority &&
                          styles.filterChipTextActive,
                      ]}
                    >
                      {priority.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ),
              )}
            </ScrollView>
          </View>
        </View>
      )}

      {/* Summary Stats */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryNumber}>
            {filteredDeliveries.filter((d) => d.status === "delivered").length}
          </Text>
          <Text style={styles.summaryLabel}>Delivered</Text>
        </View>

        <View style={styles.summaryItem}>
          <Text style={styles.summaryNumber}>
            {
              filteredDeliveries.filter((d) => d.status === "out_for_delivery")
                .length
            }
          </Text>
          <Text style={styles.summaryLabel}>Out for Delivery</Text>
        </View>

        <View style={styles.summaryItem}>
          <Text style={styles.summaryNumber}>
            {filteredDeliveries.filter((d) => d.status === "pending").length}
          </Text>
          <Text style={styles.summaryLabel}>Pending</Text>
        </View>

        <View style={styles.summaryItem}>
          <Text style={styles.summaryNumber}>
            {filteredDeliveries.filter((d) => d.status === "failed").length}
          </Text>
          <Text style={styles.summaryLabel}>Failed</Text>
        </View>
      </View>

      {/* Delivery List */}
      <ScrollView style={styles.deliveryList}>
        {filteredDeliveries.map(renderDeliveryItem)}
      </ScrollView>

      {/* Delivery Details Modal */}
      {renderDeliveryModal()}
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
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  filterButton: {
    padding: 8,
  },
  filterContainer: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  filterRow: {
    marginBottom: 12,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  filterChip: {
    backgroundColor: "#f8f9fa",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: "#003F87",
  },
  filterChipText: {
    fontSize: 12,
    color: "#666",
  },
  filterChipTextActive: {
    color: "#fff",
  },
  summaryContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#003F87",
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: "#666",
  },
  deliveryList: {
    flex: 1,
  },
  deliveryItem: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 8,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  deliveryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  deliveryInfo: {
    flex: 1,
  },
  trackingNumber: {
    fontSize: 16,
    fontWeight: "600",
    color: "#003F87",
    marginBottom: 4,
  },
  recipientName: {
    fontSize: 14,
    color: "#333",
  },
  deliveryStatus: {
    alignItems: "flex-end",
    gap: 8,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#fff",
  },
  deliveryDetails: {
    gap: 8,
    marginBottom: 8,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  address: {
    flex: 1,
    fontSize: 14,
    color: "#666",
  },
  distance: {
    fontSize: 12,
    color: "#003F87",
    fontWeight: "600",
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  estimatedTime: {
    fontSize: 14,
    color: "#666",
  },
  actualTime: {
    fontSize: 14,
    color: "#28A745",
    fontWeight: "600",
  },
  packageInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  packageType: {
    fontSize: 12,
    color: "#666",
    fontWeight: "600",
  },
  weight: {
    fontSize: 12,
    color: "#666",
  },
  attempts: {
    fontSize: 12,
    color: "#FFC107",
    fontWeight: "600",
  },
  instructionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFF3CD",
    padding: 8,
    borderRadius: 4,
  },
  instructions: {
    flex: 1,
    fontSize: 12,
    color: "#856404",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#003F87",
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 16,
    color: "#003F87",
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  detailSection: {
    marginBottom: 24,
  },
  detailTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#003F87",
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: "#333",
    marginBottom: 4,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  statusText: {
    fontSize: 14,
    color: "#333",
    fontWeight: "600",
  },
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  phoneText: {
    fontSize: 14,
    color: "#003F87",
    textDecorationLine: "underline",
  },
  actionButtons: {
    gap: 12,
    marginTop: 24,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 8,
    gap: 8,
  },
  actionButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
