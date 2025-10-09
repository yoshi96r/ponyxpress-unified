import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  Platform,
} from "react-native";
import { router } from "expo-router";
import {
  Camera,
  Package,
  MapPin,
  User,
  CheckCircle,
  AlertCircle,
  Edit3,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute } from "@/providers/RouteProvider";
import { useSync } from "@/providers/SyncProvider";

export default function DeliveryConfirmScreen() {
  const { currentStop, completeDelivery } = useRoute();
  const { addToSyncQueue } = useSync();
  const [deliveryLocation, setDeliveryLocation] = useState("Front Door");
  const [recipientName, setRecipientName] = useState("");
  const [notes, setNotes] = useState("");
  const [photoTaken, setPhotoTaken] = useState(false);
  const [signatureCaptured, setSignatureCaptured] = useState(false);

  const handleTakePhoto = () => {
    // In production, navigate to camera screen
    Alert.alert("Photo", "Camera integration required");
    setPhotoTaken(true);
  };

  const handleSignature = () => {
    router.push("/signature");
    setSignatureCaptured(true);
  };

  const handleConfirmDelivery = async () => {
    if (!photoTaken) {
      Alert.alert(
        "Photo Required",
        "Please take a photo of the delivered package",
      );
      return;
    }

    const deliveryData = {
      trackingNumber: "9400110897700000000000",
      status: "delivered",
      location: deliveryLocation,
      recipientName,
      notes,
      timestamp: new Date().toISOString(),
      photoUrl: "mock-photo-url",
      signatureUrl: signatureCaptured ? "mock-signature-url" : null,
    };

    // Add to sync queue for offline support
    await addToSyncQueue("DELIVERY_COMPLETE", deliveryData);

    // Update local state
    completeDelivery(currentStop?.id || "1");

    Alert.alert("Delivery Confirmed", "Package has been marked as delivered", [
      {
        text: "Next Stop",
        onPress: () => router.replace("/map"),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Package Info */}
        <View style={styles.packageCard}>
          <View style={styles.packageHeader}>
            <Package size={24} color="#003F87" />
            <Text style={styles.packageTitle}>Package Details</Text>
          </View>

          <View style={styles.packageInfo}>
            <Text style={styles.trackingNumber}>9400110897700000000000</Text>
            <View style={styles.addressContainer}>
              <MapPin size={16} color="#666" />
              <Text style={styles.address}>
                {currentStop?.address || "123 Main Street, Anytown, USA 12345"}
              </Text>
            </View>
          </View>
        </View>

        {/* Delivery Location */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Location</Text>
          <View style={styles.locationOptions}>
            {["Front Door", "Back Door", "Garage", "Mailbox", "Other"].map(
              (location) => (
                <TouchableOpacity
                  key={location}
                  style={[
                    styles.locationOption,
                    deliveryLocation === location &&
                      styles.locationOptionSelected,
                  ]}
                  onPress={() => setDeliveryLocation(location)}
                >
                  <Text
                    style={[
                      styles.locationOptionText,
                      deliveryLocation === location &&
                        styles.locationOptionTextSelected,
                    ]}
                  >
                    {location}
                  </Text>
                </TouchableOpacity>
              ),
            )}
          </View>
        </View>

        {/* Proof of Delivery */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Proof of Delivery</Text>

          <TouchableOpacity
            style={[
              styles.proofButton,
              photoTaken && styles.proofButtonComplete,
            ]}
            onPress={handleTakePhoto}
          >
            {photoTaken ? (
              <CheckCircle size={24} color="#4CAF50" />
            ) : (
              <Camera size={24} color="#003F87" />
            )}
            <Text
              style={[
                styles.proofButtonText,
                photoTaken && styles.proofButtonTextComplete,
              ]}
            >
              {photoTaken ? "Photo Taken" : "Take Photo"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.proofButton,
              signatureCaptured && styles.proofButtonComplete,
            ]}
            onPress={handleSignature}
          >
            {signatureCaptured ? (
              <CheckCircle size={24} color="#4CAF50" />
            ) : (
              <Edit3 size={24} color="#003F87" />
            )}
            <Text
              style={[
                styles.proofButtonText,
                signatureCaptured && styles.proofButtonTextComplete,
              ]}
            >
              {signatureCaptured
                ? "Signature Captured"
                : "Get Signature (Optional)"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Recipient Name */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recipient Name (Optional)</Text>
          <View style={styles.inputContainer}>
            <User size={20} color="#666" />
            <TextInput
              style={styles.input}
              placeholder="Enter recipient name"
              value={recipientName}
              onChangeText={setRecipientName}
            />
          </View>
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notes (Optional)</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="Add any delivery notes..."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Warning */}
        <View style={styles.warning}>
          <AlertCircle size={20} color="#FF9800" />
          <Text style={styles.warningText}>
            Photo is required for all deliveries
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.back()}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.confirmButton,
              !photoTaken && styles.confirmButtonDisabled,
            ]}
            onPress={handleConfirmDelivery}
            disabled={!photoTaken}
          >
            <CheckCircle size={20} color="#fff" />
            <Text style={styles.confirmButtonText}>Confirm Delivery</Text>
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
  scrollContent: {
    padding: 20,
  },
  packageCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  packageHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  packageTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  packageInfo: {
    gap: 8,
  },
  trackingNumber: {
    fontSize: 14,
    color: "#003F87",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
  },
  addressContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 4,
  },
  address: {
    flex: 1,
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  locationOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  locationOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
  },
  locationOptionSelected: {
    backgroundColor: "#003F87",
    borderColor: "#003F87",
  },
  locationOptionText: {
    fontSize: 14,
    color: "#666",
  },
  locationOptionTextSelected: {
    color: "#fff",
  },
  proofButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  proofButtonComplete: {
    borderColor: "#4CAF50",
    backgroundColor: "#F1F8F4",
  },
  proofButtonText: {
    fontSize: 16,
    color: "#333",
  },
  proofButtonTextComplete: {
    color: "#4CAF50",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#333",
  },
  notesInput: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: "#333",
    borderWidth: 1,
    borderColor: "#ddd",
    minHeight: 80,
    textAlignVertical: "top",
  },
  warning: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFF3E0",
    padding: 12,
    borderRadius: 8,
    marginBottom: 24,
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    color: "#E65100",
  },
  actionButtons: {
    flexDirection: "row",
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 16,
    color: "#666",
  },
  confirmButton: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#003F87",
    paddingVertical: 16,
    borderRadius: 12,
  },
  confirmButtonDisabled: {
    backgroundColor: "#ccc",
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
});
