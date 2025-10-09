import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Navigation,
  MapPin,
  Clock,
  Zap,
  Settings,
  RefreshCw,
  Route,
  TrendingUp,
  AlertCircle,
} from "lucide-react-native";
import { router } from "expo-router";

type RouteOptimization = {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  impact: "high" | "medium" | "low";
  category: "traffic" | "fuel" | "time" | "customer";
};

type RouteMetric = {
  label: string;
  current: string;
  optimized: string;
  improvement: string;
  icon: any;
};

const OPTIMIZATIONS: RouteOptimization[] = [
  {
    id: "1",
    name: "Real-time Traffic Avoidance",
    description: "Automatically reroute around traffic congestion",
    enabled: true,
    impact: "high",
    category: "traffic",
  },
  {
    id: "2",
    name: "Fuel-Efficient Routing",
    description: "Optimize routes to minimize fuel consumption",
    enabled: true,
    impact: "medium",
    category: "fuel",
  },
  {
    id: "3",
    name: "Customer Preference Learning",
    description: "Learn and adapt to customer availability patterns",
    enabled: false,
    impact: "high",
    category: "customer",
  },
  {
    id: "4",
    name: "Dynamic Priority Adjustment",
    description: "Adjust delivery order based on package priority",
    enabled: true,
    impact: "medium",
    category: "time",
  },
  {
    id: "5",
    name: "Weather-Aware Routing",
    description: "Consider weather conditions in route planning",
    enabled: true,
    impact: "medium",
    category: "traffic",
  },
  {
    id: "6",
    name: "Multi-Stop Optimization",
    description: "Optimize sequence for multiple packages per stop",
    enabled: false,
    impact: "low",
    category: "time",
  },
];

const ROUTE_METRICS: RouteMetric[] = [
  {
    label: "Total Distance",
    current: "47.2 mi",
    optimized: "42.8 mi",
    improvement: "-9.3%",
    icon: Route,
  },
  {
    label: "Estimated Time",
    current: "6h 45m",
    optimized: "5h 52m",
    improvement: "-13.1%",
    icon: Clock,
  },
  {
    label: "Fuel Usage",
    current: "3.2 gal",
    optimized: "2.7 gal",
    improvement: "-15.6%",
    icon: Zap,
  },
  {
    label: "Delivery Success",
    current: "94.2%",
    optimized: "97.8%",
    improvement: "+3.6%",
    icon: TrendingUp,
  },
];

