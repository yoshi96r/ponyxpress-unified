import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Package,
  Clock,
  MapPin,
  DollarSign,
  Users,
  Target,
  Award,
  AlertTriangle,
} from "lucide-react-native";

interface MetricCard {
  id: string;
  title: string;
  value: string;
  change: number;
  trend: "up" | "down" | "stable";
  icon: any;
  color: string;
}

interface ChartData {
  label: string;
  value: number;
  color: string;
}

const { width } = Dimensions.get("window");

export default function AnalyticsDashboardScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState<
    "day" | "week" | "month" | "year"
  >("week");
  const [metrics, setMetrics] = useState<MetricCard[]>([]);
  const [deliveryData, setDeliveryData] = useState<ChartData[]>([]);
  const [performanceData, setPerformanceData] = useState<ChartData[]>([]);

  useEffect(() => {
    loadAnalyticsData();
  }, [selectedPeriod]);

  const loadAnalyticsData = () => {
    // Mock analytics data
    const mockMetrics: MetricCard[] = [
      {
        id: "1",
        title: "Total Deliveries",
        value: "1,247",
        change: 12.5,
        trend: "up",
        icon: Package,
        color: "#4CAF50",
      },
      {
        id: "2",
        title: "On-Time Rate",
        value: "94.2%",
        change: -2.1,
        trend: "down",
        icon: Clock,
        color: "#2196F3",
      },
      {
        id: "3",
        title: "Miles Driven",
        value: "8,432",
        change: 8.7,
        trend: "up",
        icon: MapPin,
        color: "#FF9800",
      },
      {
        id: "4",
        title: "Fuel Cost",
        value: "$2,156",
        change: -5.3,
        trend: "down",
        icon: DollarSign,
        color: "#9C27B0",
      },
      {
        id: "5",
        title: "Customer Rating",
        value: "4.8/5",
        change: 3.2,
        trend: "up",
        icon: Award,
        color: "#FF5722",
      },
      {
        id: "6",
        title: "Incidents",
        value: "3",
        change: -25.0,
        trend: "down",
        icon: AlertTriangle,
        color: "#F44336",
      },
    ];

    const mockDeliveryData: ChartData[] = [
      { label: "Mon", value: 45, color: "#4CAF50" },
      { label: "Tue", value: 52, color: "#4CAF50" },
      { label: "Wed", value: 38, color: "#4CAF50" },
      { label: "Thu", value: 61, color: "#4CAF50" },
      { label: "Fri", value: 49, color: "#4CAF50" },
      { label: "Sat", value: 33, color: "#4CAF50" },
      { label: "Sun", value: 28, color: "#4CAF50" },
    ];

    const mockPerformanceData: ChartData[] = [
      { label: "Delivered", value: 85, color: "#4CAF50" },
      { label: "Failed", value: 8, color: "#F44336" },
      { label: "Pending", value: 7, color: "#FF9800" },
    ];

    setMetrics(mockMetrics);
    setDeliveryData(mockDeliveryData);
    setPerformanceData(mockPerformanceData);
  };

  const periods = [
    { key: "day", label: "Today" },
    { key: "week", label: "This Week" },
    { key: "month", label: "This Month" },
    { key: "year", label: "This Year" },
  ];

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return TrendingUp;
      case "down":
        return TrendingDown;
      default:
        return BarChart3;
    }
  };

  const getTrendColor = (trend: string, change: number) => {
    if (trend === "up") return change > 0 ? "#4CAF50" : "#F44336";
    if (trend === "down") return change < 0 ? "#4CAF50" : "#F44336";
    return "#666";
  };

  const renderMetricCard = ({ item }: { item: MetricCard }) => {
    const TrendIcon = getTrendIcon(item.trend);
    const trendColor = getTrendColor(item.trend, item.change);

    return (
      <View style={styles.metricCard}>
        <View style={styles.metricHeader}>
          <View style={[styles.metricIcon, { backgroundColor: item.color }]}>
            <item.icon size={20} color="#fff" />
          </View>
          <View style={styles.trendContainer}>
            <TrendIcon size={16} color={trendColor} />
            <Text style={[styles.trendText, { color: trendColor }]}>
              {Math.abs(item.change)}%
            </Text>
          </View>
        </View>
        <Text style={styles.metricValue}>{item.value}</Text>
        <Text style={styles.metricTitle}>{item.title}</Text>
      </View>
    );
  };

  const renderBarChart = (data: ChartData[], title: string) => {
    const maxValue = Math.max(...data.map((d) => d.value));

    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>{title}</Text>
        <View style={styles.barChart}>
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
              <Text style={styles.barValue}>{item.value}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderPieChart = (data: ChartData[], title: string) => {
    const total = data.reduce((sum, item) => sum + item.value, 0);

    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>{title}</Text>
        <View style={styles.pieChartContainer}>
          <View style={styles.pieChart}>
            {data.map((item, index) => {
              const percentage = (item.value / total) * 100;
              return (
                <View key={index} style={styles.pieSlice}>
                  <View
                    style={[
                      styles.pieSegment,
                      {
                        backgroundColor: item.color,
                        width: `${percentage}%`,
                      },
                    ]}
                  />
                </View>
              );
            })}
          </View>
          <View style={styles.pieLegend}>
            {data.map((item, index) => (
              <View key={index} style={styles.legendItem}>
                <View
                  style={[styles.legendColor, { backgroundColor: item.color }]}
                />
                <Text style={styles.legendText}>
                  {item.label}: {item.value}%
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Analytics Dashboard</Text>
        <View style={styles.periodSelector}>
          {periods.map((period) => (
            <TouchableOpacity
              key={period.key}
              style={[
                styles.periodButton,
                selectedPeriod === period.key && styles.periodButtonActive,
              ]}
              onPress={() => setSelectedPeriod(period.key as any)}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  selectedPeriod === period.key &&
                    styles.periodButtonTextActive,
                ]}
              >
                {period.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Metrics Grid */}
        <View style={styles.metricsSection}>
          <FlatList
            data={metrics}
            renderItem={renderMetricCard}
            keyExtractor={(item) => item.id}
            numColumns={2}
            scrollEnabled={false}
            contentContainerStyle={styles.metricsGrid}
            columnWrapperStyle={styles.metricsRow}
          />
        </View>

        {/* Charts Section */}
        <View style={styles.chartsSection}>
          {renderBarChart(deliveryData, "Daily Deliveries")}
          {renderPieChart(performanceData, "Delivery Performance")}
        </View>

        {/* Insights Section */}
        <View style={styles.insightsSection}>
          <Text style={styles.sectionTitle}>Key Insights</Text>

          <View style={styles.insightCard}>
            <View style={styles.insightIcon}>
              <TrendingUp size={20} color="#4CAF50" />
            </View>
            <View style={styles.insightContent}>
              <Text style={styles.insightTitle}>Delivery Performance Up</Text>
              <Text style={styles.insightDescription}>
                Your delivery rate has improved by 12.5% compared to last week.
                Keep up the great work!
              </Text>
            </View>
          </View>

          <View style={styles.insightCard}>
            <View style={styles.insightIcon}>
              <Target size={20} color="#FF9800" />
            </View>
            <View style={styles.insightContent}>
              <Text style={styles.insightTitle}>
                On-Time Rate Needs Attention
              </Text>
              <Text style={styles.insightDescription}>
                Your on-time delivery rate dropped by 2.1%. Consider optimizing
                your route planning.
              </Text>
            </View>
          </View>

          <View style={styles.insightCard}>
            <View style={styles.insightIcon}>
              <DollarSign size={20} color="#9C27B0" />
            </View>
            <View style={styles.insightContent}>
              <Text style={styles.insightTitle}>Fuel Efficiency Improved</Text>
              <Text style={styles.insightDescription}>
                You saved 5.3% on fuel costs this week through efficient driving
                and route optimization.
              </Text>
            </View>
          </View>
        </View>

        {/* Goals Section */}
        <View style={styles.goalsSection}>
          <Text style={styles.sectionTitle}>Weekly Goals</Text>

          <View style={styles.goalItem}>
            <View style={styles.goalInfo}>
              <Package size={16} color="#4CAF50" />
              <Text style={styles.goalTitle}>Complete 300 Deliveries</Text>
            </View>
            <View style={styles.goalProgress}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: "83%" }]} />
              </View>
              <Text style={styles.progressText}>249/300</Text>
            </View>
          </View>

          <View style={styles.goalItem}>
            <View style={styles.goalInfo}>
              <Clock size={16} color="#2196F3" />
              <Text style={styles.goalTitle}>Maintain 95% On-Time Rate</Text>
            </View>
            <View style={styles.goalProgress}>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    { width: "94%", backgroundColor: "#FF9800" },
                  ]}
                />
              </View>
              <Text style={styles.progressText}>94.2%</Text>
            </View>
          </View>

          <View style={styles.goalItem}>
            <View style={styles.goalInfo}>
              <Award size={16} color="#FF5722" />
              <Text style={styles.goalTitle}>Achieve 4.9 Customer Rating</Text>
            </View>
            <View style={styles.goalProgress}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: "96%" }]} />
              </View>
              <Text style={styles.progressText}>4.8/5</Text>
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
  header: {
    backgroundColor: "#003F87",
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 16,
  },
  periodSelector: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.1)",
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
    backgroundColor: "#fff",
  },
  periodButtonText: {
    fontSize: 12,
    color: "#B3D9FF",
    fontWeight: "500",
  },
  periodButtonTextActive: {
    color: "#003F87",
  },
  metricsSection: {
    padding: 20,
  },
  metricsGrid: {
    gap: 16,
  },
  metricsRow: {
    justifyContent: "space-between",
  },
  metricCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    width: (width - 56) / 2,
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
    fontSize: 14,
    color: "#666",
  },
  chartsSection: {
    paddingHorizontal: 20,
    gap: 20,
  },
  chartContainer: {
    backgroundColor: "#fff",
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
    color: "#333",
    marginBottom: 16,
  },
  barChart: {
    flexDirection: "row",
    justifyContent: "space-between",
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
    width: 20,
    borderRadius: 4,
  },
  barLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 2,
  },
  barValue: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#333",
  },
  pieChartContainer: {
    alignItems: "center",
  },
  pieChart: {
    flexDirection: "row",
    width: 200,
    height: 20,
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 20,
  },
  pieSlice: {
    height: "100%",
  },
  pieSegment: {
    height: "100%",
  },
  pieLegend: {
    gap: 8,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 14,
    color: "#666",
  },
  insightsSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  insightCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    gap: 12,
  },
  insightIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  insightDescription: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  goalsSection: {
    padding: 20,
    paddingTop: 0,
  },
  goalItem: {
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
  goalInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  goalProgress: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: "#E0E0E0",
    borderRadius: 4,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#4CAF50",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    minWidth: 60,
    textAlign: "right",
  },
});
