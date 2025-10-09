import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  DollarSign,
  TrendingDown,
  TrendingUp,
  Fuel,
  Truck,
  Calculator,
} from "lucide-react-native";

interface CostMetric {
  id: string;
  title: string;
  value: string;
  change: string;
  trend: "up" | "down" | "stable";
  icon: React.ReactNode;
}

const mockCostMetrics: CostMetric[] = [
  {
    id: "1",
    title: "Cost per Delivery",
    value: "$3.42",
    change: "-$0.15",
    trend: "down",
    icon: <DollarSign size={24} color="#10B981" />,
  },
  {
    id: "2",
    title: "Fuel Costs",
    value: "$1,245",
    change: "+$89",
    trend: "up",
    icon: <Fuel size={24} color="#EF4444" />,
  },
  {
    id: "3",
    title: "Vehicle Maintenance",
    value: "$892",
    change: "-$45",
    trend: "down",
    icon: <Truck size={24} color="#10B981" />,
  },
  {
    id: "4",
    title: "Total Operating Cost",
    value: "$12,456",
    change: "+$234",
    trend: "up",
    icon: <Calculator size={24} color="#F59E0B" />,
  },
];

export default function AdminCostsScreen() {
  const insets = useSafeAreaInsets();
  const [selectedPeriod, setSelectedPeriod] = useState<
    "week" | "month" | "quarter"
  >("month");

  const getTrendColor = (trend: "up" | "down" | "stable") => {
    switch (trend) {
      case "up":
        return "#EF4444";
      case "down":
        return "#10B981";
      default:
        return "#6B7280";
    }
  };

  const getTrendIcon = (trend: "up" | "down" | "stable") => {
    switch (trend) {
      case "up":
        return <TrendingUp size={16} color="#EF4444" />;
      case "down":
        return <TrendingDown size={16} color="#10B981" />;
      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Cost Analysis</Text>
          <Text style={styles.subtitle}>
            Monitor operational costs and efficiency
          </Text>
        </View>

        <View style={styles.periodSelector}>
          {(["week", "month", "quarter"] as const).map((period) => (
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
                  styles.periodText,
                  selectedPeriod === period && styles.periodTextActive,
                ]}
              >
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.metricsGrid}>
          {mockCostMetrics.map((metric) => (
            <View key={metric.id} style={styles.metricCard}>
              <View style={styles.metricHeader}>
                {metric.icon}
                <View style={styles.metricChange}>
                  {getTrendIcon(metric.trend)}
                  <Text
                    style={[
                      styles.changeText,
                      { color: getTrendColor(metric.trend) },
                    ]}
                  >
                    {metric.change}
                  </Text>
                </View>
              </View>
              <Text style={styles.metricValue}>{metric.value}</Text>
              <Text style={styles.metricTitle}>{metric.title}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cost Breakdown</Text>
          <View style={styles.breakdownCard}>
            {[
              {
                category: "Fuel",
                amount: "$1,245",
                percentage: 35,
                color: "#EF4444",
              },
              {
                category: "Maintenance",
                amount: "$892",
                percentage: 25,
                color: "#F59E0B",
              },
              {
                category: "Labor",
                amount: "$1,789",
                percentage: 50,
                color: "#3B82F6",
              },
              {
                category: "Insurance",
                amount: "$456",
                percentage: 13,
                color: "#8B5CF6",
              },
              {
                category: "Other",
                amount: "$234",
                percentage: 7,
                color: "#6B7280",
              },
            ].map((item) => (
              <View key={item.category} style={styles.breakdownItem}>
                <View style={styles.breakdownInfo}>
                  <View
                    style={[
                      styles.colorIndicator,
                      { backgroundColor: item.color },
                    ]}
                  />
                  <Text style={styles.breakdownCategory}>{item.category}</Text>
                </View>
                <View style={styles.breakdownMetrics}>
                  <Text style={styles.breakdownAmount}>{item.amount}</Text>
                  <Text style={styles.breakdownPercentage}>
                    {item.percentage}%
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cost Efficiency Trends</Text>
          <View style={styles.trendCard}>
            <View style={styles.trendHeader}>
              <Text style={styles.trendTitle}>Monthly Cost per Delivery</Text>
              <View style={styles.trendIndicator}>
                <TrendingDown size={16} color="#10B981" />
                <Text style={styles.trendText}>-4.2%</Text>
              </View>
            </View>
            <View style={styles.chartPlaceholder}>
              <Text style={styles.chartPlaceholderText}>
                Cost trend chart would go here
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Route Cost Analysis</Text>
          {[
            {
              route: "Route 23A",
              cost: "$245",
              efficiency: "High",
              savings: "+$23",
            },
            {
              route: "Route 15C",
              cost: "$289",
              efficiency: "Medium",
              savings: "+$12",
            },
            {
              route: "Route 31B",
              cost: "$312",
              efficiency: "Low",
              savings: "-$18",
            },
            {
              route: "Route 47D",
              cost: "$267",
              efficiency: "High",
              savings: "+$31",
            },
          ].map((route) => (
            <View key={route.route} style={styles.routeCard}>
              <View style={styles.routeInfo}>
                <Text style={styles.routeName}>{route.route}</Text>
                <View
                  style={[
                    styles.efficiencyBadge,
                    {
                      backgroundColor:
                        route.efficiency === "High"
                          ? "#D1FAE5"
                          : route.efficiency === "Medium"
                            ? "#FEF3C7"
                            : "#FEE2E2",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.efficiencyText,
                      {
                        color:
                          route.efficiency === "High"
                            ? "#065F46"
                            : route.efficiency === "Medium"
                              ? "#92400E"
                              : "#991B1B",
                      },
                    ]}
                  >
                    {route.efficiency}
                  </Text>
                </View>
              </View>
              <View style={styles.routeMetrics}>
                <Text style={styles.routeCost}>{route.cost}</Text>
                <Text
                  style={[
                    styles.routeSavings,
                    {
                      color: route.savings.startsWith("+")
                        ? "#10B981"
                        : "#EF4444",
                    },
                  ]}
                >
                  {route.savings}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Budget vs Actual</Text>
          <View style={styles.budgetCard}>
            <View style={styles.budgetRow}>
              <Text style={styles.budgetLabel}>Monthly Budget</Text>
              <Text style={styles.budgetValue}>$15,000</Text>
            </View>
            <View style={styles.budgetRow}>
              <Text style={styles.budgetLabel}>Actual Spend</Text>
              <Text style={[styles.budgetValue, { color: "#EF4444" }]}>
                $12,456
              </Text>
            </View>
            <View style={styles.budgetRow}>
              <Text style={styles.budgetLabel}>Remaining</Text>
              <Text style={[styles.budgetValue, { color: "#10B981" }]}>
                $2,544
              </Text>
            </View>
            <View style={styles.budgetProgress}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: "83%" }]} />
              </View>
              <Text style={styles.progressText}>83% of budget used</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold" as const,
    color: "#1F2937",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
  },
  periodSelector: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  periodButtonActive: {
    backgroundColor: "#003F87",
  },
  periodText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#6B7280",
  },
  periodTextActive: {
    color: "#FFFFFF",
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 32,
  },
  metricCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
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
  metricChange: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  changeText: {
    fontSize: 12,
    fontWeight: "600" as const,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: "bold" as const,
    color: "#1F2937",
    marginBottom: 4,
  },
  metricTitle: {
    fontSize: 12,
    color: "#6B7280",
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600" as const,
    color: "#1F2937",
    marginBottom: 16,
  },
  breakdownCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  breakdownItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  breakdownInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  colorIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  breakdownCategory: {
    fontSize: 16,
    color: "#1F2937",
    fontWeight: "500" as const,
  },
  breakdownMetrics: {
    alignItems: "flex-end",
  },
  breakdownAmount: {
    fontSize: 16,
    fontWeight: "bold" as const,
    color: "#1F2937",
  },
  breakdownPercentage: {
    fontSize: 12,
    color: "#6B7280",
  },
  trendCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  trendHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  trendTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  trendIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  trendText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#10B981",
  },
  chartPlaceholder: {
    height: 150,
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  chartPlaceholderText: {
    fontSize: 14,
    color: "#6B7280",
  },
  routeCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  routeInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  routeName: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  efficiencyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  efficiencyText: {
    fontSize: 12,
    fontWeight: "600" as const,
  },
  routeMetrics: {
    alignItems: "flex-end",
  },
  routeCost: {
    fontSize: 16,
    fontWeight: "bold" as const,
    color: "#1F2937",
  },
  routeSavings: {
    fontSize: 12,
    fontWeight: "600" as const,
  },
  budgetCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  budgetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  budgetLabel: {
    fontSize: 16,
    color: "#6B7280",
  },
  budgetValue: {
    fontSize: 16,
    fontWeight: "bold" as const,
    color: "#1F2937",
  },
  budgetProgress: {
    marginTop: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: "#E5E7EB",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#003F87",
  },
  progressText: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 8,
    textAlign: "center" as const,
  },
});
