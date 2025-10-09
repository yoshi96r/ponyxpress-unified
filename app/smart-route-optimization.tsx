import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Zap,
  Navigation,
  Clock,
  MapPin,
  TrendingUp,
  Award,
  Target,
  Route,
  Fuel,
  Timer,
  BarChart3,
  Activity,
  CheckCircle,
  AlertTriangle,
} from "lucide-react-native";

const { width } = Dimensions.get("window");

interface RouteMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  change: number;
  trend: "up" | "down" | "stable";
  icon: React.ReactNode;
  color: string;
}

interface OptimizationSuggestion {
  id: string;
  title: string;
  description: string;
  impact: "high" | "medium" | "low";
  timeSaving: number;
  fuelSaving: number;
  category: "route" | "timing" | "traffic" | "delivery";
}

export default function RouteOptimizationScreen() {
  const [metrics, setMetrics] = useState<RouteMetric[]>([
    {
      id: "1",
      name: "Route Efficiency",
      value: 87,
      unit: "%",
      change: 5.2,
      trend: "up",
      icon: <Route size={24} color="#4CAF50" />,
      color: "#4CAF50",
    },
    {
      id: "2",
      name: "Time Saved",
      value: 42,
      unit: "min",
      change: 8.1,
      trend: "up",
      icon: <Timer size={24} color="#2196F3" />,
      color: "#2196F3",
    },
    {
      id: "3",
      name: "Fuel Efficiency",
      value: 23.5,
      unit: "mpg",
      change: -2.3,
      trend: "down",
      icon: <Fuel size={24} color="#FF9800" />,
      color: "#FF9800",
    },
    {
      id: "4",
      name: "Stops Optimized",
      value: 34,
      unit: "stops",
      change: 12.0,
      trend: "up",
      icon: <MapPin size={24} color="#9C27B0" />,
      color: "#9C27B0",
    },
  ]);

  const [suggestions] = useState<OptimizationSuggestion[]>([
    {
      id: "1",
      title: "Reorder Downtown Deliveries",
      description:
        "Optimize the sequence of deliveries in the downtown area to reduce backtracking.",
      impact: "high",
      timeSaving: 15,
      fuelSaving: 2.3,
      category: "route",
    },
    {
      id: "2",
      title: "Avoid Rush Hour on Main St",
      description:
        "Schedule deliveries on Main Street before 8 AM or after 6 PM to avoid traffic.",
      impact: "medium",
      timeSaving: 8,
      fuelSaving: 1.1,
      category: "timing",
    },
    {
      id: "3",
      title: "Consolidate Apartment Complex",
      description:
        "Group all deliveries in Riverside Apartments into a single stop.",
      impact: "high",
      timeSaving: 12,
      fuelSaving: 1.8,
      category: "delivery",
    },
    {
      id: "4",
      title: "Use Highway 101 Alternative",
      description:
        "Take Route 35 instead of Highway 101 during morning hours for faster travel.",
      impact: "medium",
      timeSaving: 6,
      fuelSaving: 0.9,
      category: "traffic",
    },
  ]);

  const [animatedValue] = useState(new Animated.Value(0));
  const [selectedTimeframe, setSelectedTimeframe] = useState<
    "today" | "week" | "month"
  >("today");

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: false,
    }).start();
  }, []);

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

  const getImpactColor = (impact: string) => {
    switch (impact) {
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

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "route":
        return <Route size={20} color="#003F87" />;
      case "timing":
        return <Clock size={20} color="#003F87" />;
      case "traffic":
        return <Navigation size={20} color="#003F87" />;
      case "delivery":
        return <MapPin size={20} color="#003F87" />;
      default:
        return <Target size={20} color="#003F87" />;
    }
  };

  const applyOptimization = (suggestionId: string) => {
    console.log(`Applying optimization: ${suggestionId}`);
    // Implement optimization logic
  };

  const generateNewRoute = () => {
    console.log("Generating new optimized route...");
    // Implement route generation logic
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Zap size={32} color="#003F87" />
          </View>
          <Text style={styles.title}>Route Optimization</Text>
          <Text style={styles.subtitle}>
            AI-powered route efficiency insights
          </Text>
        </View>

        {/* Timeframe Selector */}
        <View style={styles.timeframeSelector}>
          {["today", "week", "month"].map((timeframe) => (
            <TouchableOpacity
              key={timeframe}
              style={[
                styles.timeframeButton,
                selectedTimeframe === timeframe &&
                  styles.timeframeButtonSelected,
              ]}
              onPress={() => setSelectedTimeframe(timeframe as any)}
            >
              <Text
                style={[
                  styles.timeframeText,
                  selectedTimeframe === timeframe &&
                    styles.timeframeTextSelected,
                ]}
              >
                {timeframe.charAt(0).toUpperCase() + timeframe.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Metrics Grid */}
        <View style={styles.metricsGrid}>
          {metrics.map((metric, index) => (
            <Animated.View
              key={metric.id}
              style={[
                styles.metricCard,
                {
                  opacity: animatedValue,
                  transform: [
                    {
                      translateY: animatedValue.interpolate({
                        inputRange: [0, 1],
                        outputRange: [50, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.metricHeader}>
                {metric.icon}
                <View style={styles.metricTrend}>
                  {getTrendIcon(metric.trend)}
                  <Text
                    style={[
                      styles.metricChange,
                      {
                        color:
                          metric.trend === "up"
                            ? "#4CAF50"
                            : metric.trend === "down"
                              ? "#F44336"
                              : "#FF9800",
                      },
                    ]}
                  >
                    {metric.change > 0 ? "+" : ""}
                    {metric.change}%
                  </Text>
                </View>
              </View>

              <Text style={styles.metricValue}>
                {metric.value}
                {metric.unit}
              </Text>
              <Text style={styles.metricName}>{metric.name}</Text>

              <View style={styles.metricProgress}>
                <View style={styles.progressBar}>
                  <Animated.View
                    style={[
                      styles.progressFill,
                      {
                        backgroundColor: metric.color,
                        width: animatedValue.interpolate({
                          inputRange: [0, 1],
                          outputRange: [
                            "0%",
                            `${Math.min(metric.value, 100)}%`,
                          ],
                        }),
                      },
                    ]}
                  />
                </View>
              </View>
            </Animated.View>
          ))}
        </View>

        {/* Optimization Suggestions */}
        <View style={styles.suggestionsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Optimization Suggestions</Text>
            <TouchableOpacity
              style={styles.generateButton}
              onPress={generateNewRoute}
            >
              <Zap size={16} color="#fff" />
              <Text style={styles.generateButtonText}>Generate Route</Text>
            </TouchableOpacity>
          </View>

          {suggestions.map((suggestion) => (
            <View key={suggestion.id} style={styles.suggestionCard}>
              <View style={styles.suggestionHeader}>
                <View style={styles.suggestionInfo}>
                  {getCategoryIcon(suggestion.category)}
                  <View style={styles.suggestionText}>
                    <Text style={styles.suggestionTitle}>
                      {suggestion.title}
                    </Text>
                    <Text style={styles.suggestionCategory}>
                      {suggestion.category.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.impactBadge,
                    { backgroundColor: getImpactColor(suggestion.impact) },
                  ]}
                >
                  <Text style={styles.impactText}>
                    {suggestion.impact.toUpperCase()}
                  </Text>
                </View>
              </View>

              <Text style={styles.suggestionDescription}>
                {suggestion.description}
              </Text>

              <View style={styles.suggestionMetrics}>
                <View style={styles.suggestionMetric}>
                  <Timer size={16} color="#666" />
                  <Text style={styles.suggestionMetricText}>
                    Save {suggestion.timeSaving} min
                  </Text>
                </View>

                <View style={styles.suggestionMetric}>
                  <Fuel size={16} color="#666" />
                  <Text style={styles.suggestionMetricText}>
                    Save {suggestion.fuelSaving} gal
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.applyButton}
                onPress={() => applyOptimization(suggestion.id)}
              >
                <CheckCircle size={16} color="#fff" />
                <Text style={styles.applyButtonText}>Apply Optimization</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Performance Summary */}
        <View style={styles.summarySection}>
          <Text style={styles.sectionTitle}>Today&apos;s Performance</Text>

          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Award size={24} color="#FFD700" />
                <Text style={styles.summaryValue}>A+</Text>
                <Text style={styles.summaryLabel}>Route Grade</Text>
              </View>

              <View style={styles.summaryItem}>
                <Target size={24} color="#4CAF50" />
                <Text style={styles.summaryValue}>94%</Text>
                <Text style={styles.summaryLabel}>Efficiency</Text>
              </View>

              <View style={styles.summaryItem}>
                <BarChart3 size={24} color="#2196F3" />
                <Text style={styles.summaryValue}>$23</Text>
                <Text style={styles.summaryLabel}>Saved</Text>
              </View>
            </View>

            <View style={styles.summaryFooter}>
              <CheckCircle size={16} color="#4CAF50" />
              <Text style={styles.summaryFooterText}>
                Excellent performance! You&apos;re in the top 10% of drivers.
              </Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <View style={styles.actionGrid}>
            <TouchableOpacity style={styles.actionButton}>
              <Navigation size={24} color="#003F87" />
              <Text style={styles.actionText}>Recalculate Route</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <Clock size={24} color="#003F87" />
              <Text style={styles.actionText}>Time Analysis</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <Fuel size={24} color="#003F87" />
              <Text style={styles.actionText}>Fuel Report</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <BarChart3 size={24} color="#003F87" />
              <Text style={styles.actionText}>Performance</Text>
            </TouchableOpacity>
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
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  headerIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#E8F1FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
  timeframeSelector: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 20,
    backgroundColor: "#fff",
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 4,
  },
  timeframeButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 8,
  },
  timeframeButtonSelected: {
    backgroundColor: "#003F87",
  },
  timeframeText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  timeframeTextSelected: {
    color: "#fff",
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 12,
  },
  metricCard: {
    width: (width - 52) / 2,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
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
  metricTrend: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metricChange: {
    fontSize: 12,
    fontWeight: "600",
  },
  metricValue: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  metricName: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
  },
  metricProgress: {
    marginTop: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: "#e0e0e0",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  suggestionsSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  generateButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#003F87",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  generateButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  suggestionCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  suggestionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  suggestionInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  suggestionText: {
    marginLeft: 12,
    flex: 1,
  },
  suggestionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  suggestionCategory: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },
  impactBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  impactText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  suggestionDescription: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    marginBottom: 12,
  },
  suggestionMetrics: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 12,
  },
  suggestionMetric: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  suggestionMetricText: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },
  applyButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#4CAF50",
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  applyButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  summarySection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  summaryCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 16,
  },
  summaryItem: {
    alignItems: "center",
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginTop: 8,
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: "#666",
  },
  summaryFooter: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  summaryFooterText: {
    fontSize: 14,
    color: "#333",
    flex: 1,
  },
  quickActions: {
    paddingHorizontal: 20,
  },
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  actionButton: {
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
  actionText: {
    fontSize: 12,
    color: "#333",
    fontWeight: "500",
    marginTop: 8,
    textAlign: "center",
  },
});
