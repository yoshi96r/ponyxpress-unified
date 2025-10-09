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
  Clock,
  MapPin,
  Package,
  AlertTriangle,
  Target,
  Calendar,
  BarChart3,
} from "lucide-react-native";

const { width } = Dimensions.get("window");

type PredictionData = {
  id: string;
  title: string;
  prediction: string;
  confidence: number;
  impact: "high" | "medium" | "low";
  category: "delivery" | "traffic" | "weather" | "efficiency";
  timeframe: string;
  actionable: boolean;
};

type MetricCard = {
  title: string;
  value: string;
  change: string;
  trend: "up" | "down" | "stable";
  icon: any;
};

const MOCK_PREDICTIONS: PredictionData[] = [
  {
    id: "1",
    title: "Route Completion Time",
    prediction: "Expected to finish 23 minutes early today",
    confidence: 87,
    impact: "high",
    category: "efficiency",
    timeframe: "Today",
    actionable: true,
  },
  {
    id: "2",
    title: "Traffic Congestion",
    prediction: "Heavy traffic expected on Oak Street between 2-4 PM",
    confidence: 92,
    impact: "high",
    category: "traffic",
    timeframe: "Next 2 hours",
    actionable: true,
  },
  {
    id: "3",
    title: "Weather Impact",
    prediction: "Light rain may slow deliveries by 15% tomorrow",
    confidence: 78,
    impact: "medium",
    category: "weather",
    timeframe: "Tomorrow",
    actionable: true,
  },
  {
    id: "4",
    title: "Package Volume",
    prediction: "18% increase in packages expected next week",
    confidence: 85,
    impact: "high",
    category: "delivery",
    timeframe: "Next week",
    actionable: false,
  },
  {
    id: "5",
    title: "Customer Availability",
    prediction: "3 customers likely unavailable for delivery today",
    confidence: 73,
    impact: "medium",
    category: "delivery",
    timeframe: "Today",
    actionable: true,
  },
];

const METRICS: MetricCard[] = [
  {
    title: "Delivery Efficiency",
    value: "94.2%",
    change: "+2.1%",
    trend: "up",
    icon: Target,
  },
  {
    title: "Avg. Delivery Time",
    value: "2.3 min",
    change: "-0.4 min",
    trend: "up",
    icon: Clock,
  },
  {
    title: "Route Optimization",
    value: "87.5%",
    change: "+1.8%",
    trend: "up",
    icon: MapPin,
  },
  {
    title: "Package Success Rate",
    value: "96.8%",
    change: "+0.3%",
    trend: "up",
    icon: Package,
  },
];

