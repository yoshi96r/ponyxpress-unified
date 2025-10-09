import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Heart,
  Activity,
  Moon,
  Coffee,
  Droplets,
  Clock,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Target,
  Calendar,
  Award,
} from "lucide-react-native";

const { width } = Dimensions.get("window");

interface WellnessMetric {
  id: string;
  name: string;
  value: number;
  target: number;
  unit: string;
  icon: React.ReactNode;
  color: string;
  status: "good" | "warning" | "danger";
}

interface WellnessTip {
  id: string;
  title: string;
  description: string;
  category: "hydration" | "rest" | "exercise" | "nutrition";
  priority: "high" | "medium" | "low";
}

export default function DriverWellnessScreen() {
  const [wellnessMetrics, setWellnessMetrics] = useState<WellnessMetric[]>([
    {
      id: "1",
      name: "Steps Today",
      value: 8420,
      target: 10000,
      unit: "steps",
      icon: <Activity size={24} color="#4CAF50" />,
      color: "#4CAF50",
      status: "warning",
    },
    {
      id: "2",
      name: "Water Intake",
      value: 6,
      target: 8,
      unit: "glasses",
      icon: <Droplets size={24} color="#2196F3" />,
      color: "#2196F3",
      status: "warning",
    },
    {
      id: "3",
      name: "Sleep Hours",
      value: 7.5,
      target: 8,
      unit: "hours",
      icon: <Moon size={24} color="#9C27B0" />,
      color: "#9C27B0",
      status: "good",
    },
    {
      id: "4",
      name: "Break Time",
      value: 45,
      target: 60,
      unit: "minutes",
      icon: <Coffee size={24} color="#FF9800" />,
      color: "#FF9800",
      status: "warning",
    },
  ]);

  const [wellnessTips] = useState<WellnessTip[]>([
    {
      id: "1",
      title: "Stay Hydrated",
      description:
        "Drink water regularly, especially during hot weather. Aim for 8 glasses per day.",
      category: "hydration",
      priority: "high",
    },
    {
      id: "2",
      title: "Take Regular Breaks",
      description:
        "Take a 5-minute break every hour to stretch and rest your eyes.",
      category: "rest",
      priority: "high",
    },
    {
      id: "3",
      title: "Proper Lifting Technique",
      description:
        "Bend your knees, not your back when lifting heavy packages.",
      category: "exercise",
      priority: "high",
    },
    {
      id: "4",
      title: "Healthy Snacks",
      description:
        "Pack nutritious snacks like fruits, nuts, and yogurt for sustained energy.",
      category: "nutrition",
      priority: "medium",
    },
  ]);

  const [streakDays, setStreakDays] = useState(12);
  const [weeklyScore, setWeeklyScore] = useState(78);

  const updateMetric = (metricId: string, increment: number) => {
    setWellnessMetrics((prev) =>
      prev.map((metric) => {
        if (metric.id === metricId) {
          const newValue = Math.max(0, metric.value + increment);
          const percentage = (newValue / metric.target) * 100;
          let status: "good" | "warning" | "danger" = "good";

          if (percentage < 50) status = "danger";
          else if (percentage < 80) status = "warning";

          return { ...metric, value: newValue, status };
        }
        return metric;
      }),
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "good":
        return "#4CAF50";
      case "warning":
        return "#FF9800";
      case "danger":
        return "#F44336";
      default:
        return "#666";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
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

  const startBreakTimer = () => {
    Alert.alert(
      "Break Timer Started",
      "Take a 5-minute break. We'll notify you when it's time to get back to work!",
      [{ text: "OK" }],
    );
  };

  const logWaterIntake = () => {
    updateMetric("2", 1);
    Alert.alert("Great!", "Water intake logged. Stay hydrated!");
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header Stats */}
        <View style={styles.headerStats}>
          <View style={styles.statCard}>
            <Award size={32} color="#FFD700" />
            <Text style={styles.statValue}>{streakDays}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>

          <View style={styles.statCard}>
            <Target size={32} color="#4CAF50" />
            <Text style={styles.statValue}>{weeklyScore}%</Text>
            <Text style={styles.statLabel}>Weekly Score</Text>
          </View>
        </View>

        {/* Wellness Metrics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Wellness</Text>

          {wellnessMetrics.map((metric) => (
            <View key={metric.id} style={styles.metricCard}>
              <View style={styles.metricHeader}>
                <View style={styles.metricInfo}>
                  {metric.icon}
                  <View style={styles.metricText}>
                    <Text style={styles.metricName}>{metric.name}</Text>
                    <Text style={styles.metricValue}>
                      {metric.value} / {metric.target} {metric.unit}
                    </Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(metric.status) },
                  ]}
                >
                  <CheckCircle size={16} color="#fff" />
                </View>
              </View>

              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.min((metric.value / metric.target) * 100, 100)}%`,
                        backgroundColor: metric.color,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.progressText}>
                  {Math.round((metric.value / metric.target) * 100)}%
                </Text>
              </View>

              {/* Quick Actions */}
              <View style={styles.metricActions}>
                {metric.id === "2" && (
                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      { backgroundColor: metric.color },
                    ]}
                    onPress={logWaterIntake}
                  >
                    <Droplets size={16} color="#fff" />
                    <Text style={styles.actionButtonText}>Log Water</Text>
                  </TouchableOpacity>
                )}
                {metric.id === "4" && (
                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      { backgroundColor: metric.color },
                    ]}
                    onPress={startBreakTimer}
                  >
                    <Clock size={16} color="#fff" />
                    <Text style={styles.actionButtonText}>Start Break</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}
        </View>

        {/* Wellness Tips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Wellness Tips</Text>

          {wellnessTips.map((tip) => (
            <View key={tip.id} style={styles.tipCard}>
              <View style={styles.tipHeader}>
                <Text style={styles.tipTitle}>{tip.title}</Text>
                <View
                  style={[
                    styles.priorityBadge,
                    { backgroundColor: getPriorityColor(tip.priority) },
                  ]}
                >
                  <Text style={styles.priorityText}>
                    {tip.priority.toUpperCase()}
                  </Text>
                </View>
              </View>
              <Text style={styles.tipDescription}>{tip.description}</Text>
              <View style={styles.tipCategory}>
                <Text style={styles.categoryText}>#{tip.category}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <View style={styles.actionGrid}>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => updateMetric("1", 500)}
            >
              <Activity size={24} color="#4CAF50" />
              <Text style={styles.quickActionText}>Log Steps</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickAction}
              onPress={logWaterIntake}
            >
              <Droplets size={24} color="#2196F3" />
              <Text style={styles.quickActionText}>Drink Water</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickAction}
              onPress={startBreakTimer}
            >
              <Coffee size={24} color="#FF9800" />
              <Text style={styles.quickActionText}>Take Break</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.quickAction}>
              <Heart size={24} color="#F44336" />
              <Text style={styles.quickActionText}>Health Check</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Health Alerts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Health Alerts</Text>

          <View style={styles.alertCard}>
            <AlertTriangle size={24} color="#FF9800" />
            <View style={styles.alertContent}>
              <Text style={styles.alertTitle}>Hydration Reminder</Text>
              <Text style={styles.alertText}>
                You haven't logged water intake in 2 hours. Stay hydrated!
              </Text>
            </View>
          </View>

          <View style={styles.alertCard}>
            <Clock size={24} color="#4CAF50" />
            <View style={styles.alertContent}>
              <Text style={styles.alertTitle}>Break Time</Text>
              <Text style={styles.alertText}>
                Great job taking regular breaks today. Keep it up!
              </Text>
            </View>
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
  headerStats: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  statCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    flex: 1,
    marginHorizontal: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  metricCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  metricHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  metricInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  metricText: {
    marginLeft: 12,
    flex: 1,
  },
  metricName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  metricValue: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  statusBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: "#e0e0e0",
    borderRadius: 4,
    overflow: "hidden",
    marginRight: 12,
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: "#666",
    fontWeight: "600",
  },
  metricActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  actionButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  tipCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tipHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    flex: 1,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  priorityText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  tipDescription: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    marginBottom: 8,
  },
  tipCategory: {
    alignSelf: "flex-start",
  },
  categoryText: {
    fontSize: 12,
    color: "#003F87",
    fontWeight: "500",
  },
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  quickAction: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  quickActionText: {
    fontSize: 12,
    color: "#333",
    fontWeight: "500",
    marginTop: 8,
    textAlign: "center",
  },
  alertCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  alertContent: {
    marginLeft: 12,
    flex: 1,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  alertText: {
    fontSize: 12,
    color: "#666",
    lineHeight: 16,
  },
});
