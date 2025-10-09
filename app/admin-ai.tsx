import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Brain,
  Settings,
  Zap,
  Target,
  TrendingUp,
  Activity,
} from "lucide-react-native";

interface AIService {
  id: string;
  name: string;
  status: "active" | "inactive" | "training";
  accuracy: string;
  lastTrained: string;
  enabled: boolean;
}

const mockAIServices: AIService[] = [
  {
    id: "1",
    name: "Route Optimization AI",
    status: "active",
    accuracy: "94.2%",
    lastTrained: "2 days ago",
    enabled: true,
  },
  {
    id: "2",
    name: "Delivery Time Prediction",
    status: "active",
    accuracy: "89.7%",
    lastTrained: "1 week ago",
    enabled: true,
  },
  {
    id: "3",
    name: "Package Damage Detection",
    status: "training",
    accuracy: "87.3%",
    lastTrained: "3 days ago",
    enabled: false,
  },
  {
    id: "4",
    name: "Customer Behavior Analysis",
    status: "inactive",
    accuracy: "91.8%",
    lastTrained: "2 weeks ago",
    enabled: false,
  },
];

export default function AdminAIScreen() {
  const insets = useSafeAreaInsets();
  const [services, setServices] = useState<AIService[]>(mockAIServices);

  const toggleService = (id: string) => {
    setServices((prev) =>
      prev.map((service) =>
        service.id === id ? { ...service, enabled: !service.enabled } : service,
      ),
    );
  };

  const getStatusColor = (status: AIService["status"]) => {
    switch (status) {
      case "active":
        return "#10B981";
      case "training":
        return "#F59E0B";
      case "inactive":
        return "#6B7280";
      default:
        return "#6B7280";
    }
  };

  const getStatusIcon = (status: AIService["status"]) => {
    switch (status) {
      case "active":
        return <Activity size={16} color="#10B981" />;
      case "training":
        return <TrendingUp size={16} color="#F59E0B" />;
      case "inactive":
        return <Activity size={16} color="#6B7280" />;
      default:
        return <Activity size={16} color="#6B7280" />;
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>AI Configuration</Text>
          <Text style={styles.subtitle}>Manage AI services and models</Text>
        </View>

        <View style={styles.overviewGrid}>
          <View style={styles.overviewCard}>
            <Brain size={24} color="#003F87" />
            <Text style={styles.overviewValue}>4</Text>
            <Text style={styles.overviewLabel}>AI Models</Text>
          </View>
          <View style={styles.overviewCard}>
            <Zap size={24} color="#10B981" />
            <Text style={styles.overviewValue}>2</Text>
            <Text style={styles.overviewLabel}>Active Services</Text>
          </View>
          <View style={styles.overviewCard}>
            <Target size={24} color="#F59E0B" />
            <Text style={styles.overviewValue}>90.7%</Text>
            <Text style={styles.overviewLabel}>Avg Accuracy</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI Services</Text>
          {services.map((service) => (
            <View key={service.id} style={styles.serviceCard}>
              <View style={styles.serviceHeader}>
                <View style={styles.serviceInfo}>
                  <Brain size={20} color="#003F87" />
                  <View style={styles.serviceDetails}>
                    <Text style={styles.serviceName}>{service.name}</Text>
                    <View style={styles.serviceStatus}>
                      {getStatusIcon(service.status)}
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
                </View>
                <Switch
                  value={service.enabled}
                  onValueChange={() => toggleService(service.id)}
                  trackColor={{ false: "#767577", true: "#003F87" }}
                  thumbColor={service.enabled ? "#fff" : "#f4f3f4"}
                />
              </View>

              <View style={styles.serviceMetrics}>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Accuracy</Text>
                  <Text style={styles.metricValue}>{service.accuracy}</Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Last Trained</Text>
                  <Text style={styles.metricValue}>{service.lastTrained}</Text>
                </View>
              </View>

              <View style={styles.serviceActions}>
                <TouchableOpacity style={styles.actionButton}>
                  <Settings size={16} color="#003F87" />
                  <Text style={styles.actionText}>Configure</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton}>
                  <TrendingUp size={16} color="#003F87" />
                  <Text style={styles.actionText}>Retrain</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Model Performance</Text>
          <View style={styles.performanceCard}>
            <View style={styles.performanceHeader}>
              <Target size={24} color="#003F87" />
              <Text style={styles.performanceTitle}>Accuracy Trends</Text>
            </View>
            <View style={styles.chartPlaceholder}>
              <Text style={styles.chartPlaceholderText}>
                Performance chart would go here
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Training Queue</Text>
          {[
            {
              model: "Route Optimization AI",
              status: "queued",
              eta: "2 hours",
            },
            {
              model: "Package Damage Detection",
              status: "training",
              eta: "45 minutes",
            },
            {
              model: "Customer Behavior Analysis",
              status: "completed",
              eta: "Done",
            },
          ].map((item, index) => (
            <View key={`training-${index}`} style={styles.trainingCard}>
              <View style={styles.trainingInfo}>
                <Text style={styles.trainingModel}>{item.model}</Text>
                <View
                  style={[
                    styles.trainingStatus,
                    {
                      backgroundColor:
                        item.status === "completed"
                          ? "#D1FAE5"
                          : item.status === "training"
                            ? "#FEF3C7"
                            : "#F3F4F6",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.trainingStatusText,
                      {
                        color:
                          item.status === "completed"
                            ? "#065F46"
                            : item.status === "training"
                              ? "#92400E"
                              : "#6B7280",
                      },
                    ]}
                  >
                    {item.status}
                  </Text>
                </View>
              </View>
              <Text style={styles.trainingEta}>ETA: {item.eta}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Resources</Text>
          <View style={styles.resourcesCard}>
            <View style={styles.resourceItem}>
              <Text style={styles.resourceLabel}>GPU Usage</Text>
              <View style={styles.resourceBar}>
                <View
                  style={[
                    styles.resourceFill,
                    { width: "67%", backgroundColor: "#3B82F6" },
                  ]}
                />
              </View>
              <Text style={styles.resourceValue}>67%</Text>
            </View>
            <View style={styles.resourceItem}>
              <Text style={styles.resourceLabel}>Memory</Text>
              <View style={styles.resourceBar}>
                <View
                  style={[
                    styles.resourceFill,
                    { width: "45%", backgroundColor: "#10B981" },
                  ]}
                />
              </View>
              <Text style={styles.resourceValue}>45%</Text>
            </View>
            <View style={styles.resourceItem}>
              <Text style={styles.resourceLabel}>Storage</Text>
              <View style={styles.resourceBar}>
                <View
                  style={[
                    styles.resourceFill,
                    { width: "82%", backgroundColor: "#F59E0B" },
                  ]}
                />
              </View>
              <Text style={styles.resourceValue}>82%</Text>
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
  serviceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  serviceInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  serviceDetails: {
    flex: 1,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
    marginBottom: 4,
  },
  serviceStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500" as const,
    textTransform: "capitalize" as const,
  },
  serviceMetrics: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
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
  serviceActions: {
    flexDirection: "row",
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    gap: 6,
  },
  actionText: {
    fontSize: 12,
    color: "#003F87",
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
  trainingCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  trainingInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  trainingModel: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#1F2937",
    flex: 1,
  },
  trainingStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  trainingStatusText: {
    fontSize: 12,
    fontWeight: "600" as const,
    textTransform: "capitalize" as const,
  },
  trainingEta: {
    fontSize: 12,
    color: "#6B7280",
  },
  resourcesCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resourceItem: {
    marginBottom: 16,
  },
  resourceLabel: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#1F2937",
    marginBottom: 8,
  },
  resourceBar: {
    height: 8,
    backgroundColor: "#E5E7EB",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 4,
  },
  resourceFill: {
    height: "100%",
  },
  resourceValue: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "right" as const,
  },
});
