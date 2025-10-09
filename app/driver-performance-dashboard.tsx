import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  TrendingUp,
  Award,
  Target,
  Clock,
  Package,
  MapPin,
  Fuel,
  Star,
  BarChart3,
  Activity,
} from "lucide-react-native";
import { useAuth } from "@/providers/AuthProvider";

const { width } = Dimensions.get("window");

interface PerformanceMetrics {
  deliveryRate: number;
  onTimeDeliveries: number;
  customerSatisfaction: number;
  fuelEfficiency: number;
  packagesPerHour: number;
  milesPerDay: number;
  safetyScore: number;
  weeklyTrend: number;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  earned: boolean;
  earnedDate?: string;
  progress?: number;
}

interface DailyStats {
  date: string;
  deliveries: number;
  miles: number;
  fuelUsed: number;
  onTimeRate: number;
}

export default function DriverPerformanceDashboard() {
  const { user } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState<
    "week" | "month" | "quarter"
  >("week");
  const [metrics] = useState<PerformanceMetrics>({
    deliveryRate: 98.5,
    onTimeDeliveries: 94.2,
    customerSatisfaction: 4.8,
    fuelEfficiency: 8.2,
    packagesPerHour: 12.5,
    milesPerDay: 145,
    safetyScore: 96.8,
    weeklyTrend: 2.3,
  });

  const [achievements] = useState<Achievement[]>([
    {
      id: "1",
      title: "Perfect Week",
      description: "100% on-time deliveries for a week",
      icon: "🏆",
      earned: true,
      earnedDate: "2024-01-10",
    },
    {
      id: "2",
      title: "Speed Demon",
      description: "Deliver 200+ packages in a day",
      icon: "⚡",
      earned: true,
      earnedDate: "2024-01-08",
    },
    {
      id: "3",
      title: "Fuel Saver",
      description: "Achieve 10+ MPG for a month",
      icon: "⛽",
      earned: false,
      progress: 75,
    },
    {
      id: "4",
      title: "Customer Favorite",
      description: "Maintain 4.9+ rating for 30 days",
      icon: "⭐",
      earned: false,
      progress: 60,
    },
  ]);

  const [dailyStats] = useState<DailyStats[]>([
    {
      date: "2024-01-15",
      deliveries: 45,
      miles: 142,
      fuelUsed: 17.3,
      onTimeRate: 96,
    },
    {
      date: "2024-01-14",
      deliveries: 52,
      miles: 158,
      fuelUsed: 19.2,
      onTimeRate: 94,
    },
    {
      date: "2024-01-13",
      deliveries: 38,
      miles: 128,
      fuelUsed: 15.6,
      onTimeRate: 98,
    },
    {
      date: "2024-01-12",
      deliveries: 47,
      miles: 145,
      fuelUsed: 17.8,
      onTimeRate: 92,
    },
    {
      date: "2024-01-11",
      deliveries: 41,
      miles: 135,
      fuelUsed: 16.4,
      onTimeRate: 95,
    },
    {
      date: "2024-01-10",
      deliveries: 49,
      miles: 152,
      fuelUsed: 18.5,
      onTimeRate: 100,
    },
    {
      date: "2024-01-09",
      deliveries: 44,
      miles: 139,
      fuelUsed: 16.9,
      onTimeRate: 93,
    },
  ]);

  const getPerformanceColor = (value: number, threshold: number) => {
    if (value >= threshold) return "#4CAF50";
    if (value >= threshold * 0.8) return "#FF9800";
    return "#F44336";
  };

  const getGradeFromScore = (score: number) => {
    if (score >= 95) return "A+";
    if (score >= 90) return "A";
    if (score >= 85) return "B+";
    if (score >= 80) return "B";
    if (score >= 75) return "C+";
    if (score >= 70) return "C";
    return "D";
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Performance Dashboard</Text>
            <Text style={styles.headerSubtitle}>
              Welcome back, {user?.name || "Driver"}!
            </Text>
          </View>
          <View style={styles.overallGrade}>
            <Text style={styles.gradeText}>
              {getGradeFromScore(metrics.deliveryRate)}
            </Text>
            <Text style={styles.gradeLabel}>Overall</Text>
          </View>
        </View>

        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {(["week", "month", "quarter"] as const).map((period) => (
            <TouchableOpacity
              key={period}
              style={[
                styles.periodButton,
                selectedPeriod === period && styles.periodButtonActive,
              ]}
              onPress={() => setSelectedPeriod(period)}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  selectedPeriod === period && styles.periodButtonTextActive,
                ]}
              >
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Key Metrics */}
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Package size={24} color="#003F87" />
              <Text style={styles.metricValue}>{metrics.deliveryRate}%</Text>
            </View>
            <Text style={styles.metricLabel}>Delivery Rate</Text>
            <View style={styles.trendContainer}>
              <TrendingUp size={12} color="#4CAF50" />
              <Text style={styles.trendText}>+{metrics.weeklyTrend}%</Text>
            </View>
          </View>

          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Clock size={24} color="#003F87" />
              <Text style={styles.metricValue}>
                {metrics.onTimeDeliveries}%
              </Text>
            </View>
            <Text style={styles.metricLabel}>On-Time</Text>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${metrics.onTimeDeliveries}%` },
                ]}
              />
            </View>
          </View>

          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Star size={24} color="#003F87" />
              <Text style={styles.metricValue}>
                {metrics.customerSatisfaction}
              </Text>
            </View>
            <Text style={styles.metricLabel}>Rating</Text>
            <View style={styles.starsContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={12}
                  color={
                    star <= Math.floor(metrics.customerSatisfaction)
                      ? "#FFD700"
                      : "#E0E0E0"
                  }
                  fill={
                    star <= Math.floor(metrics.customerSatisfaction)
                      ? "#FFD700"
                      : "transparent"
                  }
                />
              ))}
            </View>
          </View>

          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Fuel size={24} color="#003F87" />
              <Text style={styles.metricValue}>{metrics.fuelEfficiency}</Text>
            </View>
            <Text style={styles.metricLabel}>MPG</Text>
            <Text
              style={[
                styles.efficiencyText,
                { color: getPerformanceColor(metrics.fuelEfficiency, 8) },
              ]}
            >
              {metrics.fuelEfficiency >= 8 ? "Excellent" : "Good"}
            </Text>
          </View>
        </View>

        {/* Performance Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.cardTitle}>Performance Summary</Text>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <Activity size={20} color="#003F87" />
              <Text style={styles.summaryValue}>{metrics.packagesPerHour}</Text>
              <Text style={styles.summaryLabel}>Packages/Hour</Text>
            </View>
            <View style={styles.summaryItem}>
              <MapPin size={20} color="#003F87" />
              <Text style={styles.summaryValue}>{metrics.milesPerDay}</Text>
              <Text style={styles.summaryLabel}>Miles/Day</Text>
            </View>
            <View style={styles.summaryItem}>
              <Target size={20} color="#003F87" />
              <Text style={styles.summaryValue}>{metrics.safetyScore}%</Text>
              <Text style={styles.summaryLabel}>Safety Score</Text>
            </View>
          </View>
        </View>

        {/* Daily Performance Chart */}
        <View style={styles.chartCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Daily Performance</Text>
            <BarChart3 size={20} color="#003F87" />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.chartContainer}>
              {dailyStats.map((day) => (
                <View key={day.date} style={styles.chartBar}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: (day.deliveries / 60) * 100,
                        backgroundColor: getPerformanceColor(
                          day.onTimeRate,
                          90,
                        ),
                      },
                    ]}
                  />
                  <Text style={styles.barValue}>{day.deliveries}</Text>
                  <Text style={styles.barLabel}>{formatDate(day.date)}</Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Achievements */}
        <View style={styles.achievementsCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Achievements</Text>
            <Award size={20} color="#003F87" />
          </View>
          <View style={styles.achievementsList}>
            {achievements.map((achievement) => (
              <View
                key={achievement.id}
                style={[
                  styles.achievementItem,
                  achievement.earned && styles.achievementEarned,
                ]}
              >
                <Text style={styles.achievementIcon}>{achievement.icon}</Text>
                <View style={styles.achievementInfo}>
                  <Text style={styles.achievementTitle}>
                    {achievement.title}
                  </Text>
                  <Text style={styles.achievementDescription}>
                    {achievement.description}
                  </Text>
                  {achievement.earned ? (
                    <Text style={styles.achievementDate}>
                      Earned: {formatDate(achievement.earnedDate!)}
                    </Text>
                  ) : (
                    <View style={styles.achievementProgress}>
                      <View style={styles.progressBarSmall}>
                        <View
                          style={[
                            styles.progressFillSmall,
                            { width: `${achievement.progress}%` },
                          ]}
                        />
                      </View>
                      <Text style={styles.progressText}>
                        {achievement.progress}%
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Goals & Targets */}
        <View style={styles.goalsCard}>
          <Text style={styles.cardTitle}>Weekly Goals</Text>
          <View style={styles.goalsList}>
            <View style={styles.goalItem}>
              <View style={styles.goalInfo}>
                <Text style={styles.goalTitle}>Delivery Rate</Text>
                <Text style={styles.goalTarget}>Target: 95%</Text>
              </View>
              <View style={styles.goalProgress}>
                <Text
                  style={[
                    styles.goalValue,
                    { color: getPerformanceColor(metrics.deliveryRate, 95) },
                  ]}
                >
                  {metrics.deliveryRate}%
                </Text>
                <Text style={styles.goalStatus}>
                  {metrics.deliveryRate >= 95 ? "✅ Met" : "⏳ In Progress"}
                </Text>
              </View>
            </View>

            <View style={styles.goalItem}>
              <View style={styles.goalInfo}>
                <Text style={styles.goalTitle}>Customer Rating</Text>
                <Text style={styles.goalTarget}>Target: 4.5+</Text>
              </View>
              <View style={styles.goalProgress}>
                <Text
                  style={[
                    styles.goalValue,
                    {
                      color: getPerformanceColor(
                        metrics.customerSatisfaction * 20,
                        90,
                      ),
                    },
                  ]}
                >
                  {metrics.customerSatisfaction}
                </Text>
                <Text style={styles.goalStatus}>
                  {metrics.customerSatisfaction >= 4.5
                    ? "✅ Met"
                    : "⏳ In Progress"}
                </Text>
              </View>
            </View>

            <View style={styles.goalItem}>
              <View style={styles.goalInfo}>
                <Text style={styles.goalTitle}>Fuel Efficiency</Text>
                <Text style={styles.goalTarget}>Target: 8+ MPG</Text>
              </View>
              <View style={styles.goalProgress}>
                <Text
                  style={[
                    styles.goalValue,
                    { color: getPerformanceColor(metrics.fuelEfficiency, 8) },
                  ]}
                >
                  {metrics.fuelEfficiency}
                </Text>
                <Text style={styles.goalStatus}>
                  {metrics.fuelEfficiency >= 8 ? "✅ Met" : "⏳ In Progress"}
                </Text>
              </View>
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  overallGrade: {
    alignItems: "center",
    backgroundColor: "#E8F1FF",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  gradeText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#003F87",
  },
  gradeLabel: {
    fontSize: 12,
    color: "#003F87",
    marginTop: 2,
  },
  periodSelector: {
    flexDirection: "row",
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 12,
    padding: 4,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 8,
  },
  periodButtonActive: {
    backgroundColor: "#003F87",
  },
  periodButtonText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  periodButtonTextActive: {
    color: "#fff",
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 20,
    gap: 12,
  },
  metricCard: {
    width: (width - 52) / 2,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  metricHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  metricLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  trendContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  trendText: {
    fontSize: 12,
    color: "#4CAF50",
    fontWeight: "500",
  },
  progressBar: {
    height: 4,
    backgroundColor: "#e0e0e0",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#4CAF50",
    borderRadius: 2,
  },
  starsContainer: {
    flexDirection: "row",
    gap: 2,
  },
  efficiencyText: {
    fontSize: 12,
    fontWeight: "500",
  },
  summaryCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 20,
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
  summaryGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  summaryItem: {
    alignItems: "center",
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginTop: 8,
  },
  summaryLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  chartCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  chartContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 120,
    paddingHorizontal: 10,
  },
  chartBar: {
    alignItems: "center",
    marginHorizontal: 8,
    width: 40,
  },
  barFill: {
    width: 24,
    borderRadius: 12,
    marginBottom: 8,
  },
  barValue: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  barLabel: {
    fontSize: 10,
    color: "#666",
  },
  achievementsCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  achievementsList: {
    gap: 16,
  },
  achievementItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#f5f5f5",
    gap: 12,
  },
  achievementEarned: {
    backgroundColor: "#E8F5E8",
    borderWidth: 1,
    borderColor: "#4CAF50",
  },
  achievementIcon: {
    fontSize: 24,
  },
  achievementInfo: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  achievementDescription: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  achievementDate: {
    fontSize: 12,
    color: "#4CAF50",
    marginTop: 4,
  },
  achievementProgress: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 8,
  },
  progressBarSmall: {
    flex: 1,
    height: 4,
    backgroundColor: "#e0e0e0",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFillSmall: {
    height: "100%",
    backgroundColor: "#003F87",
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },
  goalsCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  goalsList: {
    gap: 16,
  },
  goalItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  goalInfo: {
    flex: 1,
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  goalTarget: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  goalProgress: {
    alignItems: "flex-end",
  },
  goalValue: {
    fontSize: 18,
    fontWeight: "bold",
  },
  goalStatus: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
});
