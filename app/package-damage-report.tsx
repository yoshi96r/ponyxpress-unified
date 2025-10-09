import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Camera,
  AlertTriangle,
  Package,
  FileText,
  Send,
  Star,
} from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import { useStorage } from "@/providers/StorageProvider";

interface DamageReport {
  id: string;
  packageId: string;
  timestamp: string;
  damageType: "crushed" | "torn" | "wet" | "missing_contents" | "other";
  severity: "minor" | "moderate" | "severe";
  description: string;
  photos: string[];
  location: string;
  reportedBy: string;
  status: "pending" | "reviewed" | "resolved";
}

const damageTypes = [
  { id: "crushed", label: "Crushed/Dented", icon: "📦" },
  { id: "torn", label: "Torn/Ripped", icon: "📄" },
  { id: "wet", label: "Water Damage", icon: "💧" },
  { id: "missing_contents", label: "Missing Contents", icon: "📭" },
  { id: "other", label: "Other", icon: "❓" },
];

const severityLevels = [
  { id: "minor", label: "Minor", color: "#10B981" },
  { id: "moderate", label: "Moderate", color: "#F59E0B" },
  { id: "severe", label: "Severe", color: "#EF4444" },
];

export default function PackageDamageReportScreen() {
  const { getItem, setItem } = useStorage();
  const [packageId, setPackageId] = useState<string>("");
  const [selectedDamageType, setSelectedDamageType] = useState<string>("");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Camera roll permissions are required to attach photos.",
      );
    }
  };

  const takePhoto = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setPhotos((prev) => [...prev, result.assets[0].uri]);
      }
    } catch (error) {
      console.error("Error taking photo:", error);
      Alert.alert("Error", "Failed to take photo. Please try again.");
    }
  };

  const selectFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setPhotos((prev) => [...prev, result.assets[0].uri]);
      }
    } catch (error) {
      console.error("Error selecting photo:", error);
      Alert.alert("Error", "Failed to select photo. Please try again.");
    }
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const submitReport = async () => {
    if (!packageId.trim()) {
      Alert.alert("Missing Information", "Please enter the package ID.");
      return;
    }

    if (!selectedDamageType) {
      Alert.alert("Missing Information", "Please select the damage type.");
      return;
    }

    if (!selectedSeverity) {
      Alert.alert("Missing Information", "Please select the severity level.");
      return;
    }

    if (!description.trim()) {
      Alert.alert(
        "Missing Information",
        "Please provide a description of the damage.",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const report: DamageReport = {
        id: `DR_${Date.now()}`,
        packageId: packageId.trim(),
        timestamp: new Date().toISOString(),
        damageType: selectedDamageType as DamageReport["damageType"],
        severity: selectedSeverity as DamageReport["severity"],
        description: description.trim(),
        photos,
        location: "Current Location", // In real app, get actual location
        reportedBy: "Current Driver", // In real app, get from auth context
        status: "pending",
      };

      // Save to local storage
      const existingReports = await getItem("damage_reports");
      const reports = existingReports ? JSON.parse(existingReports) : [];
      reports.push(report);
      await setItem("damage_reports", JSON.stringify(reports));

      // Reset form
      setPackageId("");
      setSelectedDamageType("");
      setSelectedSeverity("");
      setDescription("");
      setPhotos([]);

      Alert.alert(
        "Report Submitted",
        "Damage report has been submitted successfully. The package will be flagged for review.",
        [{ text: "OK" }],
      );
    } catch (error) {
      console.error("Error submitting report:", error);
      Alert.alert(
        "Submission Failed",
        "Failed to submit damage report. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <AlertTriangle size={32} color="#EF4444" />
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Package Damage Report</Text>
            <Text style={styles.headerSubtitle}>
              Document and report package damage
            </Text>
          </View>
        </View>

        {/* Package ID Input */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Package size={24} color="#003F87" />
            <Text style={styles.cardTitle}>Package Information</Text>
          </View>
          <TextInput
            style={styles.textInput}
            placeholder="Enter Package ID or Tracking Number"
            value={packageId}
            onChangeText={setPackageId}
            autoCapitalize="characters"
          />
        </View>

        {/* Damage Type Selection */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Damage Type</Text>
          <View style={styles.optionGrid}>
            {damageTypes.map((type) => (
              <TouchableOpacity
                key={type.id}
                style={[
                  styles.optionButton,
                  selectedDamageType === type.id && styles.selectedOption,
                ]}
                onPress={() => setSelectedDamageType(type.id)}
              >
                <Text style={styles.optionEmoji}>{type.icon}</Text>
                <Text
                  style={[
                    styles.optionText,
                    selectedDamageType === type.id && styles.selectedOptionText,
                  ]}
                >
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Severity Selection */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Severity Level</Text>
          <View style={styles.severityContainer}>
            {severityLevels.map((level) => (
              <TouchableOpacity
                key={level.id}
                style={[
                  styles.severityButton,
                  { borderColor: level.color },
                  selectedSeverity === level.id && {
                    backgroundColor: level.color,
                  },
                ]}
                onPress={() => setSelectedSeverity(level.id)}
              >
                <Text
                  style={[
                    styles.severityText,
                    {
                      color:
                        selectedSeverity === level.id ? "#FFFFFF" : level.color,
                    },
                  ]}
                >
                  {level.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Description */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <FileText size={24} color="#003F87" />
            <Text style={styles.cardTitle}>Description</Text>
          </View>
          <TextInput
            style={styles.textArea}
            placeholder="Describe the damage in detail..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Photo Section */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Camera size={24} color="#003F87" />
            <Text style={styles.cardTitle}>Photos ({photos.length})</Text>
          </View>

          <View style={styles.photoActions}>
            <TouchableOpacity style={styles.photoButton} onPress={takePhoto}>
              <Camera size={20} color="#FFFFFF" />
              <Text style={styles.photoButtonText}>Take Photo</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.photoButton}
              onPress={selectFromGallery}
            >
              <Text style={styles.photoButtonText}>From Gallery</Text>
            </TouchableOpacity>
          </View>

          {photos.length > 0 && (
            <ScrollView horizontal style={styles.photoPreview}>
              {photos.map((photo, index) => (
                <View key={index} style={styles.photoContainer}>
                  <Image source={{ uri: photo }} style={styles.photo} />
                  <TouchableOpacity
                    style={styles.removePhotoButton}
                    onPress={() => removePhoto(index)}
                  >
                    <Text style={styles.removePhotoText}>×</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            isSubmitting && styles.submitButtonDisabled,
          ]}
          onPress={submitReport}
          disabled={isSubmitting}
        >
          <Send size={20} color="#FFFFFF" />
          <Text style={styles.submitButtonText}>
            {isSubmitting ? "Submitting..." : "Submit Report"}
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerText: {
    marginLeft: 16,
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 4,
  },
  headerSubtitle: {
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 12,
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: "#1F2937",
  },
  textArea: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: "#1F2937",
    minHeight: 100,
  },
  optionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  optionButton: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: "#F9FAFB",
    borderWidth: 2,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  selectedOption: {
    borderColor: "#003F87",
    backgroundColor: "#EBF4FF",
  },
  optionEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  optionText: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
  },
  selectedOptionText: {
    color: "#003F87",
    fontWeight: "bold",
  },
  severityContainer: {
    flexDirection: "row",
    gap: 12,
  },
  severityButton: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
  },
  severityText: {
    fontSize: 14,
    fontWeight: "bold",
  },
  photoActions: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  photoButton: {
    flex: 1,
    backgroundColor: "#003F87",
    borderRadius: 8,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  photoButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  photoPreview: {
    flexDirection: "row",
  },
  photoContainer: {
    position: "relative",
    marginRight: 12,
  },
  photo: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  removePhotoButton: {
    position: "absolute",
    top: -8,
    right: -8,
    backgroundColor: "#EF4444",
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  removePhotoText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  submitButton: {
    backgroundColor: "#10B981",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
    marginBottom: 32,
  },
  submitButtonDisabled: {
    backgroundColor: "#9CA3AF",
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
