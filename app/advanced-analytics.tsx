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
  TrendingUp,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Clock,
  Fuel,
  MapPin,
  Award,
  AlertTriangle,
} from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const { width } = Dimensions.get("window");

interface AnalyticsData {
  deliveryPerformance: {
    onTimeRate: number;
    averageDeliveryTime: number;
    customerSatisfaction: number;
    packagesPerHour: number;
  };
  fuelEfficiency: {
    mpg: number;
    fuelCost: number;
    co2Emissions: number;
    trend: "up" | "down" | "stable";
  };
  routeOptimization: {
    milesReduced: number;
    timeReduced: number;
    costSavings: number;
    efficiency: number;
  };
  safetyMetrics: {
    safetyScore: number;
    incidents: number;
    trainingCompliance: number;
    violations: number;
  };
  weeklyTrends: {
    day: string;
    deliveries: number;
    efficiency: number;
    satisfaction: number;
  }[];
}

export default function AdvancedAnalyticsScreen() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(
    null,
  );
  const [selectedPeriod, setSelectedPeriod] = useState<
    "week" | "month" | "quarter"
  >("week");
  const [selectedMetric, setSelectedMetric] = useState<
    "performance" | "fuel" | "route" | "safety"
  >("performance");

  useEffect(() => {
    loadAnalyticsData();
  }, [selectedPeriod]);

  const loadAnalyticsData = async () => {
    try {
      const stored = await AsyncStorage.getItem(`analytics-${selectedPeriod}`);
      if (stored) {
        setAnalyticsData(JSON.parse(stored));
      } else {
        // Generate sample data
        const sampleData: AnalyticsData = {
          deliveryPerformance: {
            onTimeRate: 94.5,
            averageDeliveryTime: 12.3,
            customerSatisfaction: 4.7,
            packagesPerHour: 8.2,
          },
          fuelEfficiency: {
            mpg: 8.4,
            fuelCost: 245.67,
            co2Emissions: 2.1,
            trend: "up",
          },
          routeOptimization: {
            milesReduced: 23.4,
            timeReduced: 45,
            costSavings: 156.78,
            efficiency: 87.3,
          },
          safetyMetrics: {
            safetyScore: 96.2,
            incidents: 0,
            trainingCompliance: 100,
            violations: 0,
          },
          weeklyTrends: [
            { day: "Mon", deliveries: 45, efficiency: 85, satisfaction: 4.6 },
            { day: "Tue", deliveries: 52, efficiency: 88, satisfaction: 4.7 },
            { day: "Wed", deliveries: 48, efficiency: 86, satisfaction: 4.5 },
            { day: "Thu", deliveries: 55, efficiency: 92, satisfaction: 4.8 },
            { day: "Fri", deliveries: 49, efficiency: 89, satisfaction: 4.7 },
            { day: "Sat", deliveries: 38, efficiency: 84, satisfaction: 4.6 },
            { day: "Sun", deliveries: 32, efficiency: 82, satisfaction: 4.5 },
          ],
        };
        setAnalyticsData(sampleData);
        await AsyncStorage.setItem(
          `analytics-${selectedPeriod}`,
          JSON.stringify(sampleData),
        );
      }
    } catch (error) {
      console.error("Error loading analytics data:", error);
    }
  };

  const getScoreColor = (
    score: number,
    threshold: { good: number; warning: number },
  ) => {
    if (score >= threshold.good) return "#4CAF50";
    if (score >= threshold.warning) return "#FF9800";
    return "#F44336";
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return <TrendingUp size={16} color="#4CAF50" />;
      case "down":
        return (
          <TrendingUp
            size={16}
            color="#F44336"
            style={{ transform: [{ rotate: "180deg" }] }}
          />
        );
      default:
        return <Activity size={16} color="#FF9800" />;
    }
  };

  const renderChart = (data: number[], labels: string[], color: string) => {
    const maxValue = Math.max(...data);
    const chartHeight = 120;

    return (
      <View style={styles.chartContainer}>
        <View style={styles.chart}>
          {data.map((value, index) => {
            const barHeight = (value / maxValue) * chartHeight;
            return (
              <View key={index} style={styles.barContainer}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: barHeight,
                      backgroundColor: color,
                    },
                  ]}
                />
                <Text style={styles.barLabel}>{labels[index]}</Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  const renderMetricCard = (
    title: string,
    value: string,
    subtitle: string,
    icon: React.ReactNode,
    color: string,
  ) => (
    <View style={styles.metricCard}>
      <View style={styles.metricHeader}>
        <View style={[styles.metricIcon, { backgroundColor: color + "20" }]}>
          {icon}
        </View>
        <View style={styles.metricInfo}>
          <Text style={styles.metricTitle}>{title}</Text>
          <Text style={[styles.metricValue, { color }]}>{value}</Text>
          <Text style={styles.metricSubtitle}>{subtitle}</Text>
        </View>
      </View>
    </View>
  );

  if (!analyticsData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Activity size={48} color="#003F87" />
          <Text style={styles.loadingText}>Loading Analytics...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView>
        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {(["week", "month", "quarter"] as const).map((period) => (
            <TouchableOpacity
              key={period}
              style={[
                styles.periodButton,
                selectedPeriod === period && styles.activePeriodButton,
              ]}
              onPress={() => setSelectedPeriod(period)}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  selectedPeriod === period && styles.activePeriodButtonText,
                ]}
              >
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Key Performance Indicators */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Key Performance Indicators</Text>

          <View style={styles.kpiGrid}>
            {renderMetricCard(
              "On-Time Rate",
              `${analyticsData.deliveryPerformance.onTimeRate}%`,
              "Delivery Performance",
              <Target size={24} color="#4CAF50" />,
              "#4CAF50",
            )}

            {renderMetricCard(
              "Safety Score",
              `${analyticsData.safetyMetrics.safetyScore}%`,
              "Safety Metrics",
              <Award size={24} color="#2196F3" />,
              "#2196F3",
            )}

            {renderMetricCard(
              "Fuel Efficiency",
              `${analyticsData.fuelEfficiency.mpg} MPG`,
              "Environmental Impact",
              <Fuel size={24} color="#FF9800" />,
              "#FF9800",
            )}

            {renderMetricCard(
              "Route Efficiency",
              `${analyticsData.routeOptimization.efficiency}%`,
              "Optimization Score",
              <MapPin size={24} color="#9C27B0" />,
              "#9C27B0",
            )}
          </View>
        </View>

        {/* Metric Selector */}
        <View style={styles.metricSelector}>
          {[
            {
              key: "performance",
              label: "Performance",
              icon: <TrendingUp size={20} color="#003F87" />,
            },
            {
              key: "fuel",
              label: "Fuel",
              icon: <Fuel size={20} color="#003F87" />,
            },
            {
              key: "route",
              label: "Route",
              icon: <MapPin size={20} color="#003F87" />,
            },
            {
              key: "safety",
              label: "Safety",
              icon: <Award size={20} color="#003F87" />,
            },
          ].map((metric) => (
            <TouchableOpacity
              key={metric.key}
              style={[
                styles.metricButton,
                selectedMetric === metric.key && styles.activeMetricButton,
              ]}
              onPress={() => setSelectedMetric(metric.key as any)}
            >
              {metric.icon}
              <Text
                style={[
                  styles.metricButtonText,
                  selectedMetric === metric.key &&
                    styles.activeMetricButtonText,
                ]}
              >
                {metric.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Detailed Analytics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Detailed Analytics</Text>

          {selectedMetric === "performance" && (
            <View style={styles.analyticsCard}>
              <Text style={styles.cardTitle}>Delivery Performance</Text>

              <View style={styles.metricsGrid}>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Average Delivery Time</Text>
                  <Text style={styles.metricNumber}>
                    {analyticsData.deliveryPerformance.averageDeliveryTime} min
                  </Text>
                </View>

                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Customer Satisfaction</Text>
                  <Text style={styles.metricNumber}>
                    {analyticsData.deliveryPerformance.customerSatisfaction}/5.0
                  </Text>
                </View>

                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Packages per Hour</Text>
                  <Text style={styles.metricNumber}>
                    {analyticsData.deliveryPerformance.packagesPerHour}
                  </Text>
                </View>
              </View>

              {renderChart(
                analyticsData.weeklyTrends.map((d) => d.deliveries),
                analyticsData.weeklyTrends.map((d) => d.day),
                "#4CAF50",
              )}
            </View>
          )}

          {selectedMetric === "fuel" && (
            <View style={styles.analyticsCard}>
              <Text style={styles.cardTitle}>Fuel Efficiency</Text>

              <View style={styles.metricsGrid}>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Fuel Cost</Text>
                  <Text style={styles.metricNumber}>
                    ${analyticsData.fuelEfficiency.fuelCost}
                  </Text>
                </View>

                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>CO2 Emissions</Text>
                  <Text style={styles.metricNumber}>
                    {analyticsData.fuelEfficiency.co2Emissions} tons
                  </Text>
                </View>

                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Trend</Text>
                  <View style={styles.trendContainer}>
                    {getTrendIcon(analyticsData.fuelEfficiency.trend)}
                    <Text style={styles.trendText}>
                      {analyticsData.fuelEfficiency.trend}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {selectedMetric === "route" && (
            <View style={styles.analyticsCard}>
              <Text style={styles.cardTitle}>Route Optimization</Text>

              <View style={styles.metricsGrid}>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Miles Reduced</Text>
                  <Text style={styles.metricNumber}>
                    {analyticsData.routeOptimization.milesReduced}
                  </Text>
                </View>

                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Time Saved</Text>
                  <Text style={styles.metricNumber}>
                    {analyticsData.routeOptimization.timeReduced} min
                  </Text>
                </View>

                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Cost Savings</Text>
                  <Text style={styles.metricNumber}>
                    ${analyticsData.routeOptimization.costSavings}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {selectedMetric === "safety" && (
            <View style={styles.analyticsCard}>
              <Text style={styles.cardTitle}>Safety Metrics</Text>

              <View style={styles.metricsGrid}>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Incidents</Text>
                  <Text
                    style={[
                      styles.metricNumber,
                      {
                        color:
                          analyticsData.safetyMetrics.incidents === 0
                            ? "#4CAF50"
                            : "#F44336",
                      },
                    ]}
                  >
                    {analyticsData.safetyMetrics.incidents}
                  </Text>
                </View>

                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Training Compliance</Text>
                  <Text style={styles.metricNumber}>
                    {analyticsData.safetyMetrics.trainingCompliance}%
                  </Text>
                </View>

                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Violations</Text>
                  <Text
                    style={[
                      styles.metricNumber,
                      {
                        color:
                          analyticsData.safetyMetrics.violations === 0
                            ? "#4CAF50"
                            : "#F44336",
                      },
                    ]}
                  >
                    {analyticsData.safetyMetrics.violations}
                  </Text>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* Recommendations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recommendations</Text>

          <View style={styles.recommendationCard}>
            <View style={styles.recommendationHeader}>
              <TrendingUp size={20} color="#4CAF50" />
              <Text style={styles.recommendationTitle}>
                Performance Improvement
              </Text>
            </View>
            <Text style={styles.recommendationText}>
              Your on-time delivery rate is excellent at 94.5%. Consider
              optimizing morning routes to maintain this performance during peak
              hours.
            </Text>
          </View>

          <View style={styles.recommendationCard}>
            <View style={styles.recommendationHeader}>
              <Fuel size={20} color="#FF9800" />
              <Text style={styles.recommendationTitle}>Fuel Efficiency</Text>
            </View>
            <Text style={styles.recommendationText}>
              Fuel efficiency has improved by 12% this month. Continue using
              eco-driving techniques and consider route consolidation for
              further savings.
            </Text>
          </View>

          <View style={styles.recommendationCard}>
            <View style={styles.recommendationHeader}>
              <Award size={20} color="#2196F3" />
              <Text style={styles.recommendationTitle}>Safety Excellence</Text>
            </View>
            <Text style={styles.recommendationText}>
              Outstanding safety record with zero incidents. Keep up the
              excellent work and consider mentoring new drivers.
            </Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: "#666",
  },
  periodSelector: {
    flexDirection: "row",
    margin: 20,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 4,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 8,
  },
  activePeriodButton: {
    backgroundColor: "#003F87",
  },
  periodButtonText: {
    fontSize: 14,
    color: "#666",
  },
  activePeriodButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginHorizontal: 20,
    marginBottom: 16,
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    gap: 12,
  },
  metricCard: {
    width: (width - 52) / 2,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  metricHeader: {
    alignItems: "center",
  },
  metricIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  metricInfo: {
    alignItems: "center",
  },
  metricTitle: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 2,
  },
  metricSubtitle: {
    fontSize: 10,
    color: "#999",
  },
  metricSelector: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 8,
  },
  metricButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderRadius: 8,
    gap: 6,
  },
  activeMetricButton: {
    backgroundColor: "#E8F1FF",
  },
  metricButtonText: {
    fontSize: 12,
    color: "#666",
  },
  activeMetricButtonText: {
    color: "#003F87",
    fontWeight: "bold",
  },
  analyticsCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
  },
  metricItem: {
    alignItems: "center",
  },
  metricLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  metricNumber: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  trendContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  trendText: {
    fontSize: 12,
    color: "#666",
    textTransform: "capitalize",
  },
  chartContainer: {
    height: 160,
    justifyContent: "flex-end",
  },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
    height: 120,
  },
  barContainer: {
    alignItems: "center",
    flex: 1,
  },
  bar: {
    width: 20,
    borderRadius: 2,
    marginBottom: 8,
  },
  barLabel: {
    fontSize: 10,
    color: "#666",
  },
  recommendationCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  recommendationHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 8,
  },
  recommendationTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  recommendationText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
});
