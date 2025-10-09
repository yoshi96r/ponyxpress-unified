import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Brain,
  TrendingUp,
  MapPin,
  Clock,
  Package,
  AlertTriangle,
  CheckCircle,
  Zap,
  Target,
  BarChart3,
  PieChart,
  Calendar,
} from "lucide-react-native";
import { useRoute } from "@/providers/RouteProvider";

interface DeliveryInsight {
  id: string;
  type: "optimization" | "prediction" | "alert" | "recommendation";
  title: string;
  description: string;
  impact: "high" | "medium" | "low";
  actionable: boolean;
  data?: any;
}

interface PredictiveAnalytics {
  deliveryTimeEstimate: number;
  trafficImpact: number;
  weatherImpact: number;
  customerAvailability: number;
  routeEfficiency: number;
}

interface RouteOptimizationSuggestion {
  currentOrder: number[];
  suggestedOrder: number[];
  timeSaved: number;
  fuelSaved: number;
  reason: string;
}

export default function SmartDeliveryInsights() {
  const { currentRoute, stats } = useRoute();
  const [insights, setInsights] = useState<DeliveryInsight[]>([]);
  const [analytics, setAnalytics] = useState<PredictiveAnalytics | null>(null);
  const [optimization, setOptimization] =
    useState<RouteOptimizationSuggestion | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedInsightType, setSelectedInsightType] = useState<string>("all");

  useEffect(() => {
    generateInsights();
  }, [currentRoute]);

  const generateInsights = async () => {
    setLoading(true);

    // Simulate AI analysis
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const mockInsights: DeliveryInsight[] = [
      {
        id: "1",
        type: "optimization",
        title: "Route Optimization Available",
        description:
          "Reordering stops 3-5 could save 15 minutes and reduce fuel consumption by 8%",
        impact: "high",
        actionable: true,
        data: { timeSaved: 15, fuelSaved: 8 },
      },
      {
        id: "2",
        type: "prediction",
        title: "Traffic Delay Expected",
        description:
          "Heavy traffic on Route 95 between 2-4 PM. Consider delivering stops 6-8 first.",
        impact: "medium",
        actionable: true,
        data: { delayMinutes: 25, affectedStops: [6, 7, 8] },
      },
      {
        id: "3",
        type: "alert",
        title: "Weather Alert",
        description:
          "Rain expected at 3 PM. Prioritize outdoor deliveries before then.",
        impact: "medium",
        actionable: true,
        data: { weatherType: "rain", startTime: "15:00" },
      },
      {
        id: "4",
        type: "recommendation",
        title: "Customer Availability Pattern",
        description:
          "Mrs. Johnson (Stop 4) is typically available after 2 PM on weekdays.",
        impact: "low",
        actionable: false,
        data: { customerName: "Mrs. Johnson", availableAfter: "14:00" },
      },
      {
        id: "5",
        type: "optimization",
        title: "Fuel Efficiency Tip",
        description:
          "Maintaining 45-50 mph on highway segments could improve fuel efficiency by 12%",
        impact: "medium",
        actionable: true,
        data: { speedRange: "45-50 mph", efficiency: 12 },
      },
      {
        id: "6",
        type: "prediction",
        title: "Delivery Success Probability",
        description:
          "Stop 7 has 85% success rate based on historical data and current conditions.",
        impact: "low",
        actionable: false,
        data: { successRate: 85, stopNumber: 7 },
      },
    ];

    const mockAnalytics: PredictiveAnalytics = {
      deliveryTimeEstimate: 6.5,
      trafficImpact: 15,
      weatherImpact: 5,
      customerAvailability: 92,
      routeEfficiency: 78,
    };

    const mockOptimization: RouteOptimizationSuggestion = {
      currentOrder: [1, 2, 3, 4, 5, 6, 7, 8],
      suggestedOrder: [1, 2, 4, 3, 6, 5, 7, 8],
      timeSaved: 18,
      fuelSaved: 2.3,
      reason: "Minimize backtracking and avoid traffic congestion",
    };

    setInsights(mockInsights);
    setAnalytics(mockAnalytics);
    setOptimization(mockOptimization);
    setLoading(false);
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case "optimization":
        return Zap;
      case "prediction":
        return Brain;
      case "alert":
        return AlertTriangle;
      case "recommendation":
        return Target;
      default:
        return Brain;
    }
  };

  const getInsightColor = (impact: string) => {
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

  const getInsightTypeColor = (type: string) => {
    switch (type) {
      case "optimization":
        return "#2196F3";
      case "prediction":
        return "#9C27B0";
      case "alert":
        return "#F44336";
      case "recommendation":
        return "#4CAF50";
      default:
        return "#666";
    }
  };

  const applyOptimization = () => {
    Alert.alert(
      "Apply Route Optimization",
      `This will reorder your stops to save ${optimization?.timeSaved} minutes and $${optimization?.fuelSaved.toFixed(2)} in fuel. Continue?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Apply",
          onPress: () => {
            Alert.alert("Success", "Route has been optimized!");
          },
        },
      ],
    );
  };

  const filteredInsights =
    selectedInsightType === "all"
      ? insights
      : insights.filter((insight) => insight.type === selectedInsightType);

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={["bottom"]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#003F87" />
          <Text style={styles.loadingText}>Analyzing delivery data...</Text>
          <Text style={styles.loadingSubtext}>Generating smart insights</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Brain size={24} color="#003F87" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Smart Delivery Insights</Text>
            <Text style={styles.headerSubtitle}>
              AI-powered delivery optimization
            </Text>
          </View>
        </View>

        {/* Predictive Analytics Dashboard */}
        {analytics && (
          <View style={styles.analyticsCard}>
            <Text style={styles.cardTitle}>Predictive Analytics</Text>
            <View style={styles.analyticsGrid}>
              <View style={styles.analyticsItem}>
                <Clock size={20} color="#003F87" />
                <Text style={styles.analyticsValue}>
                  {analytics.deliveryTimeEstimate}h
                </Text>
                <Text style={styles.analyticsLabel}>Est. Completion</Text>
              </View>
              <View style={styles.analyticsItem}>
                <TrendingUp size={20} color="#003F87" />
                <Text style={styles.analyticsValue}>
                  {analytics.routeEfficiency}%
                </Text>
                <Text style={styles.analyticsLabel}>Route Efficiency</Text>
              </View>
              <View style={styles.analyticsItem}>
                <CheckCircle size={20} color="#003F87" />
                <Text style={styles.analyticsValue}>
                  {analytics.customerAvailability}%
                </Text>
                <Text style={styles.analyticsLabel}>Availability</Text>
              </View>
              <View style={styles.analyticsItem}>
                <AlertTriangle size={20} color="#FF9800" />
                <Text style={styles.analyticsValue}>
                  {analytics.trafficImpact}min
                </Text>
                <Text style={styles.analyticsLabel}>Traffic Delay</Text>
              </View>
            </View>
          </View>
        )}

        {/* Route Optimization Suggestion */}
        {optimization && (
          <View style={styles.optimizationCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Route Optimization</Text>
              <Zap size={20} color="#2196F3" />
            </View>
            <Text style={styles.optimizationReason}>{optimization.reason}</Text>

            <View style={styles.optimizationStats}>
              <View style={styles.optimizationStat}>
                <Text style={styles.optimizationValue}>
                  -{optimization.timeSaved} min
                </Text>
                <Text style={styles.optimizationLabel}>Time Saved</Text>
              </View>
              <View style={styles.optimizationStat}>
                <Text style={styles.optimizationValue}>
                  ${optimization.fuelSaved.toFixed(2)}
                </Text>
                <Text style={styles.optimizationLabel}>Fuel Saved</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.applyButton}
              onPress={applyOptimization}
            >
              <Text style={styles.applyButtonText}>Apply Optimization</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Insight Type Filter */}
        <View style={styles.filterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {[
              "all",
              "optimization",
              "prediction",
              "alert",
              "recommendation",
            ].map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.filterButton,
                  selectedInsightType === type && styles.filterButtonActive,
                ]}
                onPress={() => setSelectedInsightType(type)}
              >
                <Text
                  style={[
                    styles.filterButtonText,
                    selectedInsightType === type &&
                      styles.filterButtonTextActive,
                  ]}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Insights List */}
        <View style={styles.insightsContainer}>
          <Text style={styles.sectionTitle}>
            Smart Insights ({filteredInsights.length})
          </Text>

          {filteredInsights.map((insight) => {
            const IconComponent = getInsightIcon(insight.type);
            return (
              <View key={insight.id} style={styles.insightCard}>
                <View style={styles.insightHeader}>
                  <View style={styles.insightIconContainer}>
                    <IconComponent
                      size={20}
                      color={getInsightTypeColor(insight.type)}
                    />
                  </View>
                  <View style={styles.insightInfo}>
                    <Text style={styles.insightTitle}>{insight.title}</Text>
                    <View style={styles.insightMeta}>
                      <View
                        style={[
                          styles.impactBadge,
                          { backgroundColor: getInsightColor(insight.impact) },
                        ]}
                      >
                        <Text style={styles.impactText}>
                          {insight.impact.toUpperCase()}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.typeBadge,
                          {
                            backgroundColor: getInsightTypeColor(insight.type),
                          },
                        ]}
                      >
                        <Text style={styles.typeText}>
                          {insight.type.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>

                <Text style={styles.insightDescription}>
                  {insight.description}
                </Text>

                {insight.actionable && (
                  <TouchableOpacity style={styles.actionButton}>
                    <Text style={styles.actionButtonText}>Take Action</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </View>

        {/* Performance Metrics */}
        <View style={styles.metricsCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Today&apos;s Performance</Text>
            <BarChart3 size={20} color="#003F87" />
          </View>

          <View style={styles.metricsGrid}>
            <View style={styles.metricItem}>
              <Package size={16} color="#4CAF50" />
              <Text style={styles.metricValue}>{stats.delivered}</Text>
              <Text style={styles.metricLabel}>Delivered</Text>
            </View>
            <View style={styles.metricItem}>
              <MapPin size={16} color="#2196F3" />
              <Text style={styles.metricValue}>{stats.remaining}</Text>
              <Text style={styles.metricLabel}>Remaining</Text>
            </View>
            <View style={styles.metricItem}>
              <TrendingUp size={16} color="#FF9800" />
              <Text style={styles.metricValue}>{stats.completionRate}%</Text>
              <Text style={styles.metricLabel}>Progress</Text>
            </View>
            <View style={styles.metricItem}>
              <Clock size={16} color="#9C27B0" />
              <Text style={styles.metricValue}>{stats.estimatedTime}</Text>
              <Text style={styles.metricLabel}>ETA</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  loadingText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginTop: 16,
  },
  loadingSubtext: {
    fontSize: 14,
    color: "#666",
    marginTop: 8,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#E8F1FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
  },
  analyticsCard: {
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
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  analyticsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  analyticsItem: {
    width: "48%",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    marginBottom: 12,
  },
  analyticsValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginTop: 8,
  },
  analyticsLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  optimizationCard: {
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
    borderLeftWidth: 4,
    borderLeftColor: "#2196F3",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  optimizationReason: {
    fontSize: 14,
    color: "#666",
    marginBottom: 16,
    lineHeight: 20,
  },
  optimizationStats: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
  },
  optimizationStat: {
    alignItems: "center",
  },
  optimizationValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2196F3",
  },
  optimizationLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  applyButton: {
    backgroundColor: "#2196F3",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  applyButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  filterContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#fff",
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  filterButtonActive: {
    backgroundColor: "#003F87",
    borderColor: "#003F87",
  },
  filterButtonText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  filterButtonTextActive: {
    color: "#fff",
  },
  insightsContainer: {
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  insightCard: {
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
  insightHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  insightIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f8f9fa",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  insightInfo: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  insightMeta: {
    flexDirection: "row",
    gap: 8,
  },
  impactBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  impactText: {
    fontSize: 10,
    color: "#fff",
    fontWeight: "bold",
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  typeText: {
    fontSize: 10,
    color: "#fff",
    fontWeight: "bold",
  },
  insightDescription: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    marginBottom: 12,
  },
  actionButton: {
    backgroundColor: "#E8F1FF",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  actionButtonText: {
    color: "#003F87",
    fontSize: 14,
    fontWeight: "500",
  },
  metricsCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  metricsGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  metricItem: {
    alignItems: "center",
  },
  metricValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginTop: 8,
  },
  metricLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
});
