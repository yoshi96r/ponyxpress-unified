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
  BarChart3,
  TrendingUp,
  Target,
  Award,
  Users,
  Package,
} from "lucide-react-native";

interface KPIMetric {
  id: string;
  name: string;
  value: string;
  target: string;
  change: string;
  trend: "up" | "down" | "stable";
  status: "good" | "warning" | "critical";
}

const mockKPIs: KPIMetric[] = [
  {
    id: "1",
    name: "Delivery Success Rate",
    value: "98.5%",
    target: "98%",
    change: "+2.1%",
    trend: "up",
    status: "good",
  },
  {
    id: "2",
    name: "On-Time Delivery",
    value: "94.2%",
    target: "95%",
    change: "-0.8%",
    trend: "down",
    status: "warning",
  },
  {
    id: "3",
    name: "Customer Satisfaction",
    value: "4.7/5",
    target: "4.5/5",
    change: "+0.2",
    trend: "up",
    status: "good",
  },
  {
    id: "4",
    name: "Cost per Delivery",
    value: "$3.42",
    target: "$3.50",
    change: "-$0.15",
    trend: "up",
    status: "good",
  },
  {
    id: "5",
    name: "Driver Productivity",
    value: "87%",
    target: "85%",
    change: "+3%",
    trend: "up",
    status: "good",
  },
  {
    id: "6",
    name: "Vehicle Utilization",
    value: "82%",
    target: "90%",
    change: "-2%",
    trend: "down",
    status: "critical",
  },
];

