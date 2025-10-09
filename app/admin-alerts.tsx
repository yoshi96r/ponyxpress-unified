import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Bell,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Settings,
} from "lucide-react-native";

type AlertType = "critical" | "warning" | "info" | "success";

interface AlertRule {
  id: string;
  name: string;
  type: AlertType;
  enabled: boolean;
  description: string;
  threshold?: string;
  recipients: string[];
}

const mockAlertRules: AlertRule[] = [
  {
    id: "1",
    name: "Delivery Delay Alert",
    type: "warning",
    enabled: true,
    description: "Alert when delivery is delayed by more than 30 minutes",
    threshold: "30 minutes",
    recipients: ["supervisor@usps.gov", "dispatch@usps.gov"],
  },
  {
    id: "2",
    name: "Vehicle Breakdown",
    type: "critical",
    enabled: true,
    description: "Immediate alert for vehicle breakdowns",
    recipients: ["maintenance@usps.gov", "supervisor@usps.gov"],
  },
  {
    id: "3",
    name: "Route Completion",
    type: "success",
    enabled: false,
    description: "Notification when route is completed",
    recipients: ["supervisor@usps.gov"],
  },
  {
    id: "4",
    name: "Package Damage Report",
    type: "warning",
    enabled: true,
    description: "Alert for damaged package reports",
    recipients: ["quality@usps.gov", "supervisor@usps.gov"],
  },
];

const getAlertIcon = (type: AlertType) => {
  switch (type) {
    case "critical":
      return <XCircle size={20} color="#DC2626" />;
    case "warning":
      return <AlertTriangle size={20} color="#F59E0B" />;
    case "success":
      return <CheckCircle size={20} color="#10B981" />;
    default:
      return <Bell size={20} color="#3B82F6" />;
  }
};

const getAlertColor = (type: AlertType) => {
  switch (type) {
    case "critical":
      return "#FEE2E2";
    case "warning":
      return "#FEF3C7";
    case "success":
      return "#D1FAE5";
    default:
      return "#DBEAFE";
  }
};

export default function AdminAlertsScreen() {
  const [alertRules, setAlertRules] = useState<AlertRule[]>(mockAlertRules);

  const toggleAlert = (id: string) => {
    setAlertRules((prev) =>
      prev.map((rule) =>
        rule.id === id ? { ...rule, enabled: !rule.enabled } : rule,
      ),
    );
  };

  const configureAlert = (rule: AlertRule) => {
    Alert.alert("Configure Alert", `Configure settings for ${rule.name}`, [
      { text: "Cancel", style: "cancel" },
      { text: "Edit", onPress: () => console.log("Edit alert:", rule.id) },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Alert Management</Text>
          <Text style={styles.subtitle}>
            Configure system alerts and notifications
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Alert Rules</Text>
          {alertRules.map((rule) => (
            <View
              key={rule.id}
              style={[
                styles.alertCard,
                { backgroundColor: getAlertColor(rule.type) },
              ]}
            >
              <View style={styles.alertHeader}>
                <View style={styles.alertInfo}>
                  {getAlertIcon(rule.type)}
                  <Text style={styles.alertName}>{rule.name}</Text>
                </View>
                <Switch
                  value={rule.enabled}
                  onValueChange={() => toggleAlert(rule.id)}
                  trackColor={{ false: "#767577", true: "#003F87" }}
                  thumbColor={rule.enabled ? "#fff" : "#f4f3f4"}
                />
              </View>

              <Text style={styles.alertDescription}>{rule.description}</Text>

              {rule.threshold && (
                <Text style={styles.alertThreshold}>
                  Threshold: {rule.threshold}
                </Text>
              )}

              <View style={styles.recipientsContainer}>
                <Text style={styles.recipientsLabel}>Recipients:</Text>
                {rule.recipients.map((recipient, index) => (
                  <Text key={index} style={styles.recipient}>
                    {recipient}
                  </Text>
                ))}
              </View>

              <TouchableOpacity
                style={styles.configureButton}
                onPress={() => configureAlert(rule)}
              >
                <Settings size={16} color="#003F87" />
                <Text style={styles.configureText}>Configure</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Alert Statistics</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>24</Text>
              <Text style={styles.statLabel}>Alerts Today</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>156</Text>
              <Text style={styles.statLabel}>This Week</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>3</Text>
              <Text style={styles.statLabel}>Critical</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>98%</Text>
              <Text style={styles.statLabel}>Delivery Rate</Text>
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
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  alertHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  alertInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  alertName: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
    marginLeft: 8,
  },
  alertDescription: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 8,
  },
  alertThreshold: {
    fontSize: 12,
    color: "#9CA3AF",
    fontStyle: "italic" as const,
    marginBottom: 8,
  },
  recipientsContainer: {
    marginBottom: 12,
  },
  recipientsLabel: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: "#6B7280",
    marginBottom: 4,
  },
  recipient: {
    fontSize: 12,
    color: "#9CA3AF",
    marginLeft: 8,
  },
  configureButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    borderRadius: 6,
  },
  configureText: {
    fontSize: 12,
    color: "#003F87",
    marginLeft: 4,
    fontWeight: "600" as const,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: "45%",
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
  statValue: {
    fontSize: 24,
    fontWeight: "bold" as const,
    color: "#003F87",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "center" as const,
  },
});
