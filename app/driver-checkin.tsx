import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Switch,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Clock,
  CheckCircle,
  AlertTriangle,
  User,
  Truck,
  MapPin,
} from "lucide-react-native";
import { useAuth } from "@/providers/AuthProvider";
import { useStorage } from "@/providers/StorageProvider";

interface CheckInData {
  timestamp: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  vehicleInspection: {
    completed: boolean;
    issues: string[];
  };
  equipmentCheck: {
    scanner: boolean;
    uniform: boolean;
    keys: boolean;
    bags: boolean;
  };
  shiftType: "morning" | "afternoon" | "evening";
  notes: string;
}

export default function DriverCheckInScreen() {
  const { user } = useAuth();
  const { getItem, setItem } = useStorage();
  const [isCheckedIn, setIsCheckedIn] = useState<boolean>(false);
  const [checkInTime, setCheckInTime] = useState<string>("");
  const [equipmentCheck, setEquipmentCheck] = useState({
    scanner: false,
    uniform: false,
    keys: false,
    bags: false,
  });
  const [vehicleInspected, setVehicleInspected] = useState<boolean>(false);
  const [currentLocation, setCurrentLocation] = useState<string>("Loading...");

  useEffect(() => {
    loadCheckInStatus();
    getCurrentLocation();
  }, []);

  const loadCheckInStatus = async () => {
    try {
      const status = await getItem("driver_checkin_status");
      const time = await getItem("driver_checkin_time");
      if (status) {
        setIsCheckedIn(JSON.parse(status));
      }
      if (time) {
        setCheckInTime(time);
      }
    } catch (error) {
      console.error("Error loading check-in status:", error);
    }
  };

  const getCurrentLocation = () => {
    // Mock location for demo
    setCurrentLocation("USPS Distribution Center - Main St");
  };

  const handleCheckIn = async () => {
    try {
      // Validate equipment check
      const allEquipmentChecked = Object.values(equipmentCheck).every(Boolean);
      if (!allEquipmentChecked) {
        Alert.alert(
          "Equipment Check Required",
          "Please confirm all equipment is available before checking in.",
        );
        return;
      }

      if (!vehicleInspected) {
        Alert.alert(
          "Vehicle Inspection Required",
          "Please complete vehicle inspection before checking in.",
        );
        return;
      }

      const checkInData: CheckInData = {
        timestamp: new Date().toISOString(),
        location: {
          latitude: 40.7128,
          longitude: -74.006,
          address: currentLocation,
        },
        vehicleInspection: {
          completed: vehicleInspected,
          issues: [],
        },
        equipmentCheck,
        shiftType: getShiftType(),
        notes: "",
      };

      await setItem("driver_checkin_status", JSON.stringify(true));
      await setItem("driver_checkin_time", new Date().toLocaleTimeString());
      await setItem("driver_checkin_data", JSON.stringify(checkInData));

      setIsCheckedIn(true);
      setCheckInTime(new Date().toLocaleTimeString());

      Alert.alert(
        "Check-In Successful",
        "You have been successfully checked in for your shift.",
      );
    } catch (error) {
      console.error("Error during check-in:", error);
      Alert.alert(
        "Check-In Failed",
        "There was an error during check-in. Please try again.",
      );
    }
  };

  const handleCheckOut = async () => {
    try {
      await setItem("driver_checkin_status", JSON.stringify(false));
      await setItem("driver_checkin_time", "");

      setIsCheckedIn(false);
      setCheckInTime("");

      Alert.alert(
        "Check-Out Successful",
        "You have been successfully checked out. Have a safe trip home!",
      );
    } catch (error) {
      console.error("Error during check-out:", error);
      Alert.alert(
        "Check-Out Failed",
        "There was an error during check-out. Please try again.",
      );
    }
  };

  const getShiftType = (): "morning" | "afternoon" | "evening" => {
    const hour = new Date().getHours();
    if (hour < 12) return "morning";
    if (hour < 18) return "afternoon";
    return "evening";
  };

  const toggleEquipment = (item: keyof typeof equipmentCheck) => {
    setEquipmentCheck((prev) => ({
      ...prev,
      [item]: !prev[item],
    }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        {/* Status Header */}
        <View
          style={[
            styles.statusCard,
            isCheckedIn ? styles.checkedIn : styles.checkedOut,
          ]}
        >
          <View style={styles.statusHeader}>
            {isCheckedIn ? (
              <CheckCircle size={32} color="#10B981" />
            ) : (
              <Clock size={32} color="#F59E0B" />
            )}
            <View style={styles.statusText}>
              <Text style={styles.statusTitle}>
                {isCheckedIn ? "Checked In" : "Ready to Check In"}
              </Text>
              <Text style={styles.statusSubtitle}>
                {isCheckedIn
                  ? `Since ${checkInTime}`
                  : "Complete pre-shift checklist"}
              </Text>
            </View>
          </View>
        </View>

        {/* Driver Info */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <User size={24} color="#003F87" />
            <Text style={styles.cardTitle}>Driver Information</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Name:</Text>
            <Text style={styles.infoValue}>{user?.name || "John Doe"}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Employee ID:</Text>
            <Text style={styles.infoValue}>{user?.employeeId || "EMP001"}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Shift:</Text>
            <Text style={styles.infoValue}>
              {getShiftType().charAt(0).toUpperCase() + getShiftType().slice(1)}
            </Text>
          </View>
        </View>

        {/* Location */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MapPin size={24} color="#003F87" />
            <Text style={styles.cardTitle}>Current Location</Text>
          </View>
          <Text style={styles.locationText}>{currentLocation}</Text>
        </View>

        {!isCheckedIn && (
          <>
            {/* Equipment Check */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <CheckCircle size={24} color="#003F87" />
                <Text style={styles.cardTitle}>Equipment Checklist</Text>
              </View>

              {Object.entries(equipmentCheck).map(([key, value]) => (
                <View key={key} style={styles.checklistItem}>
                  <Text style={styles.checklistLabel}>
                    {key.charAt(0).toUpperCase() + key.slice(1)}
                  </Text>
                  <Switch
                    value={value}
                    onValueChange={() =>
                      toggleEquipment(key as keyof typeof equipmentCheck)
                    }
                    trackColor={{ false: "#E5E7EB", true: "#10B981" }}
                    thumbColor={value ? "#FFFFFF" : "#9CA3AF"}
                  />
                </View>
              ))}
            </View>

            {/* Vehicle Inspection */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Truck size={24} color="#003F87" />
                <Text style={styles.cardTitle}>Vehicle Inspection</Text>
              </View>

              <View style={styles.checklistItem}>
                <Text style={styles.checklistLabel}>
                  Vehicle Inspection Completed
                </Text>
                <Switch
                  value={vehicleInspected}
                  onValueChange={setVehicleInspected}
                  trackColor={{ false: "#E5E7EB", true: "#10B981" }}
                  thumbColor={vehicleInspected ? "#FFFFFF" : "#9CA3AF"}
                />
              </View>

              {!vehicleInspected && (
                <View style={styles.warningBox}>
                  <AlertTriangle size={20} color="#F59E0B" />
                  <Text style={styles.warningText}>
                    Complete vehicle inspection before checking in
                  </Text>
                </View>
              )}
            </View>
          </>
        )}

        {/* Action Button */}
        <TouchableOpacity
          style={[
            styles.actionButton,
            isCheckedIn ? styles.checkOutButton : styles.checkInButton,
          ]}
          onPress={isCheckedIn ? handleCheckOut : handleCheckIn}
        >
          <Text style={styles.actionButtonText}>
            {isCheckedIn ? "Check Out" : "Check In"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  statusCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  checkedIn: {
    borderLeftWidth: 4,
    borderLeftColor: "#10B981",
  },
  checkedOut: {
    borderLeftWidth: 4,
    borderLeftColor: "#F59E0B",
  },
  statusHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusText: {
    marginLeft: 16,
    flex: 1,
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 4,
  },
  statusSubtitle: {
    fontSize: 14,
    color: "#6B7280",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1F2937",
    marginLeft: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  infoLabel: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
  },
  infoValue: {
    fontSize: 14,
    color: "#1F2937",
    fontWeight: "bold",
  },
  locationText: {
    fontSize: 16,
    color: "#1F2937",
    textAlign: "center",
    padding: 12,
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
  },
  checklistItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  checklistLabel: {
    fontSize: 16,
    color: "#1F2937",
    flex: 1,
  },
  warningBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF3C7",
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  warningText: {
    fontSize: 14,
    color: "#92400E",
    marginLeft: 8,
    flex: 1,
  },
  actionButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginTop: 16,
    marginBottom: 32,
  },
  checkInButton: {
    backgroundColor: "#10B981",
  },
  checkOutButton: {
    backgroundColor: "#EF4444",
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
});
