import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  MessageCircle,
  Star,
  Send,
  ThumbsUp,
  ThumbsDown,
  Clock,
  CheckCircle,
} from "lucide-react-native";
import { useStorage } from "@/providers/StorageProvider";

interface CustomerFeedback {
  id: string;
  packageId: string;
  customerName: string;
  customerAddress: string;
  rating: number;
  feedbackType:
    | "delivery_experience"
    | "package_condition"
    | "driver_service"
    | "general";
  comments: string;
  timestamp: string;
  driverId: string;
  status: "pending" | "submitted";
}

const feedbackTypes = [
  { id: "delivery_experience", label: "Delivery Experience", icon: "📦" },
  { id: "package_condition", label: "Package Condition", icon: "📋" },
  { id: "driver_service", label: "Driver Service", icon: "👤" },
  { id: "general", label: "General Feedback", icon: "💬" },
];

export default function CustomerFeedbackScreen() {
  const { getItem, setItem } = useStorage();
  const [packageId, setPackageId] = useState<string>("");
  const [customerName, setCustomerName] = useState<string>("");
  const [customerAddress, setCustomerAddress] = useState<string>("");
  const [selectedType, setSelectedType] = useState<string>("");
  const [rating, setRating] = useState<number>(0);
  const [comments, setComments] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showSuccessModal, setShowSuccessModal] = useState<boolean>(false);
  const [recentFeedback, setRecentFeedback] = useState<CustomerFeedback[]>([]);

  useEffect(() => {
    loadRecentFeedback();
  }, []);

  const loadRecentFeedback = async () => {
    try {
      const stored = await getItem("customer_feedback");
      if (stored) {
        const feedback = JSON.parse(stored);
        setRecentFeedback(feedback.slice(-5)); // Show last 5 feedback entries
      }
    } catch (error) {
      console.error("Error loading feedback:", error);
    }
  };

  const handleSubmit = async () => {
    if (!packageId.trim()) {
      return;
    }

    if (!selectedType) {
      return;
    }

    if (rating === 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      const feedback: CustomerFeedback = {
        id: `FB_${Date.now()}`,
        packageId: packageId.trim(),
        customerName: customerName.trim() || "Anonymous",
        customerAddress: customerAddress.trim(),
        rating,
        feedbackType: selectedType as CustomerFeedback["feedbackType"],
        comments: comments.trim(),
        timestamp: new Date().toISOString(),
        driverId: "DRIVER_001", // In real app, get from auth context
        status: "submitted",
      };

      // Save to local storage
      const existingFeedback = await getItem("customer_feedback");
      const feedbackList = existingFeedback ? JSON.parse(existingFeedback) : [];
      feedbackList.push(feedback);
      await setItem("customer_feedback", JSON.stringify(feedbackList));

      // Reset form
      setPackageId("");
      setCustomerName("");
      setCustomerAddress("");
      setSelectedType("");
      setRating(0);
      setComments("");

      // Show success modal
      setShowSuccessModal(true);

      // Reload recent feedback
      await loadRecentFeedback();
    } catch (error) {
      console.error("Error submitting feedback:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStarRating = () => {
    return (
      <View style={styles.starContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => setRating(star)}
            style={styles.starButton}
          >
            <Star
              size={32}
              color={star <= rating ? "#F59E0B" : "#D1D5DB"}
              fill={star <= rating ? "#F59E0B" : "transparent"}
            />
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const getRatingText = (rating: number) => {
    switch (rating) {
      case 1:
        return "Poor";
      case 2:
        return "Fair";
      case 3:
        return "Good";
      case 4:
        return "Very Good";
      case 5:
        return "Excellent";
      default:
        return "Rate your experience";
    }
  };

  const getRatingColor = (rating: number) => {
    if (rating <= 2) return "#EF4444";
    if (rating === 3) return "#F59E0B";
    return "#10B981";
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <MessageCircle size={32} color="#003F87" />
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Customer Feedback</Text>
            <Text style={styles.headerSubtitle}>
              Collect customer satisfaction feedback
            </Text>
          </View>
        </View>

        {/* Package Information */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Package Information</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Package ID or Tracking Number"
            value={packageId}
            onChangeText={setPackageId}
            autoCapitalize="characters"
          />
          <TextInput
            style={styles.textInput}
            placeholder="Customer Name (Optional)"
            value={customerName}
            onChangeText={setCustomerName}
          />
          <TextInput
            style={styles.textInput}
            placeholder="Delivery Address"
            value={customerAddress}
            onChangeText={setCustomerAddress}
            multiline
          />
        </View>

        {/* Feedback Type */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Feedback Category</Text>
          <View style={styles.typeGrid}>
            {feedbackTypes.map((type) => (
              <TouchableOpacity
                key={type.id}
                style={[
                  styles.typeButton,
                  selectedType === type.id && styles.selectedType,
                ]}
                onPress={() => setSelectedType(type.id)}
              >
                <Text style={styles.typeEmoji}>{type.icon}</Text>
                <Text
                  style={[
                    styles.typeText,
                    selectedType === type.id && styles.selectedTypeText,
                  ]}
                >
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Rating */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Overall Rating</Text>
          {renderStarRating()}
          <Text style={[styles.ratingText, { color: getRatingColor(rating) }]}>
            {getRatingText(rating)}
          </Text>
        </View>

        {/* Comments */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Additional Comments</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Share any additional feedback or suggestions..."
            value={comments}
            onChangeText={setComments}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            isSubmitting && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          <Send size={20} color="#FFFFFF" />
          <Text style={styles.submitButtonText}>
            {isSubmitting ? "Submitting..." : "Submit Feedback"}
          </Text>
        </TouchableOpacity>

        {/* Recent Feedback */}
        {recentFeedback.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Recent Feedback</Text>
            {recentFeedback.map((feedback) => (
              <View key={feedback.id} style={styles.feedbackItem}>
                <View style={styles.feedbackHeader}>
                  <Text style={styles.feedbackPackage}>
                    {feedback.packageId}
                  </Text>
                  <View style={styles.feedbackRating}>
                    {[...Array(feedback.rating)].map((_, i) => (
                      <Star key={i} size={16} color="#F59E0B" fill="#F59E0B" />
                    ))}
                  </View>
                </View>
                <Text style={styles.feedbackCustomer}>
                  {feedback.customerName}
                </Text>
                {feedback.comments && (
                  <Text style={styles.feedbackComments}>
                    {feedback.comments}
                  </Text>
                )}
                <Text style={styles.feedbackTime}>
                  {new Date(feedback.timestamp).toLocaleDateString()}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Success Modal */}
      <Modal
        visible={showSuccessModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <CheckCircle size={48} color="#10B981" />
            <Text style={styles.modalTitle}>Feedback Submitted!</Text>
            <Text style={styles.modalText}>
              Thank you for collecting customer feedback. This helps us improve
              our service quality.
            </Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setShowSuccessModal(false)}
            >
              <Text style={styles.modalButtonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    marginBottom: 12,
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
  typeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  typeButton: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: "#F9FAFB",
    borderWidth: 2,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  selectedType: {
    borderColor: "#003F87",
    backgroundColor: "#EBF4FF",
  },
  typeEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  typeText: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
  },
  selectedTypeText: {
    color: "#003F87",
    fontWeight: "bold",
  },
  starContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 12,
  },
  starButton: {
    padding: 4,
  },
  ratingText: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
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
  feedbackItem: {
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  feedbackHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  feedbackPackage: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1F2937",
  },
  feedbackRating: {
    flexDirection: "row",
    gap: 2,
  },
  feedbackCustomer: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 4,
  },
  feedbackComments: {
    fontSize: 14,
    color: "#1F2937",
    marginBottom: 4,
  },
  feedbackTime: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    margin: 20,
    maxWidth: 300,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1F2937",
    marginTop: 16,
    marginBottom: 8,
  },
  modalText: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 24,
  },
  modalButton: {
    backgroundColor: "#003F87",
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  modalButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