export default function PredictiveAnalyticsScreen() {
  const [selectedTimeframe, setSelectedTimeframe] = useState<string>("today");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const timeframes = [
    { id: "today", label: "Today" },
    { id: "week", label: "This Week" },
    { id: "month", label: "This Month" },
  ];

  const categories = [
    { id: "all", label: "All" },
    { id: "delivery", label: "Delivery" },
    { id: "traffic", label: "Traffic" },
    { id: "weather", label: "Weather" },
    { id: "efficiency", label: "Efficiency" },
  ];

  const filteredPredictions = MOCK_PREDICTIONS.filter((prediction) => {
    if (selectedCategory === "all") return true;
    return prediction.category === selectedCategory;
  });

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

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return "#4CAF50";
    if (confidence >= 60) return "#FF9800";
    return "#F44336";
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return "↗️";
      case "down":
        return "↘️";
      default:
        return "→";
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <TrendingUp size={32} color="#003F87" />
          </View>
          <Text style={styles.title}>Predictive Analytics</Text>
          <Text style={styles.subtitle}>
            AI-powered insights for smarter deliveries
          </Text>
        </View>

        {/* Key Metrics */}
        <View style={styles.metricsSection}>
          <Text style={styles.sectionTitle}>Performance Metrics</Text>
          <View style={styles.metricsGrid}>
            {METRICS.map((metric, index) => {
              const IconComponent = metric.icon;
              return (
                <View key={index} style={styles.metricCard}>
                  <View style={styles.metricHeader}>
                    <IconComponent size={20} color="#003F87" />
                    <Text style={styles.metricTitle}>{metric.title}</Text>
                  </View>
                  <Text style={styles.metricValue}>{metric.value}</Text>
                  <View style={styles.metricChange}>
                    <Text style={styles.trendIcon}>
                      {getTrendIcon(metric.trend)}
                    </Text>
                    <Text
                      style={[
                        styles.changeText,
                        {
                          color: metric.trend === "up" ? "#4CAF50" : "#F44336",
                        },
                      ]}
                    >
                      {metric.change}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Filters */}
        <View style={styles.filtersSection}>
          <Text style={styles.sectionTitle}>Predictions</Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterScroll}
          >
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.filterButton,
                  selectedCategory === category.id && styles.filterButtonActive,
                ]}
                onPress={() => setSelectedCategory(category.id)}
              >
                <Text
                  style={[
                    styles.filterButtonText,
                    selectedCategory === category.id &&
                      styles.filterButtonTextActive,
                  ]}
                >
                  {category.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Predictions */}
        <View style={styles.predictionsSection}>
          {filteredPredictions.map((prediction) => (
            <View key={prediction.id} style={styles.predictionCard}>
              <View style={styles.predictionHeader}>
                <View style={styles.predictionTitleRow}>
                  <Text style={styles.predictionTitle}>{prediction.title}</Text>
                  <View
                    style={[
                      styles.impactBadge,
                      { backgroundColor: getImpactColor(prediction.impact) },
                    ]}
                  >
                    <Text style={styles.impactText}>
                      {prediction.impact.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View style={styles.predictionMeta}>
                  <View style={styles.confidenceContainer}>
                    <Text style={styles.confidenceLabel}>Confidence:</Text>
                    <Text
                      style={[
                        styles.confidenceValue,
                        { color: getConfidenceColor(prediction.confidence) },
                      ]}
                    >
                      {prediction.confidence}%
                    </Text>
                  </View>

                  <View style={styles.timeframeContainer}>
                    <Calendar size={14} color="#666" />
                    <Text style={styles.timeframeText}>
                      {prediction.timeframe}
                    </Text>
                  </View>
                </View>
              </View>

              <Text style={styles.predictionText}>{prediction.prediction}</Text>

              {prediction.actionable && (
                <View style={styles.actionableContainer}>
                  <AlertTriangle size={16} color="#FF9800" />
                  <Text style={styles.actionableText}>Action recommended</Text>
                </View>
              )}
            </View>
          ))}
        </View>

        {/* Insights Summary */}
        <View style={styles.insightsSection}>
          <Text style={styles.sectionTitle}>AI Insights</Text>

          <View style={styles.insightCard}>
            <View style={styles.insightHeader}>
              <BarChart3 size={24} color="#003F87" />
              <Text style={styles.insightTitle}>Today's Optimization</Text>
            </View>

            <Text style={styles.insightText}>
              Based on current conditions and historical data, you're on track
              for one of your most efficient delivery days. Consider taking the
              alternate route on Oak Street to avoid predicted traffic
              congestion.
            </Text>

            <View style={styles.insightActions}>
              <TouchableOpacity style={styles.insightButton}>
                <Text style={styles.insightButtonText}>
                  View Route Suggestions
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.insightCard}>
            <View style={styles.insightHeader}>
              <Target size={24} color="#4CAF50" />
              <Text style={styles.insightTitle}>Weekly Trend</Text>
            </View>

            <Text style={styles.insightText}>
              Your delivery efficiency has improved by 12% this week compared to
              last week. The AI model attributes this to better route
              optimization and favorable weather conditions.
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
  scrollContent: {
    padding: 20,
  },
  header: {
    alignItems: "center",
    marginBottom: 30,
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
  metricsSection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  metricCard: {
    width: "48%",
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
  metricHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  metricTitle: {
    fontSize: 12,
    color: "#666",
    marginLeft: 6,
    flex: 1,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  metricChange: {
    flexDirection: "row",
    alignItems: "center",
  },
  trendIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  changeText: {
    fontSize: 12,
    fontWeight: "500",
  },
  filtersSection: {
    marginBottom: 20,
  },
  filterScroll: {
    marginTop: 8,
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
  },
  filterButtonTextActive: {
    color: "#fff",
    fontWeight: "500",
  },
  predictionsSection: {
    marginBottom: 30,
  },
  predictionCard: {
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
  predictionHeader: {
    marginBottom: 12,
  },
  predictionTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  predictionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
  },
  impactBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  impactText: {
    fontSize: 10,
    color: "#fff",
    fontWeight: "bold",
  },
  predictionMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  confidenceContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  confidenceLabel: {
    fontSize: 12,
    color: "#666",
    marginRight: 4,
  },
  confidenceValue: {
    fontSize: 12,
    fontWeight: "bold",
  },
  timeframeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  timeframeText: {
    fontSize: 12,
    color: "#666",
    marginLeft: 4,
  },
  predictionText: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
    marginBottom: 8,
  },
  actionableContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF3E0",
    padding: 8,
    borderRadius: 8,
  },
  actionableText: {
    fontSize: 12,
    color: "#FF9800",
    marginLeft: 6,
    fontWeight: "500",
  },
  insightsSection: {
    marginBottom: 20,
  },
  insightCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  insightHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  insightTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginLeft: 12,
  },
  insightText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    marginBottom: 16,
  },
  insightActions: {
    alignItems: "flex-start",
  },
  insightButton: {
    backgroundColor: "#E8F1FF",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  insightButtonText: {
    fontSize: 14,
    color: "#003F87",
    fontWeight: "500",
  },
});
