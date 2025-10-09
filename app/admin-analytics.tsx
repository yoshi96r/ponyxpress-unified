import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Dimensions,
} from "react-native";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  Package,
  Clock,
  MapPin,
  DollarSign,
  Truck,
  AlertTriangle,
  CheckCircle,
  Calendar,
  Filter,
} from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

interface AnalyticsData {
  deliveryRate: number;
  avgDeliveryTime: number;
  customerSatisfaction: number;
  fuelEfficiency: number;
  onTimeDeliveries: number;
  totalRevenue: number;
  activeDrivers: number;
  packagesDelivered: number;
}

interface ChartData {
  label: string;
  value: number;
  color: string;
}

export default function AdminAnalyticsScreen() {
  const insets = useSafeAreaInsets();
  const [timeRange, setTimeRange] = useState<"day" | "week" | "month">("day");
  const [showComparison, setShowComparison] = useState(true);

  const [analytics] = useState<AnalyticsData>({
    deliveryRate: 94.2,
    avgDeliveryTime: 2.4,
    customerSatisfaction: 4.6,
    fuelEfficiency: 87.3,
    onTimeDeliveries: 89.7,
    totalRevenue: 12400,
    activeDrivers: 156,
    packagesDelivered: 2847,
  });

  const deliveryTrends: ChartData[] = [
    { label: "Mon", value: 85, color: "#4CAF50" },
    { label: "Tue", value: 92, color: "#4CAF50" },
    { label: "Wed", value: 78, color: "#FF9800" },
    { label: "Thu", value: 96, color: "#4CAF50" },
    { label: "Fri", value: 88, color: "#4CAF50" },
    { label: "Sat", value: 94, color: "#4CAF50" },
    { label: "Sun", value: 91, color: "#4CAF50" },
  ];

  const performanceMetrics = [
    {
      title: "Delivery Success Rate",
      value: analytics.deliveryRate,
      unit: "%",
      trend: 2.3,
      icon: CheckCircle,
      color: "#4CAF50",
    },
    {
      title: "Avg Delivery Time",
      value: analytics.avgDeliveryTime,
      unit: "hrs",
      trend: -0.2,
      icon: Clock,
      color: "#2196F3",
    },
    {
      title: "Customer Satisfaction",
      value: analytics.customerSatisfaction,
      unit: "/5",
      trend: 0.1,
      icon: Users,
      color: "#FF9800",
    },
    {
      title: "Fuel Efficiency",
      value: analytics.fuelEfficiency,
      unit: "%",
      trend: 1.5,
      icon: Truck,
      color: "#9C27B0",
    },
  ];

  const revenueData: ChartData[] = [
    { label: "Week 1", value: 45000, color: "#003F87" },
    { label: "Week 2", value: 52000, color: "#003F87" },
    { label: "Week 3", value: 48000, color: "#003F87" },
    { label: "Week 4", value: 58000, color: "#003F87" },
  ];

  const renderBarChart = (data: ChartData[], title: string) => {
    const maxValue = Math.max(...data.map((d) => d.value));

    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>{title}</Text>
        <View style={styles.chart}>
          {data.map((item, index) => (
            <View key={index} style={styles.barContainer}>
              <View style={styles.barWrapper}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: (item.value / maxValue) * 120,
                      backgroundColor: item.color,
                    },
                  ]}
                />
              </View>
              <Text style={styles.barLabel}>{item.label}</Text>
              <Text style={styles.barValue}>
                {title.includes("Revenue")
                  ? `$${(item.value / 1000).toFixed(0)}K`
                  : `${item.value}%`}
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Analytics Dashboard</Text>
        <Text style={styles.headerSubtitle}>
          Performance insights and metrics
        </Text>
      </View>

      <View style={styles.filtersContainer}>
        <View style={styles.timeRangeContainer}>
          {(["day", "week", "month"] as const).map((range) => (
            <TouchableOpacity
              key={range}
              style={[
                styles.timeRangeButton,
                timeRange === range && styles.timeRangeButtonActive,
              ]}
              onPress={() => setTimeRange(range)}
            >
              <Text
                style={[
                  styles.timeRangeText,
                  timeRange === range && styles.timeRangeTextActive,
                ]}
              >
                {range.charAt(0).toUpperCase() + range.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.filterRow}>
          <Text style={styles.filterLabel}>Show Comparison</Text>
          <Switch
            value={showComparison}
            onValueChange={setShowComparison}
            trackColor={{ false: "#E0E0E0", true: "#003F87" }}
            thumbColor={showComparison ? "#fff" : "#f4f3f4"}
          />
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Key Metrics */}
        <View style={styles.metricsGrid}>
          {performanceMetrics.map((metric, index) => {
            const IconComponent = metric.icon;
            const isPositiveTrend = metric.trend > 0;

            return (
              <View key={index} style={styles.metricCard}>
                <View style={styles.metricHeader}>
                  <View
                    style={[
                      styles.metricIcon,
                      { backgroundColor: `${metric.color}20` },
                    ]}
                  >
                    <IconComponent size={20} color={metric.color} />
                  </View>
                  <View style={styles.trendContainer}>
                    {isPositiveTrend ? (
                      <TrendingUp size={16} color="#4CAF50" />
                    ) : (
                      <TrendingDown size={16} color="#F44336" />
                    )}
                    <Text
                      style={[
                        styles.trendText,
                        { color: isPositiveTrend ? "#4CAF50" : "#F44336" },
                      ]}
                    >
                      {Math.abs(metric.trend)}
                    </Text>
                  </View>
                </View>

                <Text style={styles.metricValue}>
                  {metric.value}
                  {metric.unit}
                </Text>
                <Text style={styles.metricTitle}>{metric.title}</Text>
              </View>
            );
          })}
        </View>

        {/* Charts */}
        {renderBarChart(deliveryTrends, "Daily Delivery Performance")}
        {renderBarChart(revenueData, "Weekly Revenue Trends")}

        {/* Detailed Stats */}
        <View style={styles.detailedStatsContainer}>
          <Text style={styles.sectionTitle}>Detailed Statistics</Text>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Package size={24} color="#4CAF50" />
              <Text style={styles.statValue}>
                {analytics.packagesDelivered.toLocaleString()}
              </Text>
              <Text style={styles.statLabel}>Packages Delivered</Text>
              {showComparison && (
                <Text style={styles.comparisonText}>
                  +12% vs last {timeRange}
                </Text>
              )}
            </View>

            <View style={styles.statCard}>
              <Users size={24} color="#2196F3" />
              <Text style={styles.statValue}>{analytics.activeDrivers}</Text>
              <Text style={styles.statLabel}>Active Drivers</Text>
              {showComparison && (
                <Text style={styles.comparisonText}>
                  +3% vs last {timeRange}
                </Text>
              )}
            </View>

            <View style={styles.statCard}>
              <DollarSign size={24} color="#FF9800" />
              <Text style={styles.statValue}>
                ${(analytics.totalRevenue / 1000).toFixed(1)}K
              </Text>
              <Text style={styles.statLabel}>Total Revenue</Text>
              {showComparison && (
                <Text style={styles.comparisonText}>
                  +8% vs last {timeRange}
                </Text>
              )}
            </View>

            <View style={styles.statCard}>
              <Clock size={24} color="#9C27B0" />
              <Text style={styles.statValue}>
                {analytics.onTimeDeliveries}%
              </Text>
              <Text style={styles.statLabel}>On-Time Deliveries</Text>
              {showComparison && (
                <Text style={styles.comparisonText}>
                  +5% vs last {timeRange}
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Performance Insights */}
        <View style={styles.insightsContainer}>
          <Text style={styles.sectionTitle}>Performance Insights</Text>

          <View style={styles.insightCard}>
            <View style={styles.insightHeader}>
              <TrendingUp size={20} color="#4CAF50" />
              <Text style={styles.insightTitle}>Delivery Efficiency Up</Text>
            </View>
            <Text style={styles.insightText}>
              Average delivery time has decreased by 12 minutes compared to last
              month, indicating improved route optimization and driver
              performance.
            </Text>
          </View>

          <View style={styles.insightCard}>
            <View style={styles.insightHeader}>
              <AlertTriangle size={20} color="#FF9800" />
              <Text style={styles.insightTitle}>Peak Hour Congestion</Text>
            </View>
            <Text style={styles.insightText}>
              Deliveries between 2-4 PM show 15% longer completion times.
              Consider redistributing routes to avoid peak traffic hours.
            </Text>
          </View>

          <View style={styles.insightCard}>
            <View style={styles.insightHeader}>
              <CheckCircle size={20} color="#4CAF50" />
              <Text style={styles.insightTitle}>
                Customer Satisfaction High
              </Text>
            </View>
            <Text style={styles.insightText}>
              Customer satisfaction scores have improved by 0.3 points this
              month, with 94% of customers rating their delivery experience as
              excellent.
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
  header: {
    paddingHorizontal: 20,
    paddingVertical: 20,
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
  filtersContainer: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  timeRangeContainer: {
    flexDirection: "row",
    marginBottom: 16,
  },
  timeRangeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    marginRight: 8,
  },
  timeRangeButtonActive: {
    backgroundColor: "#003F87",
  },
  timeRangeText: {
    fontSize: 14,
    color: "#666",
  },
  timeRangeTextActive: {
    color: "#fff",
  },
  filterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  filterLabel: {
    fontSize: 16,
    color: "#333",
  },
  content: {
    flex: 1,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 12,
  },
  metricCard: {
    width: "48%",
    backgroundColor: "#fff",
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
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  trendContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  trendText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  metricValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  metricTitle: {
    fontSize: 12,
    color: "#666",
  },
  chartContainer: {
    backgroundColor: "#fff",
    margin: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 20,
  },
  chart: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
    height: 160,
  },
  barContainer: {
    alignItems: "center",
    flex: 1,
  },
  barWrapper: {
    height: 120,
    justifyContent: "flex-end",
    marginBottom: 8,
  },
  bar: {
    width: 24,
    borderRadius: 4,
  },
  barLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 2,
  },
  barValue: {
    fontSize: 10,
    color: "#999",
  },
  detailedStatsContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statCard: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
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
    textAlign: "center",
  },
  comparisonText: {
    fontSize: 11,
    color: "#4CAF50",
    marginTop: 4,
    fontWeight: "500",
  },
  insightsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  insightCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  insightHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 8,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  insightText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
});
