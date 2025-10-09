import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import {
  TrendingUp,
  TrendingDown,
  Package,
  Clock,
  MapPin,
  Award,
  BarChart3,
  Target,
} from "lucide-react-native";
import { useAnalytics } from "@/providers/AnalyticsProvider";
import { useAuth } from "@/providers/AuthProvider";

interface MetricCardProps {
  title: string;
  value: string;
  subtitle: string;
  trend?: number;
  icon: React.ReactNode;
  color: [string, string];
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  trend,
  icon,
  color,
}) => (
  <View style={styles.metricCard}>
    <LinearGradient colors={color} style={styles.metricGradient}>
      <View style={styles.metricHeader}>
        <View style={styles.metricIcon}>
          <Text>{icon}</Text>
        </View>
        {trend !== undefined && (
          <View style={styles.trendContainer}>
            {trend > 0 ? (
              <TrendingUp size={16} color="#10B981" />
            ) : (
              <TrendingDown size={16} color="#EF4444" />
            )}
            <Text
              style={[
                styles.trendText,
                { color: trend > 0 ? "#10B981" : "#EF4444" },
              ]}
            >
              {Math.abs(trend).toFixed(1)}%
            </Text>
          </View>
        )}
      </View>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricTitle}>{title}</Text>
      <Text style={styles.metricSubtitle}>{subtitle}</Text>
    </LinearGradient>
  </View>
);