export default function SmartRoutingScreen() {
  const [optimizations, setOptimizations] =
    useState<RouteOptimization[]>(OPTIMIZATIONS);
  const [isOptimizing, setIsOptimizing] = useState<boolean>(false);
  const [lastOptimized, setLastOptimized] = useState<Date>(new Date());

  const toggleOptimization = (id: string) => {
    setOptimizations((prev) =>
      prev.map((opt) =>
        opt.id === id ? { ...opt, enabled: !opt.enabled } : opt,
      ),
    );
  };

  const optimizeRoute = async () => {
    setIsOptimizing(true);

    // Simulate optimization process
    setTimeout(() => {
      setIsOptimizing(false);
      setLastOptimized(new Date());
      Alert.alert(
        "Route Optimized!",
        "Your route has been optimized based on current conditions. Estimated time savings: 53 minutes.",
        [
          { text: "View Route", onPress: () => router.push("/map") },
          { text: "OK" },
        ],
      );
    }, 3000);
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case "high":
        return "#4CAF50";
      case "medium":
        return "#FF9800";
      case "low":
        return "#2196F3";
      default:
        return "#666";
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "traffic":
        return Navigation;
      case "fuel":
        return Zap;
      case "time":
        return Clock;
      case "customer":
        return MapPin;
      default:
        return Settings;
    }
  };

  const enabledOptimizations = optimizations.filter(
    (opt) => opt.enabled,
  ).length;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Navigation size={32} color="#003F87" />
          </View>
          <Text style={styles.title}>Smart Routing</Text>
          <Text style={styles.subtitle}>
            AI-powered route optimization for maximum efficiency
          </Text>
        </View>

        {/* Current Route Metrics */}
        <View style={styles.metricsSection}>
          <Text style={styles.sectionTitle}>Route Comparison</Text>

          <View style={styles.metricsGrid}>
            {ROUTE_METRICS.map((metric, index) => {
              const IconComponent = metric.icon;
              const isImprovement =
                metric.improvement.startsWith("+") ||
                metric.improvement.startsWith("-");
              const improvementColor = metric.improvement.startsWith("+")
                ? "#4CAF50"
                : "#F44336";

              return (
                <View key={index} style={styles.metricCard}>
                  <View style={styles.metricHeader}>
                    <IconComponent size={20} color="#003F87" />
                    <Text style={styles.metricLabel}>{metric.label}</Text>
                  </View>

                  <View style={styles.metricComparison}>
                    <View style={styles.metricValue}>
                      <Text style={styles.currentValue}>{metric.current}</Text>
                      <Text style={styles.valueLabel}>Current</Text>
                    </View>

                    <View style={styles.arrow}>
                      <Text style={styles.arrowText}>→</Text>
                    </View>

                    <View style={styles.metricValue}>
                      <Text style={styles.optimizedValue}>
                        {metric.optimized}
                      </Text>
                      <Text style={styles.valueLabel}>Optimized</Text>
                    </View>
                  </View>

                  <Text
                    style={[styles.improvement, { color: improvementColor }]}
                  >
                    {metric.improvement}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Optimization Controls */}
        <View style={styles.controlsSection}>
          <View style={styles.controlsHeader}>
            <Text style={styles.sectionTitle}>Route Optimization</Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>
                {enabledOptimizations}/{optimizations.length} Active
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.optimizeButton,
              isOptimizing && styles.optimizeButtonDisabled,
            ]}
            onPress={optimizeRoute}
            disabled={isOptimizing}
          >
            <RefreshCw
              size={20}
              color="#fff"
              style={isOptimizing ? styles.spinning : undefined}
            />
            <Text style={styles.optimizeButtonText}>
              {isOptimizing ? "Optimizing Route..." : "Optimize Route Now"}
            </Text>
          </TouchableOpacity>

          <Text style={styles.lastOptimizedText}>
            Last optimized: {lastOptimized.toLocaleTimeString()}
          </Text>
        </View>

        {/* Optimization Features */}
        <View style={styles.featuresSection}>
          <Text style={styles.sectionTitle}>Optimization Features</Text>

          {optimizations.map((optimization) => {
            const CategoryIcon = getCategoryIcon(optimization.category);

            return (
              <View key={optimization.id} style={styles.featureCard}>
                <View style={styles.featureHeader}>
                  <View style={styles.featureInfo}>
                    <View style={styles.featureTitleRow}>
                      <CategoryIcon size={20} color="#003F87" />
                      <Text style={styles.featureName}>
                        {optimization.name}
                      </Text>
                      <View
                        style={[
                          styles.impactBadge,
                          {
                            backgroundColor: getImpactColor(
                              optimization.impact,
                            ),
                          },
                        ]}
                      >
                        <Text style={styles.impactText}>
                          {optimization.impact.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.featureDescription}>
                      {optimization.description}
                    </Text>
                  </View>

                  <Switch
                    value={optimization.enabled}
                    onValueChange={() => toggleOptimization(optimization.id)}
                    trackColor={{ false: "#e0e0e0", true: "#003F87" }}
                    thumbColor={optimization.enabled ? "#fff" : "#f4f3f4"}
                  />
                </View>
              </View>
            );
          })}
        </View>

        {/* Smart Insights */}
        <View style={styles.insightsSection}>
          <Text style={styles.sectionTitle}>Smart Insights</Text>

          <View style={styles.insightCard}>
            <View style={styles.insightHeader}>
              <AlertCircle size={20} color="#FF9800" />
              <Text style={styles.insightTitle}>Traffic Alert</Text>
            </View>
            <Text style={styles.insightText}>
              Heavy traffic detected on your usual route. Smart routing suggests
              taking Highway 101 instead, saving approximately 18 minutes.
            </Text>
            <TouchableOpacity style={styles.insightAction}>
              <Text style={styles.insightActionText}>Apply Suggestion</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.insightCard}>
            <View style={styles.insightHeader}>
              <TrendingUp size={20} color="#4CAF50" />
              <Text style={styles.insightTitle}>Efficiency Trend</Text>
            </View>
            <Text style={styles.insightText}>
              Your route efficiency has improved by 23% this month thanks to
              smart routing optimizations. Keep up the great work!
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
    marginBottom: 12,
  },
  metricLabel: {
    fontSize: 12,
    color: "#666",
    marginLeft: 6,
    fontWeight: "500",
  },
  metricComparison: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  metricValue: {
    alignItems: "center",
  },
  currentValue: {
    fontSize: 14,
    color: "#666",
    fontWeight: "bold",
  },
  optimizedValue: {
    fontSize: 14,
    color: "#003F87",
    fontWeight: "bold",
  },
  valueLabel: {
    fontSize: 10,
    color: "#999",
    marginTop: 2,
  },
  arrow: {
    paddingHorizontal: 8,
  },
  arrowText: {
    fontSize: 16,
    color: "#ccc",
  },
  improvement: {
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
  },
  controlsSection: {
    marginBottom: 30,
  },
  controlsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  statusBadge: {
    backgroundColor: "#E8F1FF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 12,
    color: "#003F87",
    fontWeight: "bold",
  },
  optimizeButton: {
    backgroundColor: "#003F87",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    marginBottom: 8,
  },
  optimizeButtonDisabled: {
    backgroundColor: "#ccc",
  },
  optimizeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  spinning: {
    // Add rotation animation if needed
  },
  lastOptimizedText: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
  },
  featuresSection: {
    marginBottom: 30,
  },
  featureCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  featureHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  featureInfo: {
    flex: 1,
    marginRight: 16,
  },
  featureTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  featureName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginLeft: 8,
    flex: 1,
  },
  impactBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  impactText: {
    fontSize: 8,
    color: "#fff",
    fontWeight: "bold",
  },
  featureDescription: {
    fontSize: 14,
    color: "#666",
    lineHeight: 18,
  },
  insightsSection: {
    marginBottom: 20,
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
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginLeft: 8,
  },
  insightText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    marginBottom: 12,
  },
  insightAction: {
    alignSelf: "flex-start",
    backgroundColor: "#E8F1FF",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  insightActionText: {
    fontSize: 14,
    color: "#003F87",
    fontWeight: "500",
  },
});
