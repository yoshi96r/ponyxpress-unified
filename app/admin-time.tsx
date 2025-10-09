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
  Clock,
  Calendar,
  Users,
  TrendingUp,
  BarChart3,
  PieChart,
} from "lucide-react-native";

interface TimeMetric {
  id: string;
  title: string;
  value: string;
  change: string;
  trend: "up" | "down" | "stable";
}

const mockTimeMetrics: TimeMetric[] = [
  {
    id: "1",
    title: "Average Work Hours",
    value: "8.2h",
    change: "+0.3h",
    trend: "up",
  },
  {
    id: "2",
    title: "Break Compliance",
    value: "94%",
    change: "+2%",
    trend: "up",
  },
  {
    id: "3",
    title: "Overtime Hours",
    value: "12.5h",
    change: "-2.1h",
    trend: "down",
  },
  {
    id: "4",
    title: "On-Time Starts",
    value: "96%",
    change: "+1%",
    trend: "up",
  },
];

export default function AdminTimeScreen() {
  const insets = useSafeAreaInsets();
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
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Time Management</Text>
          <Text style={styles.subtitle}>Monitor work hours and compliance</Text>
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
          {mockTimeMetrics.map((metric) => (
            <View key={metric.id} style={styles.metricCard}>
              <View style={styles.metricHeader}>
                <Clock size={20} color="#003F87" />
                <Text
                  style={[
                    styles.changeText,
                    { color: getTrendColor(metric.trend) },
                  ]}
                >
                  {metric.change}
                </Text>
              </View>
              <Text style={styles.metricValue}>{metric.value}</Text>
              <Text style={styles.metricTitle}>{metric.title}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Time Tracking Overview</Text>
          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <BarChart3 size={24} color="#003F87" />
              <Text style={styles.chartTitle}>Daily Hours Distribution</Text>
            </View>
            <View style={styles.chartPlaceholder}>
              <Text style={styles.chartPlaceholderText}>
                Chart visualization would go here
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Break Compliance</Text>
          <View style={styles.complianceGrid}>
            <View style={styles.complianceCard}>
              <PieChart size={32} color="#10B981" />
              <Text style={styles.complianceValue}>94%</Text>
              <Text style={styles.complianceLabel}>Compliant</Text>
            </View>
            <View style={styles.complianceCard}>
              <Users size={32} color="#F59E0B" />
              <Text style={styles.complianceValue}>6%</Text>
              <Text style={styles.complianceLabel}>Non-Compliant</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Time Entries</Text>
          {[
            {
              driver: "John Smith",
              date: "Today",
              hours: "8.5h",
              status: "Complete",
            },
            {
              driver: "Sarah Johnson",
              date: "Today",
              hours: "7.8h",
              status: "In Progress",
            },
            {
              driver: "Mike Davis",
              date: "Yesterday",
              hours: "9.2h",
              status: "Overtime",
            },
            {
              driver: "Lisa Wilson",
              date: "Yesterday",
              hours: "8.0h",
              status: "Complete",
            },
          ].map((entry, index) => (
            <View key={`entry-${index}`} style={styles.entryCard}>
              <View style={styles.entryHeader}>
                <View style={styles.entryInfo}>
                  <Text style={styles.entryDriver}>{entry.driver}</Text>
                  <Text style={styles.entryDate}>{entry.date}</Text>
                </View>
                <View style={styles.entryMetrics}>
                  <Text style={styles.entryHours}>{entry.hours}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor:
                          entry.status === "Complete"
                            ? "#D1FAE5"
                            : entry.status === "In Progress"
                              ? "#FEF3C7"
                              : "#FEE2E2",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        {
                          color:
                            entry.status === "Complete"
                              ? "#065F46"
                              : entry.status === "In Progress"
                                ? "#92400E"
                                : "#991B1B",
                        },
                      ]}
                    >
                      {entry.status}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overtime Analysis</Text>
          <View style={styles.overtimeCard}>
            <View style={styles.overtimeHeader}>
              <TrendingUp size={24} color="#F59E0B" />
              <Text style={styles.overtimeTitle}>Weekly Overtime Trend</Text>
            </View>
            <View style={styles.overtimeStats}>
              <View style={styles.overtimeStat}>
                <Text style={styles.overtimeValue}>12.5h</Text>
                <Text style={styles.overtimeLabel}>This Week</Text>
              </View>
              <View style={styles.overtimeStat}>
                <Text style={styles.overtimeValue}>14.6h</Text>
                <Text style={styles.overtimeLabel}>Last Week</Text>
              </View>
              <View style={styles.overtimeStat}>
                <Text style={[styles.overtimeValue, { color: "#10B981" }]}>
                  -14%
                </Text>
                <Text style={styles.overtimeLabel}>Change</Text>
              </View>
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
  chartCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 8,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  chartPlaceholder: {
    height: 200,
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  chartPlaceholderText: {
    fontSize: 14,
    color: "#6B7280",
  },
  complianceGrid: {
    flexDirection: "row",
    gap: 16,
  },
  complianceCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  complianceValue: {
    fontSize: 28,
    fontWeight: "bold" as const,
    color: "#1F2937",
    marginTop: 8,
    marginBottom: 4,
  },
  complianceLabel: {
    fontSize: 14,
    color: "#6B7280",
  },
  entryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  entryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  entryInfo: {
    flex: 1,
  },
  entryDriver: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
    marginBottom: 2,
  },
  entryDate: {
    fontSize: 14,
    color: "#6B7280",
  },
  entryMetrics: {
    alignItems: "flex-end",
    gap: 8,
  },
  entryHours: {
    fontSize: 16,
    fontWeight: "bold" as const,
    color: "#003F87",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600" as const,
  },
  overtimeCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  overtimeHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 8,
  },
  overtimeTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  overtimeStats: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  overtimeStat: {
    alignItems: "center",
  },
  overtimeValue: {
    fontSize: 20,
    fontWeight: "bold" as const,
    color: "#F59E0B",
    marginBottom: 4,
  },
  overtimeLabel: {
    fontSize: 12,
    color: "#6B7280",
  },
});
