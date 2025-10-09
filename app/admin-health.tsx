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
  Activity,
  AlertCircle,
  CheckCircle,
  Server,
  Wifi,
  Database,
} from "lucide-react-native";

interface SystemHealth {
  id: string;
  service: string;
  status: "healthy" | "warning" | "critical";
  uptime: string;
  responseTime: string;
  lastCheck: string;
}

const mockSystemHealth: SystemHealth[] = [
  {
    id: "1",
    service: "API Gateway",
    status: "healthy",
    uptime: "99.9%",
    responseTime: "45ms",
    lastCheck: "2 min ago",
  },
  {
    id: "2",
    service: "Database",
    status: "healthy",
    uptime: "99.8%",
    responseTime: "12ms",
    lastCheck: "1 min ago",
  },
  {
    id: "3",
    service: "Route Optimization",
    status: "warning",
    uptime: "98.5%",
    responseTime: "156ms",
    lastCheck: "3 min ago",
  },
  {
    id: "4",
    service: "Notification Service",
    status: "healthy",
    uptime: "99.7%",
    responseTime: "23ms",
    lastCheck: "1 min ago",
  },
];

export default function AdminHealthScreen() {
  const insets = useSafeAreaInsets();
  const [selectedService, setSelectedService] = useState<string | null>(null);

  const getStatusColor = (status: SystemHealth["status"]) => {
    switch (status) {
      case "healthy":
        return "#10B981";
      case "warning":
        return "#F59E0B";
      case "critical":
        return "#EF4444";
      default:
        return "#6B7280";
    }
  };

  const getStatusIcon = (status: SystemHealth["status"]) => {
    switch (status) {
      case "healthy":
        return <CheckCircle size={20} color="#10B981" />;
      case "warning":
        return <AlertCircle size={20} color="#F59E0B" />;
      case "critical":
        return <AlertCircle size={20} color="#EF4444" />;
      default:
        return <Activity size={20} color="#6B7280" />;
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>System Health</Text>
          <Text style={styles.subtitle}>
            Monitor system performance and status
          </Text>
        </View>

        <View style={styles.overviewGrid}>
          <View style={styles.overviewCard}>
            <Server size={24} color="#10B981" />
            <Text style={styles.overviewValue}>4/4</Text>
            <Text style={styles.overviewLabel}>Services Online</Text>
          </View>
          <View style={styles.overviewCard}>
            <Activity size={24} color="#3B82F6" />
            <Text style={styles.overviewValue}>99.8%</Text>
            <Text style={styles.overviewLabel}>Overall Uptime</Text>
          </View>
          <View style={styles.overviewCard}>
            <Wifi size={24} color="#F59E0B" />
            <Text style={styles.overviewValue}>59ms</Text>
            <Text style={styles.overviewLabel}>Avg Response</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Service Status</Text>
          {mockSystemHealth.map((service) => (
            <TouchableOpacity
              key={service.id}
              style={[
                styles.serviceCard,
                selectedService === service.id && styles.serviceCardSelected,
              ]}
              onPress={() =>
                setSelectedService(
                  selectedService === service.id ? null : service.id,
                )
              }
            >
              <View style={styles.serviceHeader}>
                <View style={styles.serviceInfo}>
                  {getStatusIcon(service.status)}
                  <Text style={styles.serviceName}>{service.service}</Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(service.status) + "20" },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      { color: getStatusColor(service.status) },
                    ]}
                  >
                    {service.status}
                  </Text>
                </View>
              </View>

              <View style={styles.serviceMetrics}>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Uptime</Text>
                  <Text style={styles.metricValue}>{service.uptime}</Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Response</Text>
                  <Text style={styles.metricValue}>{service.responseTime}</Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Last Check</Text>
                  <Text style={styles.metricValue}>{service.lastCheck}</Text>
                </View>
              </View>

              {selectedService === service.id && (
                <View style={styles.serviceDetails}>
                  <Text style={styles.detailsTitle}>Service Details</Text>
                  <View style={styles.detailsGrid}>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>CPU Usage</Text>
                      <Text style={styles.detailValue}>23%</Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>Memory</Text>
                      <Text style={styles.detailValue}>1.2GB</Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>Requests/min</Text>
                      <Text style={styles.detailValue}>1,245</Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>Error Rate</Text>
                      <Text style={styles.detailValue}>0.02%</Text>
                    </View>
                  </View>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Incidents</Text>
          {[
            {
              title: "Route Optimization Slowdown",
              time: "2 hours ago",
              severity: "warning",
              resolved: true,
            },
            {
              title: "Database Connection Timeout",
              time: "1 day ago",
              severity: "critical",
              resolved: true,
            },
            {
              title: "API Rate Limit Exceeded",
              time: "3 days ago",
              severity: "warning",
              resolved: true,
            },
          ].map((incident, index) => (
            <View key={`incident-${index}`} style={styles.incidentCard}>
              <View style={styles.incidentHeader}>
                <View style={styles.incidentInfo}>
                  <AlertCircle
                    size={16}
                    color={
                      incident.severity === "critical" ? "#EF4444" : "#F59E0B"
                    }
                  />
                  <Text style={styles.incidentTitle}>{incident.title}</Text>
                </View>
                <Text style={styles.incidentTime}>{incident.time}</Text>
              </View>
              <View style={styles.incidentFooter}>
                <View
                  style={[
                    styles.severityBadge,
                    {
                      backgroundColor:
                        incident.severity === "critical"
                          ? "#FEE2E2"
                          : "#FEF3C7",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.severityText,
                      {
                        color:
                          incident.severity === "critical"
                            ? "#991B1B"
                            : "#92400E",
                      },
                    ]}
                  >
                    {incident.severity}
                  </Text>
                </View>
                {incident.resolved && (
                  <View style={styles.resolvedBadge}>
                    <CheckCircle size={12} color="#10B981" />
                    <Text style={styles.resolvedText}>Resolved</Text>
                  </View>
                )}
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Performance Metrics</Text>
          <View style={styles.performanceCard}>
            <View style={styles.performanceHeader}>
              <Database size={24} color="#003F87" />
              <Text style={styles.performanceTitle}>System Performance</Text>
            </View>
            <View style={styles.performanceGrid}>
              <View style={styles.performanceItem}>
                <Text style={styles.performanceValue}>2.3GB</Text>
                <Text style={styles.performanceLabel}>Memory Usage</Text>
              </View>
              <View style={styles.performanceItem}>
                <Text style={styles.performanceValue}>45%</Text>
                <Text style={styles.performanceLabel}>CPU Usage</Text>
              </View>
              <View style={styles.performanceItem}>
                <Text style={styles.performanceValue}>156GB</Text>
                <Text style={styles.performanceLabel}>Storage Used</Text>
              </View>
              <View style={styles.performanceItem}>
                <Text style={styles.performanceValue}>12.5k</Text>
                <Text style={styles.performanceLabel}>Active Sessions</Text>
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
  overviewGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 32,
  },
  overviewCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  overviewValue: {
    fontSize: 20,
    fontWeight: "bold" as const,
    color: "#1F2937",
    marginTop: 8,
    marginBottom: 4,
  },
  overviewLabel: {
    fontSize: 12,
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
  serviceCard: {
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
  serviceCardSelected: {
    borderWidth: 2,
    borderColor: "#003F87",
  },
  serviceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  serviceInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600" as const,
    textTransform: "capitalize" as const,
  },
  serviceMetrics: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  metric: {
    alignItems: "center",
  },
  metricLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  serviceDetails: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  detailsTitle: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#1F2937",
    marginBottom: 12,
  },
  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  detailItem: {
    flex: 1,
    minWidth: "40%",
    alignItems: "center",
  },
  detailLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#003F87",
  },
  incidentCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  incidentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  incidentInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  incidentTitle: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#1F2937",
    flex: 1,
  },
  incidentTime: {
    fontSize: 12,
    color: "#6B7280",
  },
  incidentFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  severityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  severityText: {
    fontSize: 10,
    fontWeight: "600" as const,
    textTransform: "uppercase" as const,
  },
  resolvedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  resolvedText: {
    fontSize: 10,
    color: "#10B981",
    fontWeight: "600" as const,
  },
  performanceCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  performanceHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  performanceTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  performanceGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  performanceItem: {
    flex: 1,
    minWidth: "40%",
    alignItems: "center",
  },
  performanceValue: {
    fontSize: 18,
    fontWeight: "bold" as const,
    color: "#003F87",
    marginBottom: 4,
  },
  performanceLabel: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "center" as const,
  },
});
