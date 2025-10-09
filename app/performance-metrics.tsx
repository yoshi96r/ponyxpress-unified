import React, { useState, useEffect } from "react";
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
  BarChart3,
  TrendingUp,
  Clock,
  Package,
  MapPin,
  Award,
  Target,
  Calendar,
} from "lucide-react-native";
import { useStorage } from "@/providers/StorageProvider";

interface PerformanceMetrics {
  deliveriesCompleted: number;
  deliverySuccess: number;
  averageDeliveryTime: number;
  packagesPerHour: number;
  fuelEfficiency: number;
  customerRating: number;
  onTimeDeliveries: number;
  totalMiles: number;
  workingHours: number;
  breakTime: number;
}

interface DailyStats {
  date: string;
  deliveries: number;
  miles: number;
  hours: number;
  rating: number;
}

const { width } = Dimensions.get("window");

export default function PerformanceMetricsScreen() {
  const { getItem, setItem } = useStorage();
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [weeklyStats, setWeeklyStats] = useState<DailyStats[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<
    "today" | "week" | "month"
  >("today");

  useEffect(() => {
    loadPerformanceData();
  }, []);

  const loadPerformanceData = async () => {
    try {
      const metricsData = await getItem("performance_metrics");
      if (metricsData) {
        setMetrics(JSON.parse(metricsData));
      } else {
        const mockMetrics = generateMockMetrics();
        setMetrics(mockMetrics);
        await setItem("performance_metrics", JSON.stringify(mockMetrics));
      }

      const weeklyData = await getItem("weekly_stats");
      if (weeklyData) {
        setWeeklyStats(JSON.parse(weeklyData));
      } else {
        const mockWeekly = generateMockWeeklyStats();
        setWeeklyStats(mockWeekly);
        await setItem("weekly_stats", JSON.stringify(mockWeekly));
      }
    } catch (error) {
      console.error("Failed to load performance data:", error);
    }
  };

  const generateMockMetrics = (): PerformanceMetrics => ({
    deliveriesCompleted: 47,
    deliverySuccess: 94.5,
    averageDeliveryTime: 3.2,
    packagesPerHour: 12.5,
    fuelEfficiency: 8.2,
    customerRating: 4.7,
    onTimeDeliveries: 89.2,
    totalMiles: 156,
    workingHours: 8.5,
    breakTime: 1.2,
  });

  const generateMockWeeklyStats = (): DailyStats[] => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    return days.map((day, index) => ({
      date: day,
      deliveries: Math.floor(Math.random() * 20) + 30,
      miles: Math.floor(Math.random() * 50) + 100,
      hours: Math.floor(Math.random() * 2) + 7,
      rating: Math.random() * 1 + 4,
    }));
  };

  const getPerformanceColor = (value: number, threshold: number) => {
    if (value >= threshold) return "#28A745";
    if (value >= threshold * 0.8) return "#FFC107";
    return "#DC3545";
  };

  const renderMetricCard = (
    title: string,
    value: string | number,
    unit: string,
    icon: React.ReactNode,
    trend?: number,
    threshold?: number,
  ) => {
    const numValue = typeof value === "string" ? parseFloat(value) : value;
    const color = threshold
      ? getPerformanceColor(numValue, threshold)
      : "#003F87";

    return (
      <View style={styles.metricCard}>
        <View style={styles.metricHeader}>
          <View style={styles.metricIcon}>{icon}</View>
          {trend !== undefined && (
            <View
              style={[
                styles.trendIndicator,
                { backgroundColor: trend >= 0 ? "#28A745" : "#DC3545" },
              ]}
            >
              <TrendingUp size={12} color="#fff" />
              <Text style={styles.trendText}>{Math.abs(trend)}%</Text>
            </View>
          )}
        </View>
        <Text style={[styles.metricValue, { color }]}>
          {typeof value === "number" ? value.toFixed(1) : value}
        </Text>
        <Text style={styles.metricUnit}>{unit}</Text>
        <Text style={styles.metricTitle}>{title}</Text>
      </View>
    );
  };

  const renderChart = () => {
    const maxDeliveries = Math.max(...weeklyStats.map((s) => s.deliveries));

    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Weekly Deliveries</Text>
        <View style={styles.chart}>
          {weeklyStats.map((stat, index) => (
            <View key={index} style={styles.chartBar}>
              <View
                style={[
                  styles.bar,
                  {
                    height: (stat.deliveries / maxDeliveries) * 100,
                    backgroundColor: "#003F87",
                  },
                ]}
              />
              <Text style={styles.barValue}>{stat.deliveries}</Text>
              <Text style={styles.barLabel}>{stat.date}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderGoals = () => (
    <View style={styles.goalsContainer}>
      <Text style={styles.sectionTitle}>Performance Goals</Text>

      <View style={styles.goalItem}>
        <View style={styles.goalHeader}>
          <Target size={20} color="#003F87" />
          <Text style={styles.goalTitle}>Daily Deliveries</Text>
          <Text style={styles.goalProgress}>47/50</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: "94%" }]} />
        </View>
      </View>

      <View style={styles.goalItem}>
        <View style={styles.goalHeader}>
          <Clock size={20} color="#003F87" />
          <Text style={styles.goalTitle}>On-Time Delivery</Text>
          <Text style={styles.goalProgress}>89.2%</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: "89.2%" }]} />
        </View>
      </View>

      <View style={styles.goalItem}>
        <View style={styles.goalHeader}>
          <Award size={20} color="#003F87" />
          <Text style={styles.goalTitle}>Customer Rating</Text>
          <Text style={styles.goalProgress}>4.7/5.0</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: "94%" }]} />
        </View>
      </View>
    </View>
  );

  if (!metrics) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading performance data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Period Selector */}
      <View style={styles.periodSelector}>
        {(["today", "week", "month"] as const).map((period) => (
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

      <ScrollView style={styles.content}>
        {/* Key Metrics Grid */}
        <View style={styles.metricsGrid}>
          {renderMetricCard(
            "Deliveries Completed",
            metrics.deliveriesCompleted,
            "packages",
            <Package size={20} color="#003F87" />,
            5.2,
            45,
          )}

          {renderMetricCard(
            "Success Rate",
            metrics.deliverySuccess,
            "%",
            <Target size={20} color="#003F87" />,
            2.1,
            90,
          )}

          {renderMetricCard(
            "Avg Delivery Time",
            metrics.averageDeliveryTime,
            "min",
            <Clock size={20} color="#003F87" />,
            -8.5,
            4,
          )}

          {renderMetricCard(
            "Packages/Hour",
            metrics.packagesPerHour,
            "pkg/hr",
            <BarChart3 size={20} color="#003F87" />,
            12.3,
            10,
          )}

          {renderMetricCard(
            "Miles Driven",
            metrics.totalMiles,
            "miles",
            <MapPin size={20} color="#003F87" />,
            -3.2,
          )}

          {renderMetricCard(
            "Customer Rating",
            metrics.customerRating,
            "/5.0",
            <Award size={20} color="#003F87" />,
            1.8,
            4.5,
          )}
        </View>

        {/* Chart */}
        {renderChart()}

        {/* Goals */}
        {renderGoals()}

        {/* Additional Stats */}
        <View style={styles.additionalStats}>
          <Text style={styles.sectionTitle}>Additional Metrics</Text>

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Fuel Efficiency</Text>
            <Text style={styles.statValue}>{metrics.fuelEfficiency} MPG</Text>
          </View>

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Working Hours</Text>
            <Text style={styles.statValue}>{metrics.workingHours} hrs</Text>
          </View>

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Break Time</Text>
            <Text style={styles.statValue}>{metrics.breakTime} hrs</Text>
          </View>

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>On-Time Deliveries</Text>
            <Text style={styles.statValue}>{metrics.onTimeDeliveries}%</Text>
          </View>
        </View>

        {/* Performance Tips */}
        <View style={styles.tipsContainer}>
          <Text style={styles.sectionTitle}>Performance Tips</Text>

          <View style={styles.tipItem}>
            <Text style={styles.tipTitle}>🎯 Improve Delivery Speed</Text>
            <Text style={styles.tipText}>
              Plan your route efficiently and use GPS optimization to reduce
              travel time between stops.
            </Text>
          </View>

          <View style={styles.tipItem}>
            <Text style={styles.tipTitle}>⭐ Boost Customer Rating</Text>
            <Text style={styles.tipText}>
              Always ring the doorbell, handle packages carefully, and follow
              special delivery instructions.
            </Text>
          </View>

          <View style={styles.tipItem}>
            <Text style={styles.tipTitle}>⏰ Increase On-Time Rate</Text>
            <Text style={styles.tipText}>
              Start early, account for traffic patterns, and communicate
              proactively with customers.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  periodSelector: {
    flexDirection: "row",
    backgroundColor: "#fff",
    margin: 16,
    borderRadius: 8,
    padding: 4,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 6,
  },
  periodButtonActive: {
    backgroundColor: "#003F87",
  },
  periodButtonText: {
    fontSize: 14,
    color: "#666",
  },
  periodButtonTextActive: {
    color: "#fff",
    fontWeight: "600",
  },
  content: {
    flex: 1,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 8,
    gap: 8,
  },
  metricCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    width: (width - 40) / 2,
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
    padding: 8,
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
  },
  trendIndicator: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 12,
    gap: 2,
  },
  trendText: {
    fontSize: 10,
    color: "#fff",
    fontWeight: "bold",
  },
  metricValue: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 4,
  },
  metricUnit: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  metricTitle: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
  },
  chartContainer: {
    backgroundColor: "#fff",
    margin: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#003F87",
    marginBottom: 20,
  },
  chart: {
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
    backgroundColor: "#003F87",
    borderRadius: 2,
    marginBottom: 8,
  },
  barValue: {
    fontSize: 12,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  barLabel: {
    fontSize: 10,
    color: "#666",
  },
  goalsContainer: {
    backgroundColor: "#fff",
    margin: 16,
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
    color: "#003F87",
    marginBottom: 16,
  },
  goalItem: {
    marginBottom: 20,
  },
  goalHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  goalTitle: {
    flex: 1,
    fontSize: 16,
    color: "#333",
    marginLeft: 12,
  },
  goalProgress: {
    fontSize: 14,
    fontWeight: "600",
    color: "#003F87",
  },
  progressBar: {
    height: 6,
    backgroundColor: "#e9ecef",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#003F87",
    borderRadius: 3,
  },
  additionalStats: {
    backgroundColor: "#fff",
    margin: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f8f9fa",
  },
  statLabel: {
    fontSize: 16,
    color: "#333",
  },
  statValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#003F87",
  },
  tipsContainer: {
    backgroundColor: "#fff",
    margin: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tipItem: {
    marginBottom: 16,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#003F87",
    marginBottom: 8,
  },
  tipText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
});
