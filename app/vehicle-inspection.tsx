import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Switch,
} from "react-native";
import {
  Truck,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Camera,
  FileText,
  Fuel,
  Gauge,
  Wrench,
  Eye,
  Zap,
  Shield,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";

interface InspectionItem {
  id: string;
  category: string;
  item: string;
  status: "good" | "needs_attention" | "defective" | null;
  notes: string;
  required: boolean;
}

interface VehicleInfo {
  vehicleNumber: string;
  mileage: string;
  fuelLevel: number;
  lastInspection: string | null;
}

export default function VehicleInspectionScreen() {
  const [vehicleInfo, setVehicleInfo] = useState<VehicleInfo>({
    vehicleNumber: "USPS-2024-001",
    mileage: "",
    fuelLevel: 75,
    lastInspection: null,
  });

  const [inspectionItems, setInspectionItems] = useState<InspectionItem[]>([]);
  const [generalNotes, setGeneralNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [preInspectionComplete, setPreInspectionComplete] = useState(false);

  useEffect(() => {
    loadVehicleInfo();
    initializeInspectionItems();
  }, []);

  const loadVehicleInfo = async () => {
    try {
      const stored = await AsyncStorage.getItem("vehicle_info");
      if (stored) {
        setVehicleInfo(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Failed to load vehicle info:", error);
    }
  };

  const initializeInspectionItems = () => {
    const items: InspectionItem[] = [
      // Engine & Mechanical
      {
        id: "1",
        category: "Engine & Mechanical",
        item: "Engine Oil Level",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "2",
        category: "Engine & Mechanical",
        item: "Coolant Level",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "3",
        category: "Engine & Mechanical",
        item: "Brake Fluid Level",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "4",
        category: "Engine & Mechanical",
        item: "Power Steering Fluid",
        status: null,
        notes: "",
        required: false,
      },
      {
        id: "5",
        category: "Engine & Mechanical",
        item: "Windshield Washer Fluid",
        status: null,
        notes: "",
        required: false,
      },

      // Tires & Wheels
      {
        id: "6",
        category: "Tires & Wheels",
        item: "Front Left Tire Condition",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "7",
        category: "Tires & Wheels",
        item: "Front Right Tire Condition",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "8",
        category: "Tires & Wheels",
        item: "Rear Left Tire Condition",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "9",
        category: "Tires & Wheels",
        item: "Rear Right Tire Condition",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "10",
        category: "Tires & Wheels",
        item: "Spare Tire Condition",
        status: null,
        notes: "",
        required: false,
      },

      // Lights & Electrical
      {
        id: "11",
        category: "Lights & Electrical",
        item: "Headlights",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "12",
        category: "Lights & Electrical",
        item: "Taillights",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "13",
        category: "Lights & Electrical",
        item: "Brake Lights",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "14",
        category: "Lights & Electrical",
        item: "Turn Signals",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "15",
        category: "Lights & Electrical",
        item: "Hazard Lights",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "16",
        category: "Lights & Electrical",
        item: "Interior Lights",
        status: null,
        notes: "",
        required: false,
      },

      // Safety & Security
      {
        id: "17",
        category: "Safety & Security",
        item: "Seat Belts",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "18",
        category: "Safety & Security",
        item: "Mirrors (All)",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "19",
        category: "Safety & Security",
        item: "Horn",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "20",
        category: "Safety & Security",
        item: "Emergency Equipment",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "21",
        category: "Safety & Security",
        item: "Fire Extinguisher",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "22",
        category: "Safety & Security",
        item: "First Aid Kit",
        status: null,
        notes: "",
        required: false,
      },

      // Body & Interior
      {
        id: "23",
        category: "Body & Interior",
        item: "Windshield Condition",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "24",
        category: "Body & Interior",
        item: "Wipers & Washers",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "25",
        category: "Body & Interior",
        item: "Door Operation",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "26",
        category: "Body & Interior",
        item: "Cargo Area Condition",
        status: null,
        notes: "",
        required: true,
      },
      {
        id: "27",
        category: "Body & Interior",
        item: "Vehicle Cleanliness",
        status: null,
        notes: "",
        required: false,
      },
    ];

    setInspectionItems(items);
  };

  const updateInspectionItem = (
    itemId: string,
    status: "good" | "needs_attention" | "defective",
    notes?: string,
  ) => {
    setInspectionItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, status, notes: notes !== undefined ? notes : item.notes }
          : item,
      ),
    );
  };

  const updateItemNotes = (itemId: string, notes: string) => {
    setInspectionItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, notes } : item)),
    );
  };

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case "good":
        return "#4CAF50";
      case "needs_attention":
        return "#FF9800";
      case "defective":
        return "#F44336";
      default:
        return "#E0E0E0";
    }
  };

  const getStatusIcon = (status: string | null) => {
    switch (status) {
      case "good":
        return <CheckCircle size={20} color="#4CAF50" />;
      case "needs_attention":
        return <AlertTriangle size={20} color="#FF9800" />;
      case "defective":
        return <XCircle size={20} color="#F44336" />;
      default:
        return <View style={styles.emptyIcon} />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Engine & Mechanical":
        return <Wrench size={20} color="#003F87" />;
      case "Tires & Wheels":
        return <Gauge size={20} color="#003F87" />;
      case "Lights & Electrical":
        return <Zap size={20} color="#003F87" />;
      case "Safety & Security":
        return <Shield size={20} color="#003F87" />;
      case "Body & Interior":
        return <Eye size={20} color="#003F87" />;
      default:
        return <Truck size={20} color="#003F87" />;
    }
  };

  const validateInspection = () => {
    const requiredItems = inspectionItems.filter((item) => item.required);
    const incompleteRequired = requiredItems.filter((item) => !item.status);

    if (incompleteRequired.length > 0) {
      Alert.alert(
        "Incomplete Inspection",
        `Please complete all required items (${incompleteRequired.length} remaining).`,
      );
      return false;
    }

    const defectiveItems = inspectionItems.filter(
      (item) => item.status === "defective",
    );
    if (defectiveItems.length > 0) {
      Alert.alert(
        "Vehicle Defects Found",
        `${defectiveItems.length} defective item(s) found. This vehicle should not be operated until repairs are made.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Submit Anyway",
            style: "destructive",
            onPress: () => submitInspection(),
          },
        ],
      );
      return false;
    }

    return true;
  };

  const submitInspection = async () => {
    setIsSubmitting(true);

    try {
      const inspectionData = {
        vehicleInfo,
        inspectionItems,
        generalNotes,
        timestamp: new Date().toISOString(),
        inspector: "Current Driver", // Would come from auth context
      };

      // Save inspection locally
      await AsyncStorage.setItem(
        "last_inspection",
        JSON.stringify(inspectionData),
      );

      // Update vehicle info with new mileage and last inspection
      const updatedVehicleInfo = {
        ...vehicleInfo,
        lastInspection: new Date().toISOString(),
      };
      await AsyncStorage.setItem(
        "vehicle_info",
        JSON.stringify(updatedVehicleInfo),
      );

      // Simulate API submission
      await new Promise((resolve) => setTimeout(resolve, 2000));

      Alert.alert(
        "Inspection Complete",
        "Vehicle inspection has been submitted successfully. You can now start your route.",
        [
          {
            text: "OK",
            onPress: () => router.replace("/dashboard"),
          },
        ],
      );
    } catch (error) {
      console.error("Failed to submit inspection:", error);
      Alert.alert("Submission Failed", "Please try again or contact support.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = () => {
    if (!vehicleInfo.mileage.trim()) {
      Alert.alert("Missing Information", "Please enter the current mileage.");
      return;
    }

    if (validateInspection()) {
      submitInspection();
    }
  };

  const groupedItems = inspectionItems.reduce(
    (groups, item) => {
      if (!groups[item.category]) {
        groups[item.category] = [];
      }
      groups[item.category].push(item);
      return groups;
    },
    {} as Record<string, InspectionItem[]>,
  );

  const completedItems = inspectionItems.filter((item) => item.status).length;
  const totalItems = inspectionItems.length;
  const requiredItems = inspectionItems.filter((item) => item.required).length;
  const completedRequired = inspectionItems.filter(
    (item) => item.required && item.status,
  ).length;

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Vehicle Inspection</Text>
        <Text style={styles.subtitle}>Pre-Trip Safety Check</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Vehicle Information */}
        <View style={styles.vehicleInfoCard}>
          <View style={styles.cardHeader}>
            <Truck size={24} color="#003F87" />
            <Text style={styles.cardTitle}>Vehicle Information</Text>
          </View>

          <View style={styles.vehicleInfoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Vehicle Number</Text>
              <Text style={styles.infoValue}>{vehicleInfo.vehicleNumber}</Text>
            </View>

            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Current Mileage *</Text>
              <TextInput
                style={styles.mileageInput}
                placeholder="Enter mileage"
                value={vehicleInfo.mileage}
                onChangeText={(text) =>
                  setVehicleInfo((prev) => ({ ...prev, mileage: text }))
                }
                keyboardType="numeric"
              />
            </View>

            <View style={styles.fuelLevelContainer}>
              <View style={styles.fuelHeader}>
                <Fuel size={20} color="#003F87" />
                <Text style={styles.infoLabel}>
                  Fuel Level: {vehicleInfo.fuelLevel}%
                </Text>
              </View>
              <View style={styles.fuelBar}>
                <View
                  style={[
                    styles.fuelFill,
                    { width: `${vehicleInfo.fuelLevel}%` },
                  ]}
                />
              </View>
            </View>
          </View>
        </View>

        {/* Progress Indicator */}
        <View style={styles.progressCard}>
          <Text style={styles.cardTitle}>Inspection Progress</Text>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${(completedItems / totalItems) * 100}%` },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {completedItems} of {totalItems} items completed
            {requiredItems > 0 && (
              <Text>
                {" "}
                • {completedRequired}/{requiredItems} required items
              </Text>
            )}
          </Text>
        </View>

        {/* Inspection Categories */}
        {Object.entries(groupedItems).map(([category, items]) => (
          <View key={category} style={styles.categoryCard}>
            <View style={styles.categoryHeader}>
              {getCategoryIcon(category)}
              <Text style={styles.categoryTitle}>{category}</Text>
              <Text style={styles.categoryProgress}>
                {items.filter((item) => item.status).length}/{items.length}
              </Text>
            </View>

            {items.map((item) => (
              <View key={item.id} style={styles.inspectionItem}>
                <View style={styles.itemHeader}>
                  <View style={styles.itemNameContainer}>
                    <Text style={styles.itemName}>{item.item}</Text>
                    {item.required && (
                      <Text style={styles.requiredMark}> *</Text>
                    )}
                  </View>
                  {getStatusIcon(item.status)}
                </View>

                <View style={styles.statusButtons}>
                  <TouchableOpacity
                    style={[
                      styles.statusButton,
                      item.status === "good" && styles.statusButtonActive,
                      { borderColor: "#4CAF50" },
                    ]}
                    onPress={() => updateInspectionItem(item.id, "good")}
                  >
                    <CheckCircle
                      size={16}
                      color={item.status === "good" ? "#fff" : "#4CAF50"}
                    />
                    <Text
                      style={[
                        styles.statusButtonText,
                        item.status === "good" && styles.statusButtonTextActive,
                        { color: item.status === "good" ? "#fff" : "#4CAF50" },
                      ]}
                    >
                      Good
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.statusButton,
                      item.status === "needs_attention" &&
                        styles.statusButtonActive,
                      {
                        borderColor: "#FF9800",
                        backgroundColor:
                          item.status === "needs_attention"
                            ? "#FF9800"
                            : "transparent",
                      },
                    ]}
                    onPress={() =>
                      updateInspectionItem(item.id, "needs_attention")
                    }
                  >
                    <AlertTriangle
                      size={16}
                      color={
                        item.status === "needs_attention" ? "#fff" : "#FF9800"
                      }
                    />
                    <Text
                      style={[
                        styles.statusButtonText,
                        item.status === "needs_attention" &&
                          styles.statusButtonTextActive,
                        {
                          color:
                            item.status === "needs_attention"
                              ? "#fff"
                              : "#FF9800",
                        },
                      ]}
                    >
                      Attention
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.statusButton,
                      item.status === "defective" && styles.statusButtonActive,
                      {
                        borderColor: "#F44336",
                        backgroundColor:
                          item.status === "defective"
                            ? "#F44336"
                            : "transparent",
                      },
                    ]}
                    onPress={() => updateInspectionItem(item.id, "defective")}
                  >
                    <XCircle
                      size={16}
                      color={item.status === "defective" ? "#fff" : "#F44336"}
                    />
                    <Text
                      style={[
                        styles.statusButtonText,
                        item.status === "defective" &&
                          styles.statusButtonTextActive,
                        {
                          color:
                            item.status === "defective" ? "#fff" : "#F44336",
                        },
                      ]}
                    >
                      Defective
                    </Text>
                  </TouchableOpacity>
                </View>

                {(item.status === "needs_attention" ||
                  item.status === "defective") && (
                  <TextInput
                    style={styles.notesInput}
                    placeholder="Add notes about this issue..."
                    value={item.notes}
                    onChangeText={(text) => updateItemNotes(item.id, text)}
                    multiline
                  />
                )}
              </View>
            ))}
          </View>
        ))}

        {/* General Notes */}
        <View style={styles.notesCard}>
          <View style={styles.cardHeader}>
            <FileText size={20} color="#003F87" />
            <Text style={styles.cardTitle}>General Notes</Text>
          </View>
          <TextInput
            style={styles.generalNotesInput}
            placeholder="Any additional observations or concerns..."
            value={generalNotes}
            onChangeText={setGeneralNotes}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Submit Button */}
        <View style={styles.submitContainer}>
          <TouchableOpacity
            style={[
              styles.submitButton,
              isSubmitting && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            <CheckCircle size={20} color="#fff" />
            <Text style={styles.submitButtonText}>
              {isSubmitting ? "Submitting..." : "Complete Inspection"}
            </Text>
          </TouchableOpacity>
        </View>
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
  subtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  content: {
    flex: 1,
  },
  vehicleInfoCard: {
    backgroundColor: "#fff",
    margin: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  vehicleInfoGrid: {
    gap: 16,
  },
  infoItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  infoLabel: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  infoValue: {
    fontSize: 16,
    color: "#333",
    fontWeight: "bold",
  },
  mileageInput: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
    minWidth: 120,
    textAlign: "right",
  },
  fuelLevelContainer: {
    gap: 8,
  },
  fuelHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  fuelBar: {
    height: 8,
    backgroundColor: "#e0e0e0",
    borderRadius: 4,
    overflow: "hidden",
  },
  fuelFill: {
    height: "100%",
    backgroundColor: "#4CAF50",
    borderRadius: 4,
  },
  progressCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  progressBar: {
    height: 8,
    backgroundColor: "#e0e0e0",
    borderRadius: 4,
    overflow: "hidden",
    marginVertical: 12,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#003F87",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  categoryCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 8,
  },
  categoryTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  categoryProgress: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  inspectionItem: {
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    paddingVertical: 16,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  itemNameContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  itemName: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
  },
  requiredMark: {
    color: "#F44336",
    fontWeight: "bold",
  },
  emptyIcon: {
    width: 20,
    height: 20,
  },
  statusButtons: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },
  statusButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 6,
    gap: 4,
  },
  statusButtonActive: {
    backgroundColor: "#003F87",
  },
  statusButtonText: {
    fontSize: 12,
    fontWeight: "500",
  },
  statusButtonTextActive: {
    color: "#fff",
  },
  notesInput: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: "#f9f9f9",
    marginTop: 8,
  },
  notesCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  generalNotesInput: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: "#f9f9f9",
    minHeight: 80,
  },
  submitContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  submitButton: {
    backgroundColor: "#4CAF50",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  submitButtonDisabled: {
    backgroundColor: "#ccc",
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
