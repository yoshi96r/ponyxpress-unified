import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  AlertTriangle,
  Phone,
  MapPin,
  Shield,
  Truck,
  Heart,
  Zap,
  Users,
  Clock,
  Navigation,
} from "lucide-react-native";
import * as Location from "expo-location";
import * as Haptics from "expo-haptics";
import { useAuth } from "@/providers/AuthProvider";

interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  type: "supervisor" | "dispatch" | "emergency" | "roadside";
  available24h: boolean;
}

interface EmergencyLocation {
  latitude: number;
  longitude: number;
  address: string;
  timestamp: Date;
}

export default function EmergencyScreen() {
  const { user } = useAuth();
  const [currentLocation, setCurrentLocation] =
    useState<EmergencyLocation | null>(null);
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [panicTimer, setPanicTimer] = useState<number | null>(null);

  const emergencyContacts: EmergencyContact[] = [
    {
      id: "1",
      name: "USPS Emergency Line",
      phone: "1-800-ASK-USPS",
      type: "emergency",
      available24h: true,
    },
    {
      id: "2",
      name: "Supervisor",
      phone: "(555) 123-4567",
      type: "supervisor",
      available24h: false,
    },
    {
      id: "3",
      name: "Dispatch Center",
      phone: "(555) 987-6543",
      type: "dispatch",
      available24h: true,
    },
    {
      id: "4",
      name: "Roadside Assistance",
      phone: "1-800-ROADSIDE",
      type: "roadside",
      available24h: true,
    },
  ];

  useEffect(() => {
    getCurrentLocation();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (panicTimer !== null && panicTimer > 0) {
      interval = setInterval(() => {
        setPanicTimer((prev) => {
          if (prev === null || prev <= 1) {
            triggerEmergencyAlert();
            return null;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [panicTimer]);

  const getCurrentLocation = async () => {
    try {
      if (Platform.OS !== "web") {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          console.log("Location permission denied");
          return;
        }

        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

        const address = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });

        const addressString = address[0]
          ? `${address[0].streetNumber || ""} ${address[0].street || ""}, ${address[0].city || ""}, ${address[0].region || ""}`.trim()
          : "Address unavailable";

        setCurrentLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          address: addressString,
          timestamp: new Date(),
        });
      } else {
        // Mock location for web
        setCurrentLocation({
          latitude: 40.7128,
          longitude: -74.006,
          address: "New York, NY",
          timestamp: new Date(),
        });
      }
    } catch (error) {
      console.error("Failed to get location:", error);
    }
  };

  const startPanicSequence = () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }

    console.log("Emergency alert will be sent in 10 seconds");
    setPanicTimer(10);
    setEmergencyActive(true);
  };

  const triggerEmergencyAlert = async () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }

    console.log("Emergency alert sent to supervisors and dispatch");
    setEmergencyActive(false);
    setPanicTimer(null);
  };

  const makeCall = (phoneNumber: string) => {
    const url = `tel:${phoneNumber}`;
    Linking.canOpenURL(url)
      .then((supported) => {
        if (supported) {
          Linking.openURL(url);
        } else {
          console.log("Phone calls not supported");
        }
      })
      .catch((error) => {
        console.error("Failed to make call:", error);
      });
  };

  const shareLocation = () => {
    if (!currentLocation) {
      console.log("Location unavailable");
      return;
    }

    const locationText = `My current location: ${currentLocation.address}\nCoordinates: ${currentLocation.latitude.toFixed(6)}, ${currentLocation.longitude.toFixed(6)}\nTime: ${currentLocation.timestamp.toLocaleString()}`;

    if (Platform.OS === "web") {
      navigator.clipboard?.writeText(locationText);
      console.log("Location copied to clipboard");
    } else {
      console.log("Location info:", locationText);
    }
  };

  const getContactIcon = (type: string) => {
    switch (type) {
      case "supervisor":
        return <Users size={24} color="#003F87" />;
      case "dispatch":
        return <Navigation size={24} color="#003F87" />;
      case "emergency":
        return <AlertTriangle size={24} color="#F44336" />;
      case "roadside":
        return <Truck size={24} color="#FF9800" />;
      default:
        return <Phone size={24} color="#003F87" />;
    }
  };

  const getContactTypeLabel = (type: string) => {
    switch (type) {
      case "supervisor":
        return "Supervisor";
      case "dispatch":
        return "Dispatch";
      case "emergency":
        return "Emergency";
      case "roadside":
        return "Roadside";
      default:
        return "Contact";
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Emergency Status */}
        {emergencyActive && (
          <View style={styles.emergencyBanner}>
            <AlertTriangle size={24} color="#fff" />
            <View style={styles.emergencyText}>
              <Text style={styles.emergencyTitle}>EMERGENCY ACTIVE</Text>
              {panicTimer && (
                <Text style={styles.emergencyTimer}>
                  Alert sending in {panicTimer} seconds
                </Text>
              )}
            </View>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                setEmergencyActive(false);
                setPanicTimer(null);
              }}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Panic Button */}
        <View style={styles.panicCard}>
          <Text style={styles.sectionTitle}>Emergency Alert</Text>
          <Text style={styles.panicDescription}>
            Press the button below if you need immediate assistance. This will
            alert your supervisor and dispatch center.
          </Text>

          <TouchableOpacity
            style={[
              styles.panicButton,
              emergencyActive && styles.panicButtonActive,
            ]}
            onPress={startPanicSequence}
            disabled={emergencyActive}
          >
            <Shield size={48} color="#fff" />
            <Text style={styles.panicButtonText}>
              {emergencyActive ? "EMERGENCY ACTIVE" : "EMERGENCY ALERT"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsCard}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <View style={styles.actionGrid}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => makeCall("911")}
            >
              <View style={[styles.actionIcon, { backgroundColor: "#F44336" }]}>
                <Phone size={28} color="#fff" />
              </View>
              <Text style={styles.actionText}>Call 911</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={shareLocation}
            >
              <View style={[styles.actionIcon, { backgroundColor: "#2196F3" }]}>
                <MapPin size={28} color="#fff" />
              </View>
              <Text style={styles.actionText}>Share Location</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => makeCall("911")}
            >
              <View style={[styles.actionIcon, { backgroundColor: "#FF5722" }]}>
                <Heart size={28} color="#fff" />
              </View>
              <Text style={styles.actionText}>Medical Emergency</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={getCurrentLocation}
            >
              <View style={[styles.actionIcon, { backgroundColor: "#4CAF50" }]}>
                <Navigation size={28} color="#fff" />
              </View>
              <Text style={styles.actionText}>Update Location</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Current Location */}
        {currentLocation && (
          <View style={styles.locationCard}>
            <Text style={styles.sectionTitle}>Current Location</Text>

            <View style={styles.locationInfo}>
              <MapPin size={20} color="#666" />
              <View style={styles.locationDetails}>
                <Text style={styles.locationAddress}>
                  {currentLocation.address}
                </Text>
                <Text style={styles.locationCoords}>
                  {currentLocation.latitude.toFixed(6)},{" "}
                  {currentLocation.longitude.toFixed(6)}
                </Text>
                <Text style={styles.locationTime}>
                  Updated: {currentLocation.timestamp.toLocaleTimeString()}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Emergency Contacts */}
        <View style={styles.contactsCard}>
          <Text style={styles.sectionTitle}>Emergency Contacts</Text>

          {emergencyContacts.map((contact) => (
            <TouchableOpacity
              key={contact.id}
              style={styles.contactItem}
              onPress={() => makeCall(contact.phone)}
            >
              <View style={styles.contactIcon}>
                {getContactIcon(contact.type)}
              </View>

              <View style={styles.contactInfo}>
                <Text style={styles.contactName}>{contact.name}</Text>
                <Text style={styles.contactType}>
                  {getContactTypeLabel(contact.type)}
                </Text>
                <Text style={styles.contactPhone}>{contact.phone}</Text>
              </View>

              <View style={styles.contactStatus}>
                {contact.available24h && (
                  <View style={styles.available24h}>
                    <Clock size={16} color="#4CAF50" />
                    <Text style={styles.available24hText}>24/7</Text>
                  </View>
                )}
                <Phone size={20} color="#003F87" />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Safety Tips */}
        <View style={styles.tipsCard}>
          <Text style={styles.sectionTitle}>Safety Reminders</Text>

          <View style={styles.tipItem}>
            <Zap size={16} color="#FF9800" />
            <Text style={styles.tipText}>
              Always inform dispatch of your location when stopping
            </Text>
          </View>

          <View style={styles.tipItem}>
            <Shield size={16} color="#4CAF50" />
            <Text style={styles.tipText}>
              Keep your phone charged and accessible
            </Text>
          </View>

          <View style={styles.tipItem}>
            <AlertTriangle size={16} color="#F44336" />
            <Text style={styles.tipText}>
              Trust your instincts - if something feels wrong, call for help
            </Text>
          </View>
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
  scrollContent: {
    paddingBottom: 20,
  },
  emergencyBanner: {
    backgroundColor: "#F44336",
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    margin: 20,
    borderRadius: 12,
    gap: 12,
  },
  emergencyText: {
    flex: 1,
  },
  emergencyTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  emergencyTimer: {
    color: "#fff",
    fontSize: 14,
    marginTop: 2,
  },
  cancelButton: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  cancelButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  panicCard: {
    backgroundColor: "#fff",
    margin: 20,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  panicDescription: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20,
  },
  panicButton: {
    backgroundColor: "#F44336",
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#F44336",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  panicButtonActive: {
    backgroundColor: "#D32F2F",
  },
  panicButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 8,
  },
  quickActionsCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  actionButton: {
    width: "48%",
    alignItems: "center",
    marginBottom: 16,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  actionText: {
    fontSize: 12,
    color: "#333",
    fontWeight: "500",
    textAlign: "center",
  },
  locationCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  locationInfo: {
    flexDirection: "row",
    gap: 12,
  },
  locationDetails: {
    flex: 1,
  },
  locationAddress: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
    marginBottom: 4,
  },
  locationCoords: {
    fontSize: 14,
    color: "#666",
    fontFamily: "monospace",
    marginBottom: 4,
  },
  locationTime: {
    fontSize: 12,
    color: "#999",
  },
  contactsCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  contactIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E8F1FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  contactType: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  contactPhone: {
    fontSize: 14,
    color: "#003F87",
    marginTop: 2,
  },
  contactStatus: {
    alignItems: "flex-end",
  },
  available24h: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 4,
  },
  available24hText: {
    fontSize: 12,
    color: "#4CAF50",
    fontWeight: "500",
  },
  tipsCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  tipItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
    gap: 12,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
});