export default function PerformanceDashboard() {
  const { width: screenWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const {
    metrics,
    dailyStats,
    isTracking,
    startTracking,
    stopTracking,
    generateDailyReport,
    getWeeklyTrends,
  } = useAnalytics();

  const [weeklyTrends, setWeeklyTrends] = useState({
    deliveryTrend: 0,
    efficiencyTrend: 0,
    ratingTrend: 0,
  });

  useEffect(() => {
    const trends = getWeeklyTrends();
    setWeeklyTrends(trends);
  }, [dailyStats, getWeeklyTrends]);

  const handleGenerateReport = async () => {
    try {
      const report = await generateDailyReport();
      console.log("Daily Report Generated:", {
        deliveries: report.deliveries,
        timeOnRoute: report.timeOnRoute.toFixed(1),
        rating: report.customerRating,
      });
    } catch (error) {
      console.error("Failed to generate report:", error);
    }
  };

  const getPerformanceLevel = (
    score: number,
  ): { level: string; color: string } => {
    if (score >= 90) return { level: "Excellent", color: "#10B981" };
    if (score >= 80) return { level: "Good", color: "#F59E0B" };
    if (score >= 70) return { level: "Average", color: "#EF4444" };
    return { level: "Needs Improvement", color: "#DC2626" };
  };

  const performanceLevel = getPerformanceLevel(metrics.routeEfficiency);

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Performance Dashboard</Text>
        <Text style={styles.headerSubtitle}>
          Welcome back, {user?.name || "Driver"}
        </Text>
      </View>

      {/* Tracking Status */}
      <View style={styles.trackingCard}>
        <View style={styles.trackingHeader}>
          <View
            style={[
              styles.trackingIndicator,
              { backgroundColor: isTracking ? "#10B981" : "#6B7280" },
            ]}
          />
          <Text style={styles.trackingStatus}>
            {isTracking ? "Currently Tracking" : "Tracking Stopped"}
          </Text>
        </View>
        <TouchableOpacity
          style={[
            styles.trackingButton,
            { backgroundColor: isTracking ? "#EF4444" : "#10B981" },
          ]}
          onPress={isTracking ? stopTracking : startTracking}
        >
          <Text style={styles.trackingButtonText}>
            {isTracking ? "Stop Tracking" : "Start Tracking"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Performance Overview */}
      <View style={styles.overviewCard}>
        <Text style={styles.sectionTitle}>Today&apos;s Performance</Text>
        <View style={styles.performanceHeader}>
          <Award size={24} color={performanceLevel.color} />
          <Text
            style={[styles.performanceLevel, { color: performanceLevel.color }]}
          >
            {performanceLevel.level}
          </Text>
        </View>
        <Text style={styles.performanceScore}>
          {metrics.routeEfficiency.toFixed(1)}% Efficiency
        </Text>
      </View>

      {/* Metrics Grid */}
      <View style={styles.metricsGrid}>
        <MetricCard
          title="Deliveries"
          value={metrics.totalDeliveries.toString()}
          subtitle="packages delivered"
          trend={weeklyTrends.deliveryTrend}
          icon={<Package size={24} color="#fff" />}
          color={["#3B82F6", "#1D4ED8"]}
        />

        <MetricCard
          title="Avg Time"
          value={`${(metrics.averageDeliveryTime / 60).toFixed(1)}m`}
          subtitle="per delivery"
          icon={<Clock size={24} color="#fff" />}
          color={["#10B981", "#059669"]}
        />

        <MetricCard
          title="Packages/Hour"
          value={metrics.packagesPerHour.toFixed(1)}
          subtitle="delivery rate"
          trend={weeklyTrends.efficiencyTrend}
          icon={<TrendingUp size={24} color="#fff" />}
          color={["#F59E0B", "#D97706"]}
        />

        <MetricCard
          title="On-Time Rate"
          value={`${metrics.onTimeDeliveryRate.toFixed(1)}%`}
          subtitle="delivery accuracy"
          trend={weeklyTrends.ratingTrend}
          icon={<Target size={24} color="#fff" />}
          color={["#8B5CF6", "#7C3AED"]}
        />
      </View>

      {/* Weekly Stats Chart */}
      <View style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <BarChart3 size={20} color="#374151" />
          <Text style={styles.chartTitle}>Weekly Performance</Text>
        </View>
        <View style={styles.chartContainer}>
          {dailyStats.slice(-7).map((stat, index) => (
            <View key={stat.date} style={styles.chartBar}>
              <View
                style={[
                  styles.bar,
                  {
                    height: Math.max(20, (stat.deliveries / 50) * 100),
                    backgroundColor: "#3B82F6",
                  },
                ]}
              />
              <Text style={styles.barLabel}>
                {new Date(stat.date).toLocaleDateString("en", {
                  weekday: "short",
                })}
              </Text>
              <Text style={styles.barValue}>{stat.deliveries}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsCard}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleGenerateReport}
          >
            <BarChart3 size={20} color="#3B82F6" />
            <Text style={styles.actionButtonText}>Generate Report</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <MapPin size={20} color="#10B981" />
            <Text style={styles.actionButtonText}>Route Analysis</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Performance Tips */}
      <View style={styles.tipsCard}>
        <Text style={styles.sectionTitle}>Performance Tips</Text>
        <View style={styles.tipsList}>
          <View style={styles.tip}>
            <View style={styles.tipIcon}>
              <Clock size={16} color="#F59E0B" />
            </View>
            <Text style={styles.tipText}>
              Optimize your route sequence to reduce travel time between stops
            </Text>
          </View>

          <View style={styles.tip}>
            <View style={styles.tipIcon}>
              <Package size={16} color="#10B981" />
            </View>
            <Text style={styles.tipText}>
              Pre-sort packages by delivery sequence before starting your route
            </Text>
          </View>

          <View style={styles.tip}>
            <View style={styles.tipIcon}>
              <Target size={16} color="#8B5CF6" />
            </View>
            <Text style={styles.tipText}>
              Use voice commands to update delivery status while staying focused
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    padding: 20,
    paddingTop: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold" as const,
    color: "#111827",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: "#6B7280",
  },
  trackingCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  trackingHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  trackingIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  trackingStatus: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#374151",
  },
  trackingButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  trackingButtonText: {
    color: "#fff",
    fontWeight: "600" as const,
    fontSize: 14,
  },
  overviewCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold" as const,
    color: "#111827",
    marginBottom: 16,
  },
  performanceHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  performanceLevel: {
    fontSize: 20,
    fontWeight: "bold" as const,
    marginLeft: 8,
  },
  performanceScore: {
    fontSize: 16,
    color: "#6B7280",
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  metricCard: {
    flex: 1,
    marginBottom: 16,
    marginRight: 16,
    minWidth: 150,
  },
  metricGradient: {
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  metricHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  metricIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  trendContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  trendText: {
    fontSize: 12,
    fontWeight: "600" as const,
    marginLeft: 4,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: "bold" as const,
    color: "#fff",
    marginBottom: 4,
  },
  metricTitle: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#fff",
    marginBottom: 2,
  },
  metricSubtitle: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.8)",
  },
  chartCard: {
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
  chartHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#374151",
    marginLeft: 8,
  },
  chartContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 120,
  },
  chartBar: {
    alignItems: "center",
    flex: 1,
  },
  bar: {
    width: 20,
    backgroundColor: "#3B82F6",
    borderRadius: 2,
    marginBottom: 8,
  },
  barLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 2,
  },
  barValue: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: "#374151",
  },
  actionsCard: {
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
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F3F4F6",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#374151",
    marginLeft: 8,
  },
  tipsCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 40,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tipsList: {
    gap: 12,
  },
  tip: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  tipIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
  },
});
