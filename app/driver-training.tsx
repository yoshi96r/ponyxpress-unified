import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  BookOpen,
  Play,
  CheckCircle,
  Clock,
  Award,
  Target,
  TrendingUp,
  Video,
  FileText,
  Users,
} from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface TrainingModule {
  id: string;
  title: string;
  description: string;
  type: "video" | "interactive" | "quiz" | "document";
  duration: number; // in minutes
  difficulty: "beginner" | "intermediate" | "advanced";
  category:
    | "safety"
    | "delivery"
    | "customer-service"
    | "technology"
    | "regulations";
  completed: boolean;
  score?: number;
  completedAt?: string;
  required: boolean;
}

interface TrainingProgress {
  totalModules: number;
  completedModules: number;
  totalHours: number;
  completedHours: number;
  averageScore: number;
  certifications: string[];
}

export default function DriverTrainingScreen() {
  const [modules, setModules] = useState<TrainingModule[]>([]);
  const [progress, setProgress] = useState<TrainingProgress>({
    totalModules: 0,
    completedModules: 0,
    totalHours: 0,
    completedHours: 0,
    averageScore: 0,
    certifications: [],
  });
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [selectedModule, setSelectedModule] = useState<TrainingModule | null>(
    null,
  );

  useEffect(() => {
    loadTrainingData();
  }, []);

  useEffect(() => {
    calculateProgress();
  }, [modules]);

  const loadTrainingData = async () => {
    try {
      const stored = await AsyncStorage.getItem("training-modules");
      if (stored) {
        setModules(JSON.parse(stored));
      } else {
        const sampleModules: TrainingModule[] = [
          {
            id: "1",
            title: "Vehicle Safety Inspection",
            description: "Learn how to perform daily vehicle safety checks",
            type: "video",
            duration: 15,
            difficulty: "beginner",
            category: "safety",
            completed: true,
            score: 95,
            completedAt: "2024-01-15",
            required: true,
          },
          {
            id: "2",
            title: "Customer Service Excellence",
            description: "Best practices for customer interactions",
            type: "interactive",
            duration: 30,
            difficulty: "intermediate",
            category: "customer-service",
            completed: false,
            required: true,
          },
          {
            id: "3",
            title: "DOT Regulations Update",
            description: "Latest Department of Transportation regulations",
            type: "document",
            duration: 45,
            difficulty: "advanced",
            category: "regulations",
            completed: false,
            required: true,
          },
          {
            id: "4",
            title: "Efficient Delivery Techniques",
            description: "Optimize your delivery routes and methods",
            type: "video",
            duration: 20,
            difficulty: "intermediate",
            category: "delivery",
            completed: true,
            score: 88,
            completedAt: "2024-01-10",
            required: false,
          },
          {
            id: "5",
            title: "Mobile App Mastery",
            description: "Advanced features of the driver app",
            type: "interactive",
            duration: 25,
            difficulty: "intermediate",
            category: "technology",
            completed: false,
            required: false,
          },
        ];
        setModules(sampleModules);
        await AsyncStorage.setItem(
          "training-modules",
          JSON.stringify(sampleModules),
        );
      }
    } catch (error) {
      console.error("Error loading training data:", error);
    }
  };

  const calculateProgress = () => {
    const totalModules = modules.length;
    const completedModules = modules.filter((m) => m.completed).length;
    const totalHours = modules.reduce((sum, m) => sum + m.duration, 0) / 60;
    const completedHours =
      modules
        .filter((m) => m.completed)
        .reduce((sum, m) => sum + m.duration, 0) / 60;
    const scores = modules
      .filter((m) => m.completed && m.score)
      .map((m) => m.score!);
    const averageScore =
      scores.length > 0
        ? scores.reduce((sum, score) => sum + score, 0) / scores.length
        : 0;

    const certifications = [];
    if (
      modules.filter((m) => m.category === "safety" && m.completed).length >= 2
    ) {
      certifications.push("Safety Certified");
    }
    if (
      modules.filter((m) => m.category === "customer-service" && m.completed)
        .length >= 1
    ) {
      certifications.push("Customer Service Pro");
    }

    setProgress({
      totalModules,
      completedModules,
      totalHours,
      completedHours,
      averageScore,
      certifications,
    });
  };

  const startModule = (module: TrainingModule) => {
    setSelectedModule(module);
    setShowModuleModal(true);
  };

  const completeModule = async (moduleId: string, score: number) => {
    const updatedModules = modules.map((m) =>
      m.id === moduleId
        ? {
            ...m,
            completed: true,
            score,
            completedAt: new Date().toISOString().split("T")[0],
          }
        : m,
    );
    setModules(updatedModules);
    await AsyncStorage.setItem(
      "training-modules",
      JSON.stringify(updatedModules),
    );
    setShowModuleModal(false);
    Alert.alert("Module Completed!", `You scored ${score}% on this module.`);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Video size={20} color="#003F87" />;
      case "interactive":
        return <Target size={20} color="#003F87" />;
      case "quiz":
        return <CheckCircle size={20} color="#003F87" />;
      case "document":
        return <FileText size={20} color="#003F87" />;
      default:
        return <BookOpen size={20} color="#003F87" />;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return "#4CAF50";
      case "intermediate":
        return "#FF9800";
      case "advanced":
        return "#F44336";
      default:
        return "#666";
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "safety":
        return "#F44336";
      case "delivery":
        return "#2196F3";
      case "customer-service":
        return "#4CAF50";
      case "technology":
        return "#9C27B0";
      case "regulations":
        return "#FF9800";
      default:
        return "#666";
    }
  };

  const filteredModules =
    selectedCategory === "all"
      ? modules
      : modules.filter((m) => m.category === selectedCategory);

  const categories = [
    "all",
    "safety",
    "delivery",
    "customer-service",
    "technology",
    "regulations",
  ];

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView>
        {/* Progress Overview */}
        <View style={styles.progressSection}>
          <Text style={styles.sectionTitle}>Training Progress</Text>

          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <View style={styles.progressStat}>
                <Text style={styles.progressValue}>
                  {progress.completedModules}/{progress.totalModules}
                </Text>
                <Text style={styles.progressLabel}>Modules Completed</Text>
              </View>
              <View style={styles.progressStat}>
                <Text style={styles.progressValue}>
                  {progress.completedHours.toFixed(1)}h
                </Text>
                <Text style={styles.progressLabel}>Hours Completed</Text>
              </View>
              <View style={styles.progressStat}>
                <Text style={styles.progressValue}>
                  {progress.averageScore.toFixed(0)}%
                </Text>
                <Text style={styles.progressLabel}>Average Score</Text>
              </View>
            </View>

            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${(progress.completedModules / progress.totalModules) * 100}%`,
                  },
                ]}
              />
            </View>
          </View>

          {/* Certifications */}
          {progress.certifications.length > 0 && (
            <View style={styles.certificationsContainer}>
              <Text style={styles.certificationsTitle}>
                Your Certifications
              </Text>
              <View style={styles.certificationsList}>
                {progress.certifications.map((cert, index) => (
                  <View key={index} style={styles.certificationBadge}>
                    <Award size={16} color="#FFD700" />
                    <Text style={styles.certificationText}>{cert}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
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
                  {category.charAt(0).toUpperCase() +
                    category.slice(1).replace("-", " ")}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Training Modules */}
        <View style={styles.modulesSection}>
          <Text style={styles.sectionTitle}>Training Modules</Text>

          {filteredModules.map((module) => (
            <View key={module.id} style={styles.moduleCard}>
              <View style={styles.moduleHeader}>
                <View style={styles.moduleInfo}>
                  {getTypeIcon(module.type)}
                  <View style={styles.moduleDetails}>
                    <Text style={styles.moduleTitle}>{module.title}</Text>
                    <Text style={styles.moduleDescription}>
                      {module.description}
                    </Text>
                  </View>
                </View>

                {module.completed && (
                  <View style={styles.completedBadge}>
                    <CheckCircle size={20} color="#4CAF50" />
                  </View>
                )}
              </View>

              <View style={styles.moduleMetadata}>
                <View style={styles.metadataItem}>
                  <Clock size={14} color="#666" />
                  <Text style={styles.metadataText}>{module.duration} min</Text>
                </View>

                <View
                  style={[
                    styles.difficultyBadge,
                    { backgroundColor: getDifficultyColor(module.difficulty) },
                  ]}
                >
                  <Text style={styles.difficultyText}>{module.difficulty}</Text>
                </View>

                <View
                  style={[
                    styles.categoryBadge,
                    { backgroundColor: getCategoryColor(module.category) },
                  ]}
                >
                  <Text style={styles.categoryText}>{module.category}</Text>
                </View>

                {module.required && (
                  <View style={styles.requiredBadge}>
                    <Text style={styles.requiredText}>Required</Text>
                  </View>
                )}
              </View>

              {module.completed && module.score && (
                <View style={styles.scoreContainer}>
                  <Text style={styles.scoreText}>Score: {module.score}%</Text>
                  <Text style={styles.completedDate}>
                    Completed: {module.completedAt}
                  </Text>
                </View>
              )}

              <TouchableOpacity
                style={[
                  styles.moduleButton,
                  module.completed ? styles.reviewButton : styles.startButton,
                ]}
                onPress={() => startModule(module)}
              >
                <Play size={16} color="#fff" />
                <Text style={styles.moduleButtonText}>
                  {module.completed ? "Review" : "Start"}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Module Modal */}
      <Modal
        visible={showModuleModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{selectedModule?.title}</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowModuleModal(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            <Text style={styles.modalDescription}>
              {selectedModule?.description}
            </Text>

            <View style={styles.simulatedContent}>
              <Text style={styles.contentTitle}>Module Content</Text>
              <Text style={styles.contentText}>
                This is a simulated training module. In a real implementation,
                this would contain:
                {"\n\n"}• Interactive lessons
                {"\n"}• Video content
                {"\n"}• Quizzes and assessments
                {"\n"}• Progress tracking
                {"\n"}• Certification tests
              </Text>
            </View>

            {!selectedModule?.completed && (
              <TouchableOpacity
                style={styles.completeButton}
                onPress={() => {
                  if (selectedModule) {
                    const randomScore = Math.floor(Math.random() * 20) + 80; // 80-100%
                    completeModule(selectedModule.id, randomScore);
                  }
                }}
              >
                <CheckCircle size={20} color="#fff" />
                <Text style={styles.completeButtonText}>Complete Module</Text>
              </TouchableOpacity>
            )}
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
  progressSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  progressCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
  },
  progressStat: {
    alignItems: "center",
  },
  progressValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#003F87",
  },
  progressLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  progressBar: {
    height: 8,
    backgroundColor: "#e0e0e0",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#4CAF50",
  },
  certificationsContainer: {
    marginTop: 20,
  },
  certificationsTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  certificationsList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  certificationBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF8E1",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  certificationText: {
    fontSize: 12,
    color: "#F57F17",
    fontWeight: "bold",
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
  modulesSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  moduleCard: {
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
  moduleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  moduleInfo: {
    flexDirection: "row",
    flex: 1,
    gap: 12,
  },
  moduleDetails: {
    flex: 1,
  },
  moduleTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  moduleDescription: {
    fontSize: 14,
    color: "#666",
  },
  completedBadge: {
    marginLeft: 8,
  },
  moduleMetadata: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  metadataItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metadataText: {
    fontSize: 12,
    color: "#666",
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#fff",
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#fff",
  },
  requiredBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: "#F44336",
  },
  requiredText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#fff",
  },
  scoreContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  scoreText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#4CAF50",
  },
  completedDate: {
    fontSize: 12,
    color: "#666",
  },
  moduleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  startButton: {
    backgroundColor: "#003F87",
  },
  reviewButton: {
    backgroundColor: "#666",
  },
  moduleButtonText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#fff",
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
  simulatedContent: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
  },
  contentTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  contentText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  completeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#4CAF50",
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  completeButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
});