export default function AdminKPIScreen() {
  const insets = useSafeAreaInsets();
  const [selectedPeriod, setSelectedPeriod] = useState<
    "day" | "week" | "month" | "quarter"
  >("month");

  const getStatusColor = (status: KPIMetric["status"]) => {
    switch (status) {
      case "good":
        return "#10B981";
      case "warning":
        return "#F59E0B";
      case "critical":
        return "#EF4444";
      default:
        return "#6B7280";
    }
  };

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

  const getKPIIcon = (name: string) => {
    if (name.includes("Delivery")) return <Package size={20} color="#003F87" />;
    if (name.includes("Customer")) return <Award size={20} color="#003F87" />;
    if (name.includes("Driver") || name.includes("Vehicle"))
      return <Users size={20} color="#003F87" />;
    return <Target size={20} color="#003F87" />;
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>KPI Dashboard</Text>
          <Text style={styles.subtitle}>Key Performance Indicators</Text>
        </View>

        <View style={styles.periodSelector}>
          {(["day", "week", "month", "quarter"] as const).map((period) => (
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

        <View style={styles.summaryGrid}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>6</Text>
            <Text style={styles.summaryLabel}>Total KPIs</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={[styles.summaryValue, { color: "#10B981" }]}>4</Text>
            <Text style={styles.summaryLabel}>On Target</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={[styles.summaryValue, { color: "#F59E0B" }]}>1</Text>
            <Text style={styles.summaryLabel}>Warning</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={[styles.summaryValue, { color: "#EF4444" }]}>1</Text>
            <Text style={styles.summaryLabel}>Critical</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Key Performance Indicators</Text>
          <View style={styles.kpiGrid}>
            {mockKPIs.map((kpi) => (
              <View key={kpi.id} style={styles.kpiCard}>
                <View style={styles.kpiHeader}>
                  <View style={styles.kpiInfo}>
                    {getKPIIcon(kpi.name)}
                    <Text style={styles.kpiName}>{kpi.name}</Text>
                  </View>
                  <View
                    style={[
                      styles.statusIndicator,
                      { backgroundColor: getStatusColor(kpi.status) },
                    ]}
                  />
                </View>

                <View style={styles.kpiMetrics}>
                  <View style={styles.kpiValue}>
                    <Text style={styles.currentValue}>{kpi.value}</Text>
                    <Text style={styles.targetValue}>Target: {kpi.target}</Text>
                  </View>
                  <View style={styles.kpiChange}>
                    <TrendingUp
                      size={16}
                      color={getTrendColor(kpi.trend)}
                      style={
                        kpi.trend === "down"
                          ? { transform: [{ rotate: "180deg" }] }
                          : {}
                      }
                    />
                    <Text
                      style={[
                        styles.changeText,
                        { color: getTrendColor(kpi.trend) },
                      ]}
                    >
                      {kpi.change}
                    </Text>
                  </View>
                </View>

                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width:
                          kpi.status === "good"
                            ? "85%"
                            : kpi.status === "warning"
                              ? "65%"
                              : "45%",
                        backgroundColor: getStatusColor(kpi.status),
                      },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Performance Trends</Text>
          <View style={styles.trendCard}>
            <View style={styles.trendHeader}>
              <BarChart3 size={24} color="#003F87" />
              <Text style={styles.trendTitle}>Monthly KPI Trends</Text>
            </View>
            <View style={styles.chartPlaceholder}>
              <Text style={styles.chartPlaceholderText}>
                KPI trend chart would go here
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Department Performance</Text>
          {[
            { department: "Operations", score: 92, kpis: 4, status: "good" },
            {
              department: "Customer Service",
              score: 88,
              kpis: 3,
              status: "good",
            },
            {
              department: "Fleet Management",
              score: 76,
              kpis: 2,
              status: "warning",
            },
            {
              department: "Quality Control",
              score: 94,
              kpis: 3,
              status: "good",
            },
          ].map((dept, index) => (
            <View key={`dept-${index}`} style={styles.deptCard}>
              <View style={styles.deptInfo}>
                <Text style={styles.deptName}>{dept.department}</Text>
                <Text style={styles.deptKpis}>{dept.kpis} KPIs</Text>
              </View>
              <View style={styles.deptMetrics}>
                <Text style={styles.deptScore}>{dept.score}%</Text>
                <View
                  style={[
                    styles.deptStatus,
                    {
                      backgroundColor:
                        getStatusColor(dept.status as KPIMetric["status"]) +
                        "20",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.deptStatusText,
                      {
                        color: getStatusColor(
                          dept.status as KPIMetric["status"],
                        ),
                      },
                    ]}
                  >
                    {dept.status}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Action Items</Text>
          {[
            {
              title: "Improve Vehicle Utilization",
              priority: "high",
              due: "This week",
              description: "Vehicle utilization is below target at 82%",
            },
            {
              title: "Optimize On-Time Delivery",
              priority: "medium",
              due: "Next week",
              description: "On-time delivery rate needs improvement",
            },
            {
              title: "Review Cost Efficiency",
              priority: "low",
              due: "This month",
              description: "Monitor cost per delivery trends",
            },
          ].map((action, index) => (
            <View key={`action-${index}`} style={styles.actionCard}>
              <View style={styles.actionHeader}>
                <Text style={styles.actionTitle}>{action.title}</Text>
                <View
                  style={[
                    styles.priorityBadge,
                    {
                      backgroundColor:
                        action.priority === "high"
                          ? "#FEE2E2"
                          : action.priority === "medium"
                            ? "#FEF3C7"
                            : "#F0FDF4",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.priorityText,
                      {
                        color:
                          action.priority === "high"
                            ? "#991B1B"
                            : action.priority === "medium"
                              ? "#92400E"
                              : "#166534",
                      },
                    ]}
                  >
                    {action.priority}
                  </Text>
                </View>
              </View>
              <Text style={styles.actionDescription}>{action.description}</Text>
              <Text style={styles.actionDue}>Due: {action.due}</Text>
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
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  periodButtonActive: {
    backgroundColor: "#003F87",
  },
  periodText: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: "#6B7280",
  },
  periodTextActive: {
    color: "#FFFFFF",
  },
  summaryGrid: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 32,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: "bold" as const,
    color: "#1F2937",
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 10,
    color: "#6B7280",
    textAlign: "center" as const,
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
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  kpiCard: {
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
  kpiHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  kpiInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  kpiName: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: "#1F2937",
    flex: 1,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  kpiMetrics: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 12,
  },
  kpiValue: {
    flex: 1,
  },
  currentValue: {
    fontSize: 20,
    fontWeight: "bold" as const,
    color: "#1F2937",
    marginBottom: 2,
  },
  targetValue: {
    fontSize: 10,
    color: "#6B7280",
  },
  kpiChange: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  changeText: {
    fontSize: 12,
    fontWeight: "600" as const,
  },
  progressBar: {
    height: 4,
    backgroundColor: "#E5E7EB",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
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
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  trendTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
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
  deptCard: {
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
  deptInfo: {
    flex: 1,
  },
  deptName: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
    marginBottom: 2,
  },
  deptKpis: {
    fontSize: 12,
    color: "#6B7280",
  },
  deptMetrics: {
    alignItems: "flex-end",
    gap: 8,
  },
  deptScore: {
    fontSize: 18,
    fontWeight: "bold" as const,
    color: "#003F87",
  },
  deptStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  deptStatusText: {
    fontSize: 10,
    fontWeight: "600" as const,
    textTransform: "capitalize" as const,
  },
  actionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
    flex: 1,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: "600" as const,
    textTransform: "uppercase" as const,
  },
  actionDescription: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 8,
  },
  actionDue: {
    fontSize: 12,
    color: "#9CA3AF",
    fontStyle: "italic" as const,
  },
});
