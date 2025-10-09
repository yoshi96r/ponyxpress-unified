import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  TextInput,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
// Camera functionality temporarily disabled for build compatibility

import { Camera, Upload, RotateCcw, Check, X } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";

interface DeliveryPhoto {
  id: string;
  uri: string;
  timestamp: Date;
  location?: string;
  notes?: string;
}

export default function PhotoDeliveryProofScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>("back");
  const [showCamera, setShowCamera] = useState(false);
  const [photos, setPhotos] = useState<DeliveryPhoto[]>([]);
  const [notes, setNotes] = useState("");
  const cameraRef = useRef<CameraView>(null);

  const handleTakePhoto = async () => {
    if (!cameraRef.current) return;

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: false,
      });

      if (photo) {
        const newPhoto: DeliveryPhoto = {
          id: Date.now().toString(),
          uri: photo.uri,
          timestamp: new Date(),
          notes: notes,
        };

        setPhotos((prev) => [...prev, newPhoto]);
        setShowCamera(false);
        setNotes("");
        Alert.alert("Success", "Photo captured successfully!");
      }
    } catch (error) {
      console.error("Error taking photo:", error);
      Alert.alert("Error", "Failed to capture photo");
    }
  };

  const handlePickFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const newPhoto: DeliveryPhoto = {
        id: Date.now().toString(),
        uri: result.assets[0].uri,
        timestamp: new Date(),
        notes: notes,
      };

      setPhotos((prev) => [...prev, newPhoto]);
      setNotes("");
      Alert.alert("Success", "Photo added successfully!");
    }
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((photo) => photo.id !== id));
  };

  const submitProof = () => {
    if (photos.length === 0) {
      Alert.alert("Error", "Please capture at least one photo");
      return;
    }

    Alert.alert(
      "Submit Delivery Proof",
      `Submit ${photos.length} photo(s) as delivery proof?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Submit",
          onPress: () => {
            console.log("Submitting delivery proof:", photos);
            Alert.alert("Success", "Delivery proof submitted successfully!");
            setPhotos([]);
          },
        },
      ],
    );
  };

  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <View style={styles.permissionContainer}>
          <Camera size={64} color="#003F87" />
          <Text style={styles.permissionText}>
            Camera permission is required to capture delivery photos
          </Text>
          <TouchableOpacity style={styles.button} onPress={requestPermission}>
            <Text style={styles.buttonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (showCamera) {
    return (
      <View style={styles.container}>
        <CameraView style={styles.camera} facing={facing} ref={cameraRef}>
          <View style={styles.cameraOverlay}>
            <View style={styles.cameraHeader}>
              <TouchableOpacity
                style={styles.cameraButton}
                onPress={() => setShowCamera(false)}
              >
                <X size={24} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cameraButton}
                onPress={() =>
                  setFacing((current: CameraType) =>
                    current === "back" ? "front" : "back",
                  )
                }
              >
                <RotateCcw size={24} color="#fff" />
              </TouchableOpacity>
            </View>
            <View style={styles.cameraFooter}>
              <TouchableOpacity
                style={styles.captureButton}
                onPress={handleTakePhoto}
              >
                <View style={styles.captureButtonInner} />
              </TouchableOpacity>
            </View>
          </View>
        </CameraView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Delivery Photo Proof</Text>
          <Text style={styles.subtitle}>
            Capture photos as proof of delivery
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Add Notes (Optional)</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Add delivery notes..."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
          />
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setShowCamera(true)}
          >
            <Camera size={20} color="#fff" />
            <Text style={styles.actionButtonText}>Take Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.secondaryButton]}
            onPress={handlePickFromGallery}
          >
            <Upload size={20} color="#003F87" />
            <Text style={[styles.actionButtonText, styles.secondaryButtonText]}>
              From Gallery
            </Text>
          </TouchableOpacity>
        </View>

        {photos.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Captured Photos ({photos.length})
            </Text>
            {photos.map((photo) => (
              <View key={photo.id} style={styles.photoItem}>
                <View style={styles.photoInfo}>
                  <Text style={styles.photoTime}>
                    {photo.timestamp.toLocaleTimeString()}
                  </Text>
                  {photo.notes && (
                    <Text style={styles.photoNotes}>{photo.notes}</Text>
                  )}
                </View>
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removePhoto(photo.id)}
                >
                  <X size={16} color="#ff4444" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {photos.length > 0 && (
          <TouchableOpacity style={styles.submitButton} onPress={submitProof}>
            <Check size={20} color="#fff" />
            <Text style={styles.submitButtonText}>Submit Proof</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#003F87",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
  },
  section: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#003F87",
    marginBottom: 12,
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    textAlignVertical: "top",
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    backgroundColor: "#003F87",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  actionButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  secondaryButton: {
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#003F87",
  },
  secondaryButtonText: {
    color: "#003F87",
  },
  photoItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    marginBottom: 8,
  },
  photoInfo: {
    flex: 1,
  },
  photoTime: {
    fontSize: 14,
    fontWeight: "600",
    color: "#003F87",
  },
  photoNotes: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  removeButton: {
    padding: 8,
  },
  submitButton: {
    backgroundColor: "#28a745",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    gap: 8,
    marginTop: 16,
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  permissionText: {
    fontSize: 16,
    textAlign: "center",
    color: "#666",
    marginVertical: 24,
  },
  button: {
    backgroundColor: "#003F87",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    backgroundColor: "transparent",
    justifyContent: "space-between",
  },
  cameraHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
    paddingTop: 60,
  },
  cameraButton: {
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    padding: 12,
    borderRadius: 25,
  },
  cameraFooter: {
    alignItems: "center",
    paddingBottom: 40,
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#fff",
  },
});
