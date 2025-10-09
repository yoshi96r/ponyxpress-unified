import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from "react-native";
import { Stack } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  TrendingUp,
  Clock,
  Fuel,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  MapPin,
  Zap,
  Target,
  Activity,
} from "lucide-react-native";
import { useRouteOptimization } from "@/providers/RouteOptimizationProvider";
import { useAnalytics } from "@/providers/AnalyticsProvider";
import { useRoute } from "@/providers/RouteProvider";

interface InsightCard {
  id: string;
  title: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral";
  icon: React.ComponentType<any>;
  color: string;
}

export default function RouteInsightsScreen() {
  const { currentRoute: routeProviderRoute } = useRoute();
  const {
    currentRoute,
    generateRouteInsights,
    trafficData,
    optimizeRoute,
    routeHistory,
    getOptimizationMetrics,
  } = useRouteOptimization();
  const { trackEvent } = useAnalytics();
  const [insights, setInsights] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState<
    "today" | "week" | "month"
  >("today");
  const insets = useSafeAreaInsets();

  // Convert RouteProvider format to RouteOptimization format
  const convertToOptimizationStops = useCallback(() => {
    if (!routeProviderRoute) return [];

    return routeProviderRoute.stops.map((stop) => ({
      id: stop.id,
      address: stop.address,
      lat: stop.lat,
      lng: stop.lng,
      packages: stop.packages.map((pkg) => ({
        id: pkg.id,
        trackingNumber: pkg.trackingNumber,
        type: "package" as const,
        weight: 1.5, // Mock weight
        dimensions: { length: 12, width: 8, height: 6 }, // Mock dimensions
        requiresSignature:
          pkg.priority === "express" || pkg.priority === "priority",
        status:
          pkg.status === "pending"
            ? ("out_for_delivery" as const)
            : (pkg.status as any),
      })),
      priority: stop.packages.some((p) => p.priority === "express")
        ? ("express" as const)
        : stop.packages.some((p) => p.priority === "priority")
          ? ("signature_required" as const)
          : ("standard" as const),
      estimatedDuration: 180 + stop.packages.length * 60, // 3 min base + 1 min per package
      customerNotes: undefined,
    }));
  }, [routeProviderRoute]);

  const loadInsights = useCallback(async () => {
    if (!currentRoute) return;

    setLoading(true);
    try {
      const routeInsights = await generateRouteInsights();
      setInsights(routeInsights);
      trackEvent({
        type: "route_deviation",
        metadata: { screen: "route_insights", action: "insights_viewed" },
      });
    } catch (error) {
      console.error("Failed to load insights:", error);
      console.error("Failed to load route insights - UI feedback needed");
    } finally {
      setLoading(false);
    }
  }, [currentRoute, generateRouteInsights, trackEvent]);

  useEffect(() => {
    loadInsights();
  }, [loadInsights]);

  const insightCards: InsightCard[] = [
    {
      id: "efficiency",
      title: "Route Efficiency",
      value: `${insights?.efficiencyScore || 0}%`,
      change: "+12%",
      trend: "up",
      icon: TrendingUp,
      color: "#10B981",
    },
    {
      id: "time_saved",
      title: "Time Saved",
      value: `${insights?.estimatedSavings.time || 0}min`,
      change: "+8min",
      trend: "up",
      icon: Clock,
      color: "#3B82F6",
    },
    {
      id: "fuel_saved",
      title: "Fuel Saved",
      value: `${insights?.estimatedSavings.fuel.toFixed(1) || 0}gal`,
      change: "+0.5gal",
      trend: "up",
      icon: Fuel,
      color: "#F59E0B",
    },
    {
      id: "cost_saved",
      title: "Cost Saved",
      value: `$${insights?.estimatedSavings.cost.toFixed(2) || 0}`,
      change: "+$3.20",
      trend: "up",
      icon: DollarSign,
      color: "#059669",
    },
  ];

  const renderInsightCard = (card: InsightCard) => (
    <View key={card.id} style={styles.insightCard}>
      <View style={styles.cardHeader}>
        <View
          style={[styles.iconContainer, { backgroundColor: `${card.color}20` }]}
        >
          <card.icon size={24} color={card.color} />
        </View>
        <View style={styles.trendContainer}>
          <Text style={[styles.trendText, { color: card.color }]}>
            {card.change}
          </Text>
        </View>
      </View>
      <Text style={styles.cardValue}>{card.value}</Text>
      <Text style={styles.cardTitle}>{card.title}</Text>
    </View>
  );

  const renderOptimizationDemo = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Zap size={20} color="#6B7280" />
        <Text style={styles.sectionTitle}>Multi-Algorithm Optimization</Text>
      </View>

      <View style={styles.optimizationModes}>
        {(["fast", "balanced", "optimal"] as const).map((mode) => (
          <TouchableOpacity
            key={mode}
            style={styles.modeButton}
            onPress={async () => {
              const optimizationStops = convertToOptimizationStops();
              if (optimizationStops.length === 0) return;

              setLoading(true);
              try {
                console.log(
                  `🚀 Starting ${mode} optimization with ${optimizationStops.length} stops...`,
                );
                const optimizedRoute = await optimizeRoute(
                  optimizationStops,
                  mode,
                );
                console.log("✅ Optimization complete:", optimizedRoute);
                trackEvent({
                  type: "route_deviation",
                  metadata: {
                    screen: "route_insights",
                    action: `${mode}_optimization`,
                    score: optimizedRoute.optimizationScore,
                    stopCount: optimizationStops.length,
                  },
                });
                await loadInsights();
              } catch (error) {
                console.error("❌ Optimization failed:", error);
              } finally {
                setLoading(false);
              }
            }}
            disabled={loading}
          >
            <LinearGradient
              colors={
                mode === "fast"
                  ? ["#10B981", "#059669"]
                  : mode === "balanced"
                    ? ["#3B82F6", "#1D4ED8"]
                    : ["#8B5CF6", "#7C3AED"]
              }
              style={styles.modeButtonGradient}
            >
              <Text style={styles.modeButtonText}>
                {loading
                  ? "Optimizing..."
                  : `${mode.charAt(0).toUpperCase() + mode.slice(1)} Mode`}
              </Text>
              <Text style={styles.modeButtonSubtext}>
                {mode === "fast"
                  ? "NN + AI (5s)"
                  : mode === "balanced"
                    ? "NN + AI + SA (90s)"
                    : "All Algorithms (10min)"}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.demoDescription}>
        🧠 AI Prediction • 🧬 Genetic Algorithm • 🔥 Simulated Annealing • 📍
        Nearest Neighbor
      </Text>
    </View>
  );

  const renderRecommendations = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Target size={20} color="#6B7280" />
        <Text style={styles.sectionTitle}>AI Recommendations</Text>
      </View>
      {insights?.recommendations.map((rec: string, index: number) => (
        <View
          key={`rec-${index}-${rec.slice(0, 10)}`}
          style={styles.recommendationItem}
        >
          <CheckCircle size={16} color="#10B981" />
          <Text style={styles.recommendationText}>{rec}</Text>
        </View>
      )) || <Text style={styles.emptyText}>No recommendations available</Text>}
    </View>
  );

  const renderRiskFactors = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <AlertTriangle size={20} color="#EF4444" />
        <Text style={styles.sectionTitle}>Risk Factors</Text>
      </View>
      {insights?.riskFactors.length > 0 ? (
        insights.riskFactors.map((risk: any, index: number) => (
          <View key={`risk-${index}-${risk.type}`} style={styles.riskItem}>
            <View
              style={[
                styles.riskSeverity,
                {
                  backgroundColor:
                    risk.severity === "high"
                      ? "#FEE2E2"
                      : risk.severity === "medium"
                        ? "#FEF3C7"
                        : "#F0FDF4",
                },
              ]}
            >
              <Text
                style={[
                  styles.riskSeverityText,
                  {
                    color:
                      risk.severity === "high"
                        ? "#DC2626"
                        : risk.severity === "medium"
                          ? "#D97706"
                          : "#059669",
                  },
                ]}
              >
                {risk.severity.toUpperCase()}
              </Text>
            </View>
            <View style={styles.riskContent}>
              <Text style={styles.riskDescription}>{risk.description}</Text>
              <Text style={styles.riskMitigation}>{risk.mitigation}</Text>
            </View>
          </View>
        ))
      ) : (
        <View style={styles.noRiskContainer}>
          <CheckCircle size={24} color="#10B981" />
          <Text style={styles.noRiskText}>No significant risks detected</Text>
        </View>
      )}
    </View>
  );

  const renderTrafficInsights = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <MapPin size={20} color="#6B7280" />
        <Text style={styles.sectionTitle}>Traffic Conditions</Text>
      </View>
      <View style={styles.trafficContainer}>
        <View style={styles.trafficItem}>
          <Text style={styles.trafficLabel}>Congestion Level</Text>
          <View
            style={[
              styles.trafficBadge,
              {
                backgroundColor:
                  trafficData?.congestionLevel === "high"
                    ? "#FEE2E2"
                    : trafficData?.congestionLevel === "medium"
                      ? "#FEF3C7"
                      : "#F0FDF4",
              },
            ]}
          >
            <Text
              style={[
                styles.trafficBadgeText,
                {
                  color:
                    trafficData?.congestionLevel === "high"
                      ? "#DC2626"
                      : trafficData?.congestionLevel === "medium"
                        ? "#D97706"
                        : "#059669",
                },
              ]}
            >
              {trafficData?.congestionLevel?.toUpperCase() || "UNKNOWN"}
            </Text>
          </View>
        </View>
        <View style={styles.trafficItem}>
          <Text style={styles.trafficLabel}>Average Speed</Text>
          <Text style={styles.trafficValue}>
            {trafficData?.averageSpeed || 0} mph
          </Text>
        </View>
        <View style={styles.trafficItem}>
          <Text style={styles.trafficLabel}>Incidents</Text>
          <Text style={styles.trafficValue}>
            {trafficData?.incidents.length || 0}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderOptimizationMetrics = () => {
    const metrics = getOptimizationMetrics();
    const metricsArray = Array.from(metrics.entries()).slice(-3);

    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <BarChart3 size={20} color="#6B7280" />
          <Text style={styles.sectionTitle}>Orchestrator Metrics</Text>
        </View>
        {metricsArray.length > 0 ? (
          <View style={styles.metricsContainer}>
            {metricsArray.map(([routeId, metric]) => (
              <View key={routeId} style={styles.metricItem}>
                <View style={styles.metricHeader}>
                  <Text style={styles.metricTitle}>
                    {metric.mode.toUpperCase()} Mode
                  </Text>
                  <Text style={styles.metricDuration}>
                    {metric.totalDuration}ms
                  </Text>
                </View>
                <View style={styles.metricDetails}>
                  <Text style={styles.metricAlgorithms}>
                    🏆 {metric.selectedAlgorithm} (Score:{" "}
                    {metric.selectedScore.toFixed(3)})
                  </Text>
                  <Text style={styles.metricStats}>
                    ✅ {metric.algorithmsRun.join(", ")}
                  </Text>
                  {metric.fallbacksUsed.length > 0 && (
                    <Text style={styles.metricFallbacks}>
                      ⚠️ Fallbacks: {metric.fallbacksUsed.join(", ")}
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyText}>
            No orchestrator metrics available
          </Text>
        )}
      </View>
    );
  };

  const renderRouteHistory = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Activity size={20} color="#6B7280" />
        <Text style={styles.sectionTitle}>Route History</Text>
      </View>
      {routeHistory.length > 0 ? (
        <View style={styles.historyContainer}>
          {routeHistory.slice(-3).map((route, index) => (
            <View key={`history-${index}`} style={styles.historyItem}>
              <View style={styles.historyHeader}>
                <Text style={styles.historyTitle}>
                  Route #{routeHistory.length - 2 + index}
                </Text>
                <Text style={styles.historyScore}>
                  {route.optimizationScore}%
                </Text>
              </View>
              <View style={styles.historyStats}>
                <Text style={styles.historyStat}>
                  {route.totalDistance.toFixed(1)} mi
                </Text>
                <Text style={styles.historyStat}>
                  {Math.round(route.estimatedDuration / 60)}h
                </Text>
                <Text style={styles.historyStat}>
                  {route.fuelEstimate.toFixed(1)} gal
                </Text>
              </View>
              {route.alternativeRoutes &&
                route.alternativeRoutes.length > 0 && (
                  <Text style={styles.alternativesText}>
                    +{route.alternativeRoutes.length} alternative routes
                    available
                  </Text>
                )}
            </View>
          ))}
        </View>
      ) : (
        <Text style={styles.emptyText}>No route history available</Text>
      )}
    </View>
  );

  const renderTimeframeSelector = () => (
    <View style={styles.timeframeContainer}>
      {(["today", "week", "month"] as const).map((timeframe) => (
        <TouchableOpacity
          key={timeframe}
          style={[
            styles.timeframeButton,
            selectedTimeframe === timeframe && styles.timeframeButtonActive,
          ]}
          onPress={() => setSelectedTimeframe(timeframe)}
        >
          <Text
            style={[
              styles.timeframeText,
              selectedTimeframe === timeframe && styles.timeframeTextActive,
            ]}
          >
            {timeframe.charAt(0).toUpperCase() + timeframe.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  if (!routeProviderRoute && !currentRoute) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: "Route Insights" }} />
        <View style={styles.emptyContainer}>
          <BarChart3 size={64} color="#9CA3AF" />
          <Text style={styles.emptyTitle}>No Route Data</Text>
          <Text style={styles.emptySubtitle}>
            Start a route to view AI-powered insights and recommendations
          </Text>
        </View>
      </View>
    );
  }

  // Use current optimized route if available, otherwise show route provider data
  const displayRoute = currentRoute || {
    stops: convertToOptimizationStops(),
    totalDistance: 25.4, // Mock data
    estimatedDuration: 480, // 8 hours in minutes
    fuelEstimate: 2.1,
    optimizationScore: 75,
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <Stack.Screen
        options={{
          title: "Route Insights",
          headerRight: () => (
            <TouchableOpacity onPress={loadInsights} disabled={loading}>
              <Zap size={24} color={loading ? "#9CA3AF" : "#3B82F6"} />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {renderTimeframeSelector()}

        <View style={styles.cardsContainer}>
          {insightCards.map(renderInsightCard)}
        </View>

        {renderOptimizationDemo()}
        {renderOptimizationMetrics()}
        {renderRecommendations()}
        {renderRiskFactors()}
        {renderTrafficInsights()}
        {renderRouteHistory()}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <BarChart3 size={20} color="#6B7280" />
            <Text style={styles.sectionTitle}>Route Performance</Text>
          </View>
          <LinearGradient
            colors={["#3B82F6", "#1D4ED8"]}
            style={styles.performanceCard}
          >
            <Text style={styles.performanceTitle}>Today&apos;s Route</Text>
            <View style={styles.performanceStats}>
              <View style={styles.performanceStat}>
                <Text style={styles.performanceValue}>
                  {displayRoute.stops.length}
                </Text>
                <Text style={styles.performanceLabel}>Stops</Text>
              </View>
              <View style={styles.performanceStat}>
                <Text style={styles.performanceValue}>
                  {displayRoute.totalDistance.toFixed(1)}
                </Text>
                <Text style={styles.performanceLabel}>Miles</Text>
              </View>
              <View style={styles.performanceStat}>
                <Text style={styles.performanceValue}>
                  {Math.round(displayRoute.estimatedDuration / 60)}
                </Text>
                <Text style={styles.performanceLabel}>Hours</Text>
              </View>
            </View>
          </LinearGradient>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  scrollView: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: "bold" as const,
    color: "#374151",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 24,
  },
  timeframeContainer: {
    flexDirection: "row",
    margin: 16,
    backgroundColor: "#E5E7EB",
    borderRadius: 12,
    padding: 4,
  },
  timeframeButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  timeframeButtonActive: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  timeframeText: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#6B7280",
  },
  timeframeTextActive: {
    color: "#374151",
  },
  cardsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    gap: 12,
  },
  insightCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  trendContainer: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: "#F0FDF4",
  },
  trendText: {
    fontSize: 12,
    fontWeight: "600" as const,
  },
  cardValue: {
    fontSize: 24,
    fontWeight: "bold" as const,
    color: "#111827",
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500" as const,
  },
  section: {
    margin: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold" as const,
    color: "#374151",
    marginLeft: 8,
  },
  recommendationItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  recommendationText: {
    flex: 1,
    fontSize: 14,
    color: "#374151",
    marginLeft: 8,
    lineHeight: 20,
  },
  emptyText: {
    fontSize: 14,
    color: "#9CA3AF",
    textAlign: "center",
    fontStyle: "italic",
  },
  riskItem: {
    flexDirection: "row",
    marginBottom: 12,
  },
  riskSeverity: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 12,
    minWidth: 60,
    alignItems: "center",
  },
  riskSeverityText: {
    fontSize: 10,
    fontWeight: "bold" as const,
  },
  riskContent: {
    flex: 1,
  },
  riskDescription: {
    fontSize: 14,
    color: "#374151",
    fontWeight: "500" as const,
    marginBottom: 4,
  },
  riskMitigation: {
    fontSize: 12,
    color: "#6B7280",
    lineHeight: 16,
  },
  noRiskContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
  },
  noRiskText: {
    fontSize: 16,
    color: "#10B981",
    fontWeight: "500" as const,
    marginLeft: 8,
  },
  trafficContainer: {
    gap: 12,
  },
  trafficItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  trafficLabel: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500" as const,
  },
  trafficBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  trafficBadgeText: {
    fontSize: 12,
    fontWeight: "bold" as const,
  },
  trafficValue: {
    fontSize: 16,
    color: "#374151",
    fontWeight: "600" as const,
  },
  performanceCard: {
    borderRadius: 16,
    padding: 20,
  },
  performanceTitle: {
    fontSize: 18,
    fontWeight: "bold" as const,
    color: "#FFFFFF",
    marginBottom: 16,
  },
  performanceStats: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  performanceStat: {
    alignItems: "center",
  },
  performanceValue: {
    fontSize: 24,
    fontWeight: "bold" as const,
    color: "#FFFFFF",
    marginBottom: 4,
  },
  performanceLabel: {
    fontSize: 12,
    color: "#BFDBFE",
    fontWeight: "500" as const,
  },
  demoButton: {
    marginBottom: 12,
  },
  demoButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
  },
  demoButtonText: {
    fontSize: 16,
    fontWeight: "bold" as const,
    color: "#FFFFFF",
  },
  demoDescription: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 16,
    marginTop: 8,
  },
  optimizationModes: {
    gap: 12,
    marginBottom: 12,
  },
  modeButton: {
    borderRadius: 12,
    overflow: "hidden",
  },
  modeButtonGradient: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  modeButtonText: {
    fontSize: 14,
    fontWeight: "bold" as const,
    color: "#FFFFFF",
    marginBottom: 2,
  },
  modeButtonSubtext: {
    fontSize: 11,
    color: "#FFFFFF",
    opacity: 0.8,
  },
  metricsContainer: {
    gap: 12,
  },
  metricItem: {
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  metricHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  metricTitle: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#374151",
  },
  metricDuration: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "500" as const,
  },
  metricDetails: {
    gap: 4,
  },
  metricAlgorithms: {
    fontSize: 12,
    color: "#059669",
    fontWeight: "500" as const,
  },
  metricStats: {
    fontSize: 11,
    color: "#6B7280",
  },
  metricFallbacks: {
    fontSize: 11,
    color: "#DC2626",
  },
  alternativesText: {
    fontSize: 11,
    color: "#3B82F6",
    fontStyle: "italic",
    marginTop: 4,
  },
  historyContainer: {
    gap: 12,
  },
  historyItem: {
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#374151",
  },
  historyScore: {
    fontSize: 16,
    fontWeight: "bold" as const,
    color: "#059669",
  },
  historyStats: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  historyStat: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "500" as const,
  },
});
