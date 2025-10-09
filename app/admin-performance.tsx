import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  TrendingUp,
  Clock,
  DollarSign,
  Target,
  Award,
  AlertCircle,
} from "lucide-react-native";

interface PerformanceMetric {
  id: string;
  title: string;
  value: string;
  change: string;
  trend: "up" | "down" | "stable";
  icon: React.ReactNode;
}

const mockMetrics: PerformanceMetric[] = [
  {
    id: "1",
    title: "Delivery Success Rate",
    value: "98.5%",
    change: "+2.1%",
    trend: "up",
    icon: <Target size={24} color="#10B981" />,
  },
  {
    id: "2",
    title: "Average Delivery Time",
    value: "24.3 min",
    change: "-1.2 min",
    trend: "up",
    icon: <Clock size={24} color="#3B82F6" />,
  },
  {
    id: "3",
    title: "Cost per Delivery",
    value: "$3.42",
    change: "-$0.15",
    trend: "up",
    icon: <DollarSign size={24} color="#F59E0B" />,
  },
  {
    id: "4",
    title: "Driver Satisfaction",
    value: "4.7/5",
    change: "+0.2",
    trend: "up",
    icon: <Award size={24} color="#8B5CF6" />,
  },
];

export default function AdminPerformanceScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState<
    "day" | "week" | "month"
  >("week");

  const getTrendColor = (trend: "up" | "down" | "stable") => {
    switch (trend) {
      case "up":
        return "#10B981";
      case "down":
        return "#EF4444";
      default:
        return "#6B7280";
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Performance Insights</Text>
          <Text style={styles.subtitle}>
            Monitor system performance and KPIs
          </Text>
        </View>

        <View style={styles.periodSelector}>
          {(["day", "week", "month"] as const).map((period) => (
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
          {mockMetrics.map((metric) => (
            <View key={metric.id} style={styles.metricCard}>
              <View style={styles.metricHeader}>
                {metric.icon}
                <View style={styles.metricChange}>
                  <TrendingUp size={16} color={getTrendColor(metric.trend)} />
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
          <Text style={styles.sectionTitle}>Performance Alerts</Text>
          <View style={styles.alertCard}>
            <AlertCircle size={20} color="#F59E0B" />
            <View style={styles.alertContent}>
              <Text style={styles.alertTitle}>
                Route Efficiency Below Target
              </Text>
              <Text style={styles.alertDescription}>
                Route 47B is performing 15% below efficiency target
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Top Performing Routes</Text>
          {[
            { route: "Route 23A", efficiency: "99.2%", driver: "John Smith" },
            {
              route: "Route 15C",
              efficiency: "98.8%",
              driver: "Sarah Johnson",
            },
            { route: "Route 31B", efficiency: "98.5%", driver: "Mike Davis" },
          ].map((item, index) => (
            <View key={item.route} style={styles.routeCard}>
              <View style={styles.routeRank}>
                <Text style={styles.rankNumber}>{index + 1}</Text>
              </View>
              <View style={styles.routeInfo}>
                <Text style={styles.routeName}>{item.route}</Text>
                <Text style={styles.driverName}>{item.driver}</Text>
              </View>
              <Text style={styles.efficiency}>{item.efficiency}</Text>
            </View>
          ))}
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
  alertCard: {
    flexDirection: "row",
    backgroundColor: "#FEF3C7",
    padding: 16,
    borderRadius: 12,
    alignItems: "flex-start",
    gap: 12,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#92400E",
    marginBottom: 4,
  },
  alertDescription: {
    fontSize: 14,
    color: "#A16207",
  },
  routeCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  routeRank: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#003F87",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  rankNumber: {
    fontSize: 16,
    fontWeight: "bold" as const,
    color: "#FFFFFF",
  },
  routeInfo: {
    flex: 1,
  },
  routeName: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  driverName: {
    fontSize: 14,
    color: "#6B7280",
  },
  efficiency: {
    fontSize: 16,
    fontWeight: "bold" as const,
    color: "#10B981",
  },
});
