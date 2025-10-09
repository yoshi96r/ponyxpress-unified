import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
} from "react-native";
import { router } from "expo-router";
import {
  CheckCircle,
  Clock,
  Package,
  MapPin,
  TrendingUp,
  AlertTriangle,
  FileText,
  Send,
  Star,
  X,
} from "lucide-react-native";
import { useAuth } from "@/providers/AuthProvider";
import { useRoute } from "@/providers/RouteProvider";
import { SafeAreaView } from "react-native-safe-area-context";

interface EndOfDayReport {
  vehicleIssues: string;
  routeNotes: string;
  customerFeedback: string;
  rating: number;
  fuelLevel: string;
  mileage: string;
}

export default function EndOfDayScreen() {
  const { user } = useAuth();
  const { currentRoute, stats, endDay } = useRoute();
  const [showReportModal, setShowReportModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [report, setReport] = useState<EndOfDayReport>({
    vehicleIssues: "",
    routeNotes: "",
    customerFeedback: "",
    rating: 5,
    fuelLevel: "",
    mileage: "",
  });

  const [dayStats, setDayStats] = useState({
    startTime: "08:00 AM",
    endTime: new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }),
    totalHours: "8.5",
    totalMiles: "127",
    avgDeliveryTime: "3.2 min",
    customerRating: 4.8,
  });

  const handleEndDay = () => {
    if (stats.remaining > 0) {
      Alert.alert(
        "Incomplete Route",
        `You still have ${stats.remaining} packages remaining. Are you sure you want to end your day?`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "End Day Anyway", onPress: () => setShowReportModal(true) },
        ],
      );
    } else {
      setShowReportModal(true);
    }
  };

  const submitEndOfDayReport = async () => {
    setIsSubmitting(true);

    try {
      // Simulate API call to submit report
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Call endDay from RouteProvider to clear route data
      await endDay();

      Alert.alert(
        "Day Completed",
        "Your end-of-day report has been submitted successfully. Have a great evening!",
        [
          {
            text: "OK",
            onPress: () => {
              setShowReportModal(false);
              router.replace("/login");
            },
          },
        ],
      );
    } catch (error) {
      Alert.alert("Error", "Failed to submit report. Please try again.");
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
            onPress={() => setReport({ ...report, rating: star })}
          >
            <Star
              size={32}
              color={star <= report.rating ? "#FFD700" : "#E0E0E0"}
              fill={star <= report.rating ? "#FFD700" : "transparent"}
            />
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>End of Day Summary</Text>
          <Text style={styles.subtitle}>
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </Text>
        </View>

        {/* Performance Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.cardTitle}>Today's Performance</Text>

          <View style={styles.performanceGrid}>
            <View style={styles.performanceItem}>
              <CheckCircle size={24} color="#4CAF50" />
              <Text style={styles.performanceValue}>{stats.delivered}</Text>
              <Text style={styles.performanceLabel}>Delivered</Text>
            </View>

            <View style={styles.performanceItem}>
              <Package
                size={24}
                color={stats.remaining > 0 ? "#FF9800" : "#4CAF50"}
              />
              <Text style={styles.performanceValue}>{stats.remaining}</Text>
              <Text style={styles.performanceLabel}>Remaining</Text>
            </View>

            <View style={styles.performanceItem}>
              <MapPin size={24} color="#003F87" />
              <Text style={styles.performanceValue}>{stats.totalStops}</Text>
              <Text style={styles.performanceLabel}>Total Stops</Text>
            </View>

            <View style={styles.performanceItem}>
              <TrendingUp size={24} color="#4CAF50" />
              <Text style={styles.performanceValue}>
                {stats.completionRate}%
              </Text>
              <Text style={styles.performanceLabel}>Complete</Text>
            </View>
          </View>
        </View>

        {/* Time & Distance Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.cardTitle}>Time & Distance</Text>

          <View style={styles.timeDistanceGrid}>
            <View style={styles.timeDistanceItem}>
              <Clock size={20} color="#003F87" />
              <View style={styles.timeDistanceText}>
                <Text style={styles.timeDistanceValue}>
                  {dayStats.totalHours} hours
                </Text>
                <Text style={styles.timeDistanceLabel}>Total Time</Text>
              </View>
            </View>

            <View style={styles.timeDistanceItem}>
              <MapPin size={20} color="#003F87" />
              <View style={styles.timeDistanceText}>
                <Text style={styles.timeDistanceValue}>
                  {dayStats.totalMiles} miles
                </Text>
                <Text style={styles.timeDistanceLabel}>Distance Driven</Text>
              </View>
            </View>

            <View style={styles.timeDistanceItem}>
              <TrendingUp size={20} color="#003F87" />
              <View style={styles.timeDistanceText}>
                <Text style={styles.timeDistanceValue}>
                  {dayStats.avgDeliveryTime}
                </Text>
                <Text style={styles.timeDistanceLabel}>Avg Delivery Time</Text>
              </View>
            </View>

            <View style={styles.timeDistanceItem}>
              <Star size={20} color="#FFD700" />
              <View style={styles.timeDistanceText}>
                <Text style={styles.timeDistanceValue}>
                  {dayStats.customerRating}/5.0
                </Text>
                <Text style={styles.timeDistanceLabel}>Customer Rating</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Issues & Alerts */}
        {stats.remaining > 0 && (
          <View style={[styles.summaryCard, styles.warningCard]}>
            <View style={styles.warningHeader}>
              <AlertTriangle size={24} color="#FF9800" />
              <Text style={styles.warningTitle}>Incomplete Deliveries</Text>
            </View>
            <Text style={styles.warningText}>
              You have {stats.remaining} packages that were not delivered today.
              These will be rescheduled for tomorrow's route.
            </Text>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <TouchableOpacity
            style={styles.reportButton}
            onPress={() => setShowReportModal(true)}
          >
            <FileText size={20} color="#003F87" />
            <Text style={styles.reportButtonText}>Submit Report</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.endDayButton}
            onPress={handleEndDay}
            testID="end-day-button"
          >
            <CheckCircle size={20} color="#fff" />
            <Text style={styles.endDayButtonText}>End Day</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* End of Day Report Modal */}
      <Modal
        visible={showReportModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>End of Day Report</Text>
            <TouchableOpacity
              onPress={() => setShowReportModal(false)}
              style={styles.closeButton}
            >
              <X size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Rate Your Day</Text>
              {renderStarRating()}
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Vehicle Issues (if any)</Text>
              <TextInput
                style={styles.textInput}
                multiline
                numberOfLines={3}
                placeholder="Report any vehicle problems, maintenance needs, or damage..."
                value={report.vehicleIssues}
                onChangeText={(text) =>
                  setReport({ ...report, vehicleIssues: text })
                }
              />
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Route Notes</Text>
              <TextInput
                style={styles.textInput}
                multiline
                numberOfLines={3}
                placeholder="Any issues with addresses, access problems, or route suggestions..."
                value={report.routeNotes}
                onChangeText={(text) =>
                  setReport({ ...report, routeNotes: text })
                }
              />
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Customer Feedback</Text>
              <TextInput
                style={styles.textInput}
                multiline
                numberOfLines={3}
                placeholder="Any notable customer interactions or feedback..."
                value={report.customerFeedback}
                onChangeText={(text) =>
                  setReport({ ...report, customerFeedback: text })
                }
              />
            </View>

            <View style={styles.formRow}>
              <View style={styles.formHalf}>
                <Text style={styles.formLabel}>Fuel Level</Text>
                <TextInput
                  style={styles.smallInput}
                  placeholder="e.g., 3/4 tank"
                  value={report.fuelLevel}
                  onChangeText={(text) =>
                    setReport({ ...report, fuelLevel: text })
                  }
                />
              </View>

              <View style={styles.formHalf}>
                <Text style={styles.formLabel}>End Mileage</Text>
                <TextInput
                  style={styles.smallInput}
                  placeholder="e.g., 45,678"
                  keyboardType="numeric"
                  value={report.mileage}
                  onChangeText={(text) =>
                    setReport({ ...report, mileage: text })
                  }
                />
              </View>
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.submitButton}
              onPress={submitEndOfDayReport}
              disabled={isSubmitting}
            >
              <Send size={20} color="#fff" />
              <Text style={styles.submitButtonText}>
                {isSubmitting ? "Submitting..." : "Submit & End Day"}
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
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
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
  },
  summaryCard: {
    backgroundColor: "#fff",
    margin: 20,
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  performanceGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  performanceItem: {
    alignItems: "center",
  },
  performanceValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginTop: 8,
  },
  performanceLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  timeDistanceGrid: {
    gap: 16,
  },
  timeDistanceItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  timeDistanceText: {
    flex: 1,
  },
  timeDistanceValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  timeDistanceLabel: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  warningCard: {
    borderLeftWidth: 4,
    borderLeftColor: "#FF9800",
  },
  warningHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FF9800",
  },
  warningText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  actionContainer: {
    paddingHorizontal: 20,
    gap: 12,
  },
  reportButton: {
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    borderWidth: 2,
    borderColor: "#003F87",
  },
  reportButtonText: {
    color: "#003F87",
    fontSize: 16,
    fontWeight: "bold",
  },
  endDayButton: {
    backgroundColor: "#4CAF50",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  endDayButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  closeButton: {
    padding: 4,
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  formSection: {
    marginVertical: 16,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    textAlignVertical: "top",
    backgroundColor: "#f9f9f9",
  },
  formRow: {
    flexDirection: "row",
    gap: 16,
    marginVertical: 16,
  },
  formHalf: {
    flex: 1,
  },
  smallInput: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
  starContainer: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    marginVertical: 8,
  },
  modalFooter: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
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
  submitButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
