import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Shield,
  Clock,
  CheckCircle,
  AlertTriangle,
  FileText,
  Calendar,
  TrendingUp,
  Award,
  Eye,
  Download,
} from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface ComplianceItem {
  id: string;
  title: string;
  description: string;
  category: "safety" | "training" | "vehicle" | "documentation" | "medical";
  status: "compliant" | "warning" | "violation" | "pending";
  dueDate: string;
  completedDate?: string;
  priority: "low" | "medium" | "high" | "critical";
  requirements: string[];
  documents: string[];
  notes?: string;
}

interface ComplianceStats {
  totalItems: number;
  compliant: number;
  warnings: number;
  violations: number;
  pending: number;
  overallScore: number;
}

export default function ComplianceTrackingScreen() {
  const [complianceItems, setComplianceItems] = useState<ComplianceItem[]>([]);
  const [stats, setStats] = useState<ComplianceStats>({
    totalItems: 0,
    compliant: 0,
    warnings: 0,
    violations: 0,
    pending: 0,
    overallScore: 0,
  });
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ComplianceItem | null>(null);

  useEffect(() => {
    loadComplianceData();
  }, []);

  useEffect(() => {
    calculateStats();
  }, [complianceItems]);

  const loadComplianceData = async () => {
    try {
      const stored = await AsyncStorage.getItem("compliance-items");
      if (stored) {
        setComplianceItems(JSON.parse(stored));
      } else {
        const sampleData: ComplianceItem[] = [
          {
            id: "1",
            title: "DOT Physical Examination",
            description: "Annual medical examination required by DOT",
            category: "medical",
            status: "compliant",
            dueDate: "2024-12-15",
            completedDate: "2024-01-15",
            priority: "high",
            requirements: [
              "Medical examination",
              "Vision test",
              "Hearing test",
            ],
            documents: ["DOT Medical Certificate", "Vision Test Results"],
            notes: "Completed at certified medical examiner facility",
          },
          {
            id: "2",
            title: "Vehicle Inspection",
            description: "Monthly comprehensive vehicle safety inspection",
            category: "vehicle",
            status: "warning",
            dueDate: "2024-02-01",
            priority: "medium",
            requirements: [
              "Brake inspection",
              "Tire condition",
              "Lights check",
              "Fluid levels",
            ],
            documents: ["Inspection Checklist"],
            notes: "Due for inspection this week",
          },
          {
            id: "3",
            title: "Defensive Driving Course",
            description: "Annual defensive driving training certification",
            category: "training",
            status: "pending",
            dueDate: "2024-03-01",
            priority: "medium",
            requirements: [
              "8-hour course completion",
              "Final exam (80% minimum)",
              "Certificate submission",
            ],
            documents: ["Course Certificate"],
          },
          {
            id: "4",
            title: "Hours of Service Compliance",
            description: "Daily driving hours and rest period compliance",
            category: "safety",
            status: "compliant",
            dueDate: "2024-01-31",
            completedDate: "2024-01-25",
            priority: "critical",
            requirements: [
              "Max 11 hours driving",
              "10 hours off duty",
              "Electronic logging",
            ],
            documents: ["ELD Records", "Duty Status Reports"],
          },
          {
            id: "5",
            title: "Insurance Documentation",
            description:
              "Current insurance certificates and liability coverage",
            category: "documentation",
            status: "violation",
            dueDate: "2024-01-20",
            priority: "critical",
            requirements: [
              "Liability insurance",
              "Cargo insurance",
              "Current certificates",
            ],
            documents: ["Insurance Certificate", "Policy Documents"],
            notes: "Insurance certificate expired - immediate action required",
          },
        ];
        setComplianceItems(sampleData);
        await AsyncStorage.setItem(
          "compliance-items",
          JSON.stringify(sampleData),
        );
      }
    } catch (error) {
      console.error("Error loading compliance data:", error);
    }
  };

  const calculateStats = () => {
    const totalItems = complianceItems.length;
    const compliant = complianceItems.filter(
      (item) => item.status === "compliant",
    ).length;
    const warnings = complianceItems.filter(
      (item) => item.status === "warning",
    ).length;
    const violations = complianceItems.filter(
      (item) => item.status === "violation",
    ).length;
    const pending = complianceItems.filter(
      (item) => item.status === "pending",
    ).length;

    const overallScore =
      totalItems > 0 ? Math.round((compliant / totalItems) * 100) : 0;

    setStats({
      totalItems,
      compliant,
      warnings,
      violations,
      pending,
      overallScore,
    });
  };

  const updateItemStatus = async (
    id: string,
    newStatus: ComplianceItem["status"],
  ) => {
    const updatedItems = complianceItems.map((item) =>
      item.id === id
        ? {
            ...item,
            status: newStatus,
            completedDate:
              newStatus === "compliant"
                ? new Date().toISOString().split("T")[0]
                : undefined,
          }
        : item,
    );
    setComplianceItems(updatedItems);
    await AsyncStorage.setItem(
      "compliance-items",
      JSON.stringify(updatedItems),
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "compliant":
        return "#4CAF50";
      case "warning":
        return "#FF9800";
      case "violation":
        return "#F44336";
      case "pending":
        return "#2196F3";
      default:
        return "#666";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "#F44336";
      case "high":
        return "#FF5722";
      case "medium":
        return "#FF9800";
      case "low":
        return "#4CAF50";
      default:
        return "#666";
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "safety":
        return <Shield size={20} color="#003F87" />;
      case "training":
        return <Award size={20} color="#003F87" />;
      case "vehicle":
        return <FileText size={20} color="#003F87" />;
      case "documentation":
        return <FileText size={20} color="#003F87" />;
      case "medical":
        return <CheckCircle size={20} color="#003F87" />;
      default:
        return <FileText size={20} color="#003F87" />;
    }
  };

  const isOverdue = (dueDate: string, status: string) => {
    if (status === "compliant") return false;
    const due = new Date(dueDate);
    const today = new Date();
    return due < today;
  };

  const getDaysUntilDue = (dueDate: string) => {
    const due = new Date(dueDate);
    const today = new Date();
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const filteredItems =
    selectedCategory === "all"
      ? complianceItems
      : complianceItems.filter((item) => item.category === selectedCategory);

  const categories = [
    "all",
    "safety",
    "training",
    "vehicle",
    "documentation",
    "medical",
  ];

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView>
        {/* Compliance Score */}
        <View style={styles.scoreSection}>
          <View style={styles.scoreCard}>
            <View style={styles.scoreHeader}>
              <Text style={styles.scoreTitle}>Compliance Score</Text>
              <View
                style={[
                  styles.scoreBadge,
                  {
                    backgroundColor:
                      stats.overallScore >= 80
                        ? "#4CAF50"
                        : stats.overallScore >= 60
                          ? "#FF9800"
                          : "#F44336",
                  },
                ]}
              >
                <Text style={styles.scoreValue}>{stats.overallScore}%</Text>
              </View>
            </View>

            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <CheckCircle size={24} color="#4CAF50" />
                <Text style={styles.statValue}>{stats.compliant}</Text>
                <Text style={styles.statLabel}>Compliant</Text>
              </View>

              <View style={styles.statItem}>
                <AlertTriangle size={24} color="#FF9800" />
                <Text style={styles.statValue}>{stats.warnings}</Text>
                <Text style={styles.statLabel}>Warnings</Text>
              </View>

              <View style={styles.statItem}>
                <Shield size={24} color="#F44336" />
                <Text style={styles.statValue}>{stats.violations}</Text>
                <Text style={styles.statLabel}>Violations</Text>
              </View>

              <View style={styles.statItem}>
                <Clock size={24} color="#2196F3" />
                <Text style={styles.statValue}>{stats.pending}</Text>
                <Text style={styles.statLabel}>Pending</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Category Filter */}
        <View style={styles.filterSection}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryButton,
                  selectedCategory === category && styles.activeCategoryButton,
                ]}
                onPress={() => setSelectedCategory(category)}
              >
                <Text
                  style={[
                    styles.categoryButtonText,
                    selectedCategory === category &&
                      styles.activeCategoryButtonText,
                  ]}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Compliance Items */}
        <View style={styles.itemsSection}>
          <Text style={styles.sectionTitle}>Compliance Items</Text>

          {filteredItems.map((item) => {
            const daysUntilDue = getDaysUntilDue(item.dueDate);
            const overdue = isOverdue(item.dueDate, item.status);

            return (
              <View key={item.id} style={styles.itemCard}>
                <View style={styles.itemHeader}>
                  <View style={styles.itemInfo}>
                    {getCategoryIcon(item.category)}
                    <View style={styles.itemDetails}>
                      <Text style={styles.itemTitle}>{item.title}</Text>
                      <Text style={styles.itemDescription}>
                        {item.description}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.itemBadges}>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: getStatusColor(item.status) },
                      ]}
                    >
                      <Text style={styles.statusText}>
                        {item.status.toUpperCase()}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.priorityBadge,
                        { backgroundColor: getPriorityColor(item.priority) },
                      ]}
                    >
                      <Text style={styles.priorityText}>
                        {item.priority.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.itemMetadata}>
                  <View style={styles.metadataItem}>
                    <Calendar size={14} color="#666" />
                    <Text
                      style={[
                        styles.metadataText,
                        overdue && { color: "#F44336", fontWeight: "bold" },
                      ]}
                    >
                      Due: {item.dueDate}
                      {overdue
                        ? " (OVERDUE)"
                        : daysUntilDue <= 7
                          ? ` (${daysUntilDue} days)`
                          : ""}
                    </Text>
                  </View>

                  {item.completedDate && (
                    <View style={styles.metadataItem}>
                      <CheckCircle size={14} color="#4CAF50" />
                      <Text style={styles.metadataText}>
                        Completed: {item.completedDate}
                      </Text>
                    </View>
                  )}
                </View>

                {item.notes && (
                  <Text style={styles.itemNotes}>{item.notes}</Text>
                )}

                <View style={styles.itemActions}>
                  <TouchableOpacity
                    style={styles.viewButton}
                    onPress={() => {
                      setSelectedItem(item);
                      setShowDetailModal(true);
                    }}
                  >
                    <Eye size={16} color="#003F87" />
                    <Text style={styles.viewButtonText}>View Details</Text>
                  </TouchableOpacity>

                  {item.status !== "compliant" && (
                    <TouchableOpacity
                      style={styles.completeButton}
                      onPress={() => {
                        Alert.alert(
                          "Mark as Compliant",
                          "Are you sure this item is now compliant?",
                          [
                            { text: "Cancel", style: "cancel" },
                            {
                              text: "Confirm",
                              onPress: () =>
                                updateItemStatus(item.id, "compliant"),
                            },
                          ],
                        );
                      }}
                    >
                      <CheckCircle size={16} color="#4CAF50" />
                      <Text style={styles.completeButtonText}>
                        Mark Compliant
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Detail Modal */}
      <Modal
        visible={showDetailModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{selectedItem?.title}</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowDetailModal(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>

          {selectedItem && (
            <ScrollView style={styles.modalContent}>
              <Text style={styles.modalDescription}>
                {selectedItem.description}
              </Text>

              <View style={styles.detailSection}>
                <Text style={styles.detailSectionTitle}>Requirements</Text>
                {selectedItem.requirements.map((req, index) => (
                  <View key={index} style={styles.requirementItem}>
                    <CheckCircle size={16} color="#4CAF50" />
                    <Text style={styles.requirementText}>{req}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailSectionTitle}>
                  Required Documents
                </Text>
                {selectedItem.documents.map((doc, index) => (
                  <View key={index} style={styles.documentItem}>
                    <FileText size={16} color="#003F87" />
                    <Text style={styles.documentText}>{doc}</Text>
                    <TouchableOpacity style={styles.downloadButton}>
                      <Download size={14} color="#003F87" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>

              {selectedItem.notes && (
                <View style={styles.detailSection}>
                  <Text style={styles.detailSectionTitle}>Notes</Text>
                  <Text style={styles.notesText}>{selectedItem.notes}</Text>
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
  scoreSection: {
    padding: 20,
  },
  scoreCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  scoreHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  scoreTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  scoreBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  scoreValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  filterSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#fff",
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  activeCategoryButton: {
    backgroundColor: "#003F87",
    borderColor: "#003F87",
  },
  categoryButtonText: {
    fontSize: 14,
    color: "#666",
  },
  activeCategoryButtonText: {
    color: "#fff",
  },
  itemsSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  itemCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  itemInfo: {
    flexDirection: "row",
    flex: 1,
    gap: 12,
  },
  itemDetails: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  itemDescription: {
    fontSize: 14,
    color: "#666",
  },
  itemBadges: {
    alignItems: "flex-end",
    gap: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#fff",
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#fff",
  },
  itemMetadata: {
    gap: 8,
    marginBottom: 12,
  },
  metadataItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metadataText: {
    fontSize: 12,
    color: "#666",
  },
  itemNotes: {
    fontSize: 12,
    color: "#FF9800",
    fontStyle: "italic",
    marginBottom: 12,
    backgroundColor: "#FFF8E1",
    padding: 8,
    borderRadius: 6,
  },
  itemActions: {
    flexDirection: "row",
    gap: 8,
  },
  viewButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#003F87",
    gap: 4,
  },
  viewButtonText: {
    fontSize: 12,
    color: "#003F87",
  },
  completeButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#E8F5E8",
    gap: 4,
  },
  completeButtonText: {
    fontSize: 12,
    color: "#4CAF50",
    fontWeight: "bold",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
  },
  closeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  closeButtonText: {
    fontSize: 16,
    color: "#003F87",
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  modalDescription: {
    fontSize: 16,
    color: "#666",
    marginBottom: 24,
  },
  detailSection: {
    marginBottom: 24,
  },
  detailSectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  requirementItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 8,
  },
  requirementText: {
    fontSize: 14,
    color: "#666",
    flex: 1,
  },
  documentItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    gap: 8,
  },
  documentText: {
    fontSize: 14,
    color: "#333",
    flex: 1,
  },
  downloadButton: {
    padding: 4,
  },
  notesText: {
    fontSize: 14,
    color: "#666",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    lineHeight: 20,
  },
});
