import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  Camera,
  MapPin,
  User,
  Calendar,
  X,
  Plus,
} from "lucide-react-native";

interface IncidentReport {
  id: string;
  type: "accident" | "theft" | "damage" | "safety" | "other";
  severity: "low" | "medium" | "high" | "critical";
  title: string;
  description: string;
  location: string;
  timestamp: string;
  reportedBy: string;
  status: "open" | "investigating" | "resolved" | "closed";
  photos?: string[];
  witnesses?: string[];
  followUpRequired: boolean;
}

interface SafetyMetric {
  label: string;
  value: number;
  unit: string;
  trend: "up" | "down" | "stable";
  color: string;
}

export default function IncidentReportingScreen() {
  const [incidents, setIncidents] = useState<IncidentReport[]>([]);
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedIncident, setSelectedIncident] =
    useState<IncidentReport | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [safetyMetrics, setSafetyMetrics] = useState<SafetyMetric[]>([]);
  const [newReport, setNewReport] = useState({
    type: "other" as IncidentReport["type"],
    severity: "low" as IncidentReport["severity"],
    title: "",
    description: "",
    location: "",
  });

  useEffect(() => {
    loadIncidentData();
  }, []);

  const loadIncidentData = () => {
    // Mock incident data
    const mockIncidents: IncidentReport[] = [
      {
        id: "1",
        type: "accident",
        severity: "high",
        title: "Minor Vehicle Collision",
        description: "Rear-ended at traffic light. No injuries reported.",
        location: "123 Main St, Anytown, ST",
        timestamp: "2024-01-15 14:30",
        reportedBy: "John Smith",
        status: "investigating",
        followUpRequired: true,
      },
      {
        id: "2",
        type: "theft",
        severity: "medium",
        title: "Package Theft from Vehicle",
        description:
          "Two packages stolen from unlocked vehicle during delivery.",
        location: "456 Oak Ave, Anytown, ST",
        timestamp: "2024-01-14 16:45",
        reportedBy: "Sarah Johnson",
        status: "open",
        followUpRequired: true,
      },
      {
        id: "3",
        type: "safety",
        severity: "low",
        title: "Slip and Fall",
        description: "Driver slipped on icy walkway. Minor bruising.",
        location: "789 Pine Rd, Anytown, ST",
        timestamp: "2024-01-13 09:15",
        reportedBy: "Mike Davis",
        status: "resolved",
        followUpRequired: false,
      },
    ];

    const mockMetrics: SafetyMetric[] = [
      {
        label: "Days Without Incident",
        value: 12,
        unit: "days",
        trend: "up",
        color: "#4CAF50",
      },
      {
        label: "Total Incidents",
        value: 3,
        unit: "this month",
        trend: "down",
        color: "#FF9800",
      },
      {
        label: "Safety Score",
        value: 94,
        unit: "%",
        trend: "up",
        color: "#2196F3",
      },
      {
        label: "Response Time",
        value: 2.5,
        unit: "hours",
        trend: "down",
        color: "#9C27B0",
      },
    ];

    setIncidents(mockIncidents);
    setSafetyMetrics(mockMetrics);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "accident":
        return AlertTriangle;
      case "theft":
        return Shield;
      case "damage":
        return FileText;
      case "safety":
        return Shield;
      default:
        return FileText;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "#D32F2F";
      case "high":
        return "#F44336";
      case "medium":
        return "#FF9800";
      case "low":
        return "#4CAF50";
      default:
        return "#666";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "#F44336";
      case "investigating":
        return "#FF9800";
      case "resolved":
        return "#4CAF50";
      case "closed":
        return "#666";
      default:
        return "#666";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "open":
        return AlertTriangle;
      case "investigating":
        return Clock;
      case "resolved":
        return CheckCircle;
      case "closed":
        return CheckCircle;
      default:
        return Clock;
    }
  };

  const submitReport = () => {
    if (!newReport.title.trim() || !newReport.description.trim()) {
      Alert.alert("Error", "Please fill in all required fields.");
      return;
    }

    const report: IncidentReport = {
      id: Date.now().toString(),
      ...newReport,
      timestamp: new Date().toLocaleString(),
      reportedBy: "Current User",
      status: "open",
      followUpRequired:
        newReport.severity === "high" || newReport.severity === "critical",
    };

    setIncidents((prev) => [report, ...prev]);
    setNewReport({
      type: "other",
      severity: "low",
      title: "",
      description: "",
      location: "",
    });
    setShowReportModal(false);

    Alert.alert("Success", "Incident report submitted successfully.");
  };

  const viewIncidentDetails = (incident: IncidentReport) => {
    setSelectedIncident(incident);
    setShowDetailModal(true);
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return "📈";
      case "down":
        return "📉";
      default:
        return "➡️";
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Incident Reporting</Text>
        <TouchableOpacity
          style={styles.reportButton}
          onPress={() => setShowReportModal(true)}
        >
          <Plus size={20} color="#fff" />
          <Text style={styles.reportButtonText}>Report</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Safety Metrics */}
        <View style={styles.metricsContainer}>
          <Text style={styles.sectionTitle}>Safety Overview</Text>
          <View style={styles.metricsGrid}>
            {safetyMetrics.map((metric, index) => (
              <View key={index} style={styles.metricCard}>
                <View style={styles.metricHeader}>
                  <Text style={styles.metricLabel}>{metric.label}</Text>
                  <Text style={styles.trendIcon}>
                    {getTrendIcon(metric.trend)}
                  </Text>
                </View>
                <Text style={[styles.metricValue, { color: metric.color }]}>
                  {metric.value} {metric.unit}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Recent Incidents */}
        <View style={styles.incidentsContainer}>
          <Text style={styles.sectionTitle}>Recent Incidents</Text>

          {incidents.map((incident) => {
            const TypeIcon = getTypeIcon(incident.type);
            const StatusIcon = getStatusIcon(incident.status);

            return (
              <TouchableOpacity
                key={incident.id}
                style={styles.incidentItem}
                onPress={() => viewIncidentDetails(incident)}
              >
                <View style={styles.incidentHeader}>
                  <View style={styles.incidentInfo}>
                    <TypeIcon
                      size={20}
                      color={getSeverityColor(incident.severity)}
                    />
                    <View style={styles.incidentDetails}>
                      <Text style={styles.incidentTitle}>{incident.title}</Text>
                      <Text style={styles.incidentType}>
                        {incident.type.toUpperCase()} •{" "}
                        {incident.severity.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.incidentStatus}>
                    <StatusIcon
                      size={16}
                      color={getStatusColor(incident.status)}
                    />
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusColor(incident.status) },
                      ]}
                    >
                      {incident.status.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <Text style={styles.incidentDescription} numberOfLines={2}>
                  {incident.description}
                </Text>

                <View style={styles.incidentFooter}>
                  <View style={styles.locationInfo}>
                    <MapPin size={12} color="#666" />
                    <Text style={styles.locationText}>{incident.location}</Text>
                  </View>
                  <Text style={styles.timestamp}>{incident.timestamp}</Text>
                </View>

                {incident.followUpRequired && (
                  <View style={styles.followUpBadge}>
                    <Text style={styles.followUpText}>Follow-up Required</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Report Modal */}
      <Modal
        visible={showReportModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Report Incident</Text>
            <TouchableOpacity onPress={() => setShowReportModal(false)}>
              <X size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {/* Incident Type */}
            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Incident Type</Text>
              <View style={styles.typeSelector}>
                {(
                  ["accident", "theft", "damage", "safety", "other"] as const
                ).map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeButton,
                      newReport.type === type && styles.typeButtonActive,
                    ]}
                    onPress={() => setNewReport({ ...newReport, type })}
                  >
                    <Text
                      style={[
                        styles.typeButtonText,
                        newReport.type === type && styles.typeButtonTextActive,
                      ]}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Severity */}
            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Severity</Text>
              <View style={styles.severitySelector}>
                {(["low", "medium", "high", "critical"] as const).map(
                  (severity) => (
                    <TouchableOpacity
                      key={severity}
                      style={[
                        styles.severityButton,
                        { borderColor: getSeverityColor(severity) },
                        newReport.severity === severity && {
                          backgroundColor: getSeverityColor(severity),
                        },
                      ]}
                      onPress={() => setNewReport({ ...newReport, severity })}
                    >
                      <Text
                        style={[
                          styles.severityButtonText,
                          {
                            color:
                              newReport.severity === severity
                                ? "#fff"
                                : getSeverityColor(severity),
                          },
                        ]}
                      >
                        {severity.toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  ),
                )}
              </View>
            </View>

            {/* Title */}
            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Title *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Brief description of the incident"
                value={newReport.title}
                onChangeText={(text) =>
                  setNewReport({ ...newReport, title: text })
                }
              />
            </View>

            {/* Description */}
            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Description *</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                placeholder="Detailed description of what happened"
                value={newReport.description}
                onChangeText={(text) =>
                  setNewReport({ ...newReport, description: text })
                }
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            {/* Location */}
            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Location</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Where did this incident occur?"
                value={newReport.location}
                onChangeText={(text) =>
                  setNewReport({ ...newReport, location: text })
                }
              />
            </View>

            {/* Additional Options */}
            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Additional Information</Text>
              <TouchableOpacity style={styles.optionButton}>
                <Camera size={20} color="#666" />
                <Text style={styles.optionText}>Add Photos</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.optionButton}>
                <User size={20} color="#666" />
                <Text style={styles.optionText}>Add Witnesses</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={[
                styles.submitButton,
                (!newReport.title.trim() || !newReport.description.trim()) &&
                  styles.submitButtonDisabled,
              ]}
              onPress={submitReport}
              disabled={
                !newReport.title.trim() || !newReport.description.trim()
              }
            >
              <Text style={styles.submitButtonText}>Submit Report</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>

      {/* Detail Modal */}
      <Modal
        visible={showDetailModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Incident Details</Text>
            <TouchableOpacity onPress={() => setShowDetailModal(false)}>
              <X size={24} color="#666" />
            </TouchableOpacity>
          </View>

          {selectedIncident && (
            <ScrollView style={styles.modalContent}>
              <View style={styles.detailSection}>
                <Text style={styles.detailTitle}>{selectedIncident.title}</Text>
                <View style={styles.detailTags}>
                  <View
                    style={[
                      styles.tag,
                      {
                        backgroundColor: getSeverityColor(
                          selectedIncident.severity,
                        ),
                      },
                    ]}
                  >
                    <Text style={styles.tagText}>
                      {selectedIncident.severity.toUpperCase()}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.tag,
                      {
                        backgroundColor: getStatusColor(
                          selectedIncident.status,
                        ),
                      },
                    ]}
                  >
                    <Text style={styles.tagText}>
                      {selectedIncident.status.toUpperCase()}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Description</Text>
                <Text style={styles.detailText}>
                  {selectedIncident.description}
                </Text>
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Details</Text>
                <View style={styles.detailItem}>
                  <MapPin size={16} color="#666" />
                  <Text style={styles.detailItemText}>
                    {selectedIncident.location}
                  </Text>
                </View>
                <View style={styles.detailItem}>
                  <Calendar size={16} color="#666" />
                  <Text style={styles.detailItemText}>
                    {selectedIncident.timestamp}
                  </Text>
                </View>
                <View style={styles.detailItem}>
                  <User size={16} color="#666" />
                  <Text style={styles.detailItemText}>
                    Reported by {selectedIncident.reportedBy}
                  </Text>
                </View>
              </View>

              {selectedIncident.followUpRequired && (
                <View style={styles.followUpSection}>
                  <AlertTriangle size={20} color="#FF9800" />
                  <Text style={styles.followUpTitle}>Follow-up Required</Text>
                  <Text style={styles.followUpDescription}>
                    This incident requires additional investigation or action.
                  </Text>
                </View>
              )}
            </ScrollView>
          )}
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#003F87",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  reportButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F44336",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  reportButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  metricsContainer: {
    backgroundColor: "#fff",
    margin: 20,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  metricCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    padding: 16,
  },
  metricHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  metricLabel: {
    fontSize: 12,
    color: "#666",
    flex: 1,
  },
  trendIcon: {
    fontSize: 16,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: "bold",
  },
  incidentsContainer: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  incidentItem: {
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  incidentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  incidentInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  incidentDetails: {
    flex: 1,
  },
  incidentTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 2,
  },
  incidentType: {
    fontSize: 12,
    color: "#666",
  },
  incidentStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "bold",
  },
  incidentDescription: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    marginBottom: 12,
  },
  incidentFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  locationInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flex: 1,
  },
  locationText: {
    fontSize: 12,
    color: "#666",
  },
  timestamp: {
    fontSize: 12,
    color: "#999",
  },
  followUpBadge: {
    backgroundColor: "#FFF3E0",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginTop: 8,
    alignSelf: "flex-start",
  },
  followUpText: {
    fontSize: 10,
    color: "#FF9800",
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
    borderBottomColor: "#E0E0E0",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  formSection: {
    marginBottom: 24,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  typeSelector: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  typeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  typeButtonActive: {
    backgroundColor: "#003F87",
    borderColor: "#003F87",
  },
  typeButtonText: {
    fontSize: 14,
    color: "#666",
  },
  typeButtonTextActive: {
    color: "#fff",
  },
  severitySelector: {
    flexDirection: "row",
    gap: 8,
  },
  severityButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: "center",
  },
  severityButtonText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  optionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 8,
    gap: 12,
  },
  optionText: {
    fontSize: 14,
    color: "#666",
  },
  modalActions: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
  },
  submitButton: {
    backgroundColor: "#F44336",
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  submitButtonDisabled: {
    backgroundColor: "#ccc",
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  detailSection: {
    marginBottom: 24,
  },
  detailTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  detailTags: {
    flexDirection: "row",
    gap: 8,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  tagText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  detailItemText: {
    fontSize: 14,
    color: "#666",
  },
  followUpSection: {
    backgroundColor: "#FFF3E0",
    borderRadius: 8,
    padding: 16,
    flexDirection: "column",
    gap: 8,
  },
  followUpTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FF9800",
  },
  followUpDescription: {
    fontSize: 14,
    color: "#666",
  },
});
