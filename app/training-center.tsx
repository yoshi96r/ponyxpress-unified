import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  BookOpen,
  Play,
  CheckCircle,
  Clock,
  Award,
  Target,
  Users,
  TrendingUp,
  Video,
  FileText,
  Headphones,
  X,
} from "lucide-react-native";

interface TrainingModule {
  id: string;
  title: string;
  description: string;
  type: "video" | "interactive" | "quiz" | "document";
  duration: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  progress: number;
  completed: boolean;
  thumbnail: string;
  category: string;
  points: number;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  earned: boolean;
  earnedDate?: string;
}

const { width } = Dimensions.get("window");

export default function TrainingCenterScreen() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [modules, setModules] = useState<TrainingModule[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [selectedModule, setSelectedModule] = useState<TrainingModule | null>(
    null,
  );
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [userStats, setUserStats] = useState({
    totalPoints: 0,
    completedModules: 0,
    totalModules: 0,
    streak: 0,
    rank: "Bronze",
  });

  useEffect(() => {
    loadTrainingData();
  }, []);

  const loadTrainingData = () => {
    // Mock training modules
    const mockModules: TrainingModule[] = [
      {
        id: "1",
        title: "Safe Driving Fundamentals",
        description:
          "Learn the basics of safe driving practices for postal delivery vehicles.",
        type: "video",
        duration: "15 min",
        difficulty: "beginner",
        progress: 100,
        completed: true,
        thumbnail:
          "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=300&h=200&fit=crop",
        category: "safety",
        points: 50,
      },
      {
        id: "2",
        title: "Package Handling Best Practices",
        description:
          "Proper techniques for handling packages to prevent damage and injury.",
        type: "interactive",
        duration: "20 min",
        difficulty: "beginner",
        progress: 75,
        completed: false,
        thumbnail:
          "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=300&h=200&fit=crop",
        category: "operations",
        points: 75,
      },
      {
        id: "3",
        title: "Customer Service Excellence",
        description:
          "Delivering exceptional customer service during package delivery.",
        type: "video",
        duration: "12 min",
        difficulty: "intermediate",
        progress: 0,
        completed: false,
        thumbnail:
          "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=300&h=200&fit=crop",
        category: "customer-service",
        points: 60,
      },
      {
        id: "4",
        title: "Emergency Procedures",
        description:
          "What to do in case of emergencies during delivery routes.",
        type: "quiz",
        duration: "10 min",
        difficulty: "advanced",
        progress: 0,
        completed: false,
        thumbnail:
          "https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=300&h=200&fit=crop",
        category: "safety",
        points: 100,
      },
      {
        id: "5",
        title: "Technology & Scanner Usage",
        description:
          "Master the use of handheld scanners and delivery technology.",
        type: "interactive",
        duration: "18 min",
        difficulty: "intermediate",
        progress: 30,
        completed: false,
        thumbnail:
          "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=200&fit=crop",
        category: "technology",
        points: 80,
      },
    ];

    const mockAchievements: Achievement[] = [
      {
        id: "1",
        title: "First Steps",
        description: "Complete your first training module",
        icon: "🎯",
        earned: true,
        earnedDate: "2024-01-10",
      },
      {
        id: "2",
        title: "Safety First",
        description: "Complete all safety training modules",
        icon: "🛡️",
        earned: false,
      },
      {
        id: "3",
        title: "Knowledge Seeker",
        description: "Complete 10 training modules",
        icon: "📚",
        earned: false,
      },
      {
        id: "4",
        title: "Perfect Score",
        description: "Get 100% on a quiz",
        icon: "💯",
        earned: false,
      },
    ];

    setModules(mockModules);
    setAchievements(mockAchievements);

    // Calculate user stats
    const completedCount = mockModules.filter((m) => m.completed).length;
    const totalPoints = mockModules
      .filter((m) => m.completed)
      .reduce((sum, m) => sum + m.points, 0);

    setUserStats({
      totalPoints,
      completedModules: completedCount,
      totalModules: mockModules.length,
      streak: 3,
      rank:
        totalPoints >= 200 ? "Gold" : totalPoints >= 100 ? "Silver" : "Bronze",
    });
  };

  const categories = [
    { id: "all", label: "All", icon: BookOpen },
    { id: "safety", label: "Safety", icon: Target },
    { id: "operations", label: "Operations", icon: Users },
    { id: "customer-service", label: "Service", icon: Award },
    { id: "technology", label: "Tech", icon: TrendingUp },
  ];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "video":
        return Video;
      case "interactive":
        return Play;
      case "quiz":
        return FileText;
      case "document":
        return BookOpen;
      default:
        return BookOpen;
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

  const startModule = (module: TrainingModule) => {
    setSelectedModule(module);
    setShowModuleModal(true);
  };

  const completeModule = () => {
    if (selectedModule) {
      const updatedModules = modules.map((m) =>
        m.id === selectedModule.id
          ? { ...m, progress: 100, completed: true }
          : m,
      );
      setModules(updatedModules);

      // Update stats
      const completedCount = updatedModules.filter((m) => m.completed).length;
      const totalPoints = updatedModules
        .filter((m) => m.completed)
        .reduce((sum, m) => sum + m.points, 0);

      setUserStats((prev) => ({
        ...prev,
        totalPoints,
        completedModules: completedCount,
      }));

      setShowModuleModal(false);
      Alert.alert(
        "Congratulations!",
        `You've completed "${selectedModule.title}" and earned ${selectedModule.points} points!`,
      );
    }
  };

  const filteredModules =
    selectedCategory === "all"
      ? modules
      : modules.filter((m) => m.category === selectedCategory);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{userStats.totalPoints}</Text>
          <Text style={styles.statLabel}>Points</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {userStats.completedModules}/{userStats.totalModules}
          </Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{userStats.streak}</Text>
          <Text style={styles.statLabel}>Day Streak</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{userStats.rank}</Text>
          <Text style={styles.statLabel}>Rank</Text>
        </View>
      </View>

      {/* Category Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryContainer}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.categoryButton,
              selectedCategory === category.id && styles.categoryButtonActive,
            ]}
            onPress={() => setSelectedCategory(category.id)}
          >
            <category.icon
              size={18}
              color={selectedCategory === category.id ? "#fff" : "#666"}
            />
            <Text
              style={[
                styles.categoryText,
                selectedCategory === category.id && styles.categoryTextActive,
              ]}
            >
              {category.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Training Modules */}
      <ScrollView
        style={styles.modulesContainer}
        showsVerticalScrollIndicator={false}
      >
        {filteredModules.map((module) => {
          const TypeIcon = getTypeIcon(module.type);

          return (
            <TouchableOpacity
              key={module.id}
              style={styles.moduleCard}
              onPress={() => startModule(module)}
            >
              <Image
                source={{ uri: module.thumbnail }}
                style={styles.moduleThumbnail}
              />

              <View style={styles.moduleContent}>
                <View style={styles.moduleHeader}>
                  <View style={styles.moduleInfo}>
                    <Text style={styles.moduleTitle}>{module.title}</Text>
                    <Text style={styles.moduleDescription}>
                      {module.description}
                    </Text>
                  </View>
                  {module.completed && (
                    <CheckCircle size={24} color="#4CAF50" />
                  )}
                </View>

                <View style={styles.moduleDetails}>
                  <View style={styles.moduleTag}>
                    <TypeIcon size={14} color="#666" />
                    <Text style={styles.moduleTagText}>{module.type}</Text>
                  </View>
                  <View style={styles.moduleTag}>
                    <Clock size={14} color="#666" />
                    <Text style={styles.moduleTagText}>{module.duration}</Text>
                  </View>
                  <View
                    style={[
                      styles.difficultyTag,
                      {
                        backgroundColor: getDifficultyColor(module.difficulty),
                      },
                    ]}
                  >
                    <Text style={styles.difficultyText}>
                      {module.difficulty}
                    </Text>
                  </View>
                  <View style={styles.pointsTag}>
                    <Award size={14} color="#FF9800" />
                    <Text style={styles.pointsText}>{module.points} pts</Text>
                  </View>
                </View>

                {module.progress > 0 && !module.completed && (
                  <View style={styles.progressContainer}>
                    <View style={styles.progressBar}>
                      <View
                        style={[
                          styles.progressFill,
                          { width: `${module.progress}%` },
                        ]}
                      />
                    </View>
                    <Text style={styles.progressText}>{module.progress}%</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Achievements Section */}
        <View style={styles.achievementsSection}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {achievements.map((achievement) => (
              <View
                key={achievement.id}
                style={[
                  styles.achievementCard,
                  achievement.earned && styles.achievementEarned,
                ]}
              >
                <Text style={styles.achievementIcon}>{achievement.icon}</Text>
                <Text style={styles.achievementTitle}>{achievement.title}</Text>
                <Text style={styles.achievementDescription}>
                  {achievement.description}
                </Text>
                {achievement.earned && achievement.earnedDate && (
                  <Text style={styles.earnedDate}>
                    Earned {achievement.earnedDate}
                  </Text>
                )}
              </View>
            ))}
          </ScrollView>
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
            <TouchableOpacity onPress={() => setShowModuleModal(false)}>
              <X size={24} color="#666" />
            </TouchableOpacity>
          </View>

          {selectedModule && (
            <ScrollView style={styles.modalContent}>
              <Image
                source={{ uri: selectedModule.thumbnail }}
                style={styles.modalThumbnail}
              />

              <View style={styles.modalInfo}>
                <Text style={styles.modalDescription}>
                  {selectedModule.description}
                </Text>

                <View style={styles.modalDetails}>
                  <View style={styles.modalDetailItem}>
                    <Clock size={16} color="#666" />
                    <Text style={styles.modalDetailText}>
                      Duration: {selectedModule.duration}
                    </Text>
                  </View>
                  <View style={styles.modalDetailItem}>
                    <Target size={16} color="#666" />
                    <Text style={styles.modalDetailText}>
                      Difficulty: {selectedModule.difficulty}
                    </Text>
                  </View>
                  <View style={styles.modalDetailItem}>
                    <Award size={16} color="#666" />
                    <Text style={styles.modalDetailText}>
                      Points: {selectedModule.points}
                    </Text>
                  </View>
                </View>

                <Text style={styles.modalSectionTitle}>What you'll learn:</Text>
                <Text style={styles.modalLearningText}>
                  • Key concepts and best practices{"\n"}• Real-world
                  application scenarios{"\n"}• Safety guidelines and procedures
                  {"\n"}• Interactive exercises and assessments
                </Text>
              </View>
            </ScrollView>
          )}

          <View style={styles.modalActions}>
            {selectedModule?.completed ? (
              <View style={styles.completedBadge}>
                <CheckCircle size={20} color="#4CAF50" />
                <Text style={styles.completedText}>Completed</Text>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.startButton}
                onPress={completeModule}
              >
                <Play size={20} color="#fff" />
                <Text style={styles.startButtonText}>
                  {selectedModule?.progress > 0 ? "Continue" : "Start"} Module
                </Text>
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
  statsContainer: {
    flexDirection: "row",
    backgroundColor: "#003F87",
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#B3D9FF",
  },
  categoryContainer: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  categoryButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    marginRight: 10,
    gap: 6,
  },
  categoryButtonActive: {
    backgroundColor: "#003F87",
  },
  categoryText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  categoryTextActive: {
    color: "#fff",
  },
  modulesContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  moduleCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: "hidden",
  },
  moduleThumbnail: {
    width: "100%",
    height: 120,
  },
  moduleContent: {
    padding: 16,
  },
  moduleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  moduleInfo: {
    flex: 1,
    marginRight: 12,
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
    lineHeight: 20,
  },
  moduleDetails: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  moduleTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  moduleTagText: {
    fontSize: 12,
    color: "#666",
  },
  difficultyTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  difficultyText: {
    fontSize: 12,
    color: "#fff",
    fontWeight: "500",
  },
  pointsTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF3E0",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  pointsText: {
    fontSize: 12,
    color: "#FF9800",
    fontWeight: "500",
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: "#E0E0E0",
    borderRadius: 2,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#4CAF50",
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },
  achievementsSection: {
    marginTop: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  achievementCard: {
    width: 140,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    alignItems: "center",
    opacity: 0.6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  achievementEarned: {
    opacity: 1,
    borderWidth: 2,
    borderColor: "#4CAF50",
  },
  achievementIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  achievementTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
    marginBottom: 4,
  },
  achievementDescription: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
    marginBottom: 8,
  },
  earnedDate: {
    fontSize: 10,
    color: "#4CAF50",
    textAlign: "center",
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
    flex: 1,
  },
  modalContent: {
    flex: 1,
  },
  modalThumbnail: {
    width: "100%",
    height: 200,
  },
  modalInfo: {
    padding: 20,
  },
  modalDescription: {
    fontSize: 16,
    color: "#666",
    lineHeight: 24,
    marginBottom: 20,
  },
  modalDetails: {
    gap: 12,
    marginBottom: 20,
  },
  modalDetailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  modalDetailText: {
    fontSize: 14,
    color: "#666",
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  modalLearningText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 22,
  },
  modalActions: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
  },
  startButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#003F87",
    paddingVertical: 16,
    borderRadius: 8,
    gap: 8,
  },
  startButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  completedBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E8F5E8",
    paddingVertical: 16,
    borderRadius: 8,
    gap: 8,
  },
  completedText: {
    color: "#4CAF50",
    fontSize: 16,
    fontWeight: "bold",
  },
});
