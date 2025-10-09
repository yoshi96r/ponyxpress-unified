import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
} from "react-native";
import {
  Shield,
  Lock,
  Eye,
  EyeOff,
  Key,
  UserCheck,
  AlertTriangle,
  CheckCircle,
  Clock,
  Activity,
  Database,
  Wifi,
  WifiOff,
} from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface SecurityEvent {
  id: string;
  type: "login" | "access_denied" | "data_breach" | "system_alert";
  user: string;
  timestamp: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  resolved: boolean;
}

interface SecuritySetting {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  category: "authentication" | "access" | "monitoring" | "encryption";
}

export default function AdminSecurityScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<
    "overview" | "events" | "settings"
  >("overview");
  const [searchQuery, setSearchQuery] = useState("");

  const [securityEvents] = useState<SecurityEvent[]>([
    {
      id: "1",
      type: "login",
      user: "admin@usps.gov",
      timestamp: "2024-01-15 14:30:22",
      description: "Successful admin login from IP 192.168.1.100",
      severity: "low",
      resolved: true,
    },
    {
      id: "2",
      type: "access_denied",
      user: "driver.smith@usps.gov",
      timestamp: "2024-01-15 13:45:10",
      description: "Attempted access to admin panel without permissions",
      severity: "medium",
      resolved: false,
    },
    {
      id: "3",
      type: "system_alert",
      user: "system",
      timestamp: "2024-01-15 12:15:33",
      description: "Multiple failed login attempts detected",
      severity: "high",
      resolved: false,
    },
    {
      id: "4",
      type: "data_breach",
      user: "unknown",
      timestamp: "2024-01-15 11:20:45",
      description: "Suspicious data access pattern detected",
      severity: "critical",
      resolved: false,
    },
  ]);

  const [securitySettings, setSecuritySettings] = useState<SecuritySetting[]>([
    {
      id: "1",
      name: "Two-Factor Authentication",
      description: "Require 2FA for all admin accounts",
      enabled: true,
      category: "authentication",
    },
    {
      id: "2",
      name: "Session Timeout",
      description: "Auto-logout after 30 minutes of inactivity",
      enabled: true,
      category: "authentication",
    },
    {
      id: "3",
      name: "IP Whitelist",
      description: "Restrict access to approved IP addresses",
      enabled: false,
      category: "access",
    },
    {
      id: "4",
      name: "Audit Logging",
      description: "Log all user actions and system events",
      enabled: true,
      category: "monitoring",
    },
    {
      id: "5",
      name: "Data Encryption",
      description: "Encrypt sensitive data at rest and in transit",
      enabled: true,
      category: "encryption",
    },
    {
      id: "6",
      name: "Intrusion Detection",
      description: "Monitor for suspicious activity patterns",
      enabled: true,
      category: "monitoring",
    },
  ]);

  const getSeverityColor = (severity: SecurityEvent["severity"]) => {
    switch (severity) {
      case "low":
        return "#4CAF50";
      case "medium":
        return "#FF9800";
      case "high":
        return "#F44336";
      case "critical":
        return "#9C27B0";
      default:
        return "#666";
    }
  };

  const getEventIcon = (type: SecurityEvent["type"]) => {
    switch (type) {
      case "login":
        return UserCheck;
      case "access_denied":
        return Lock;
      case "data_breach":
        return AlertTriangle;
      case "system_alert":
        return Activity;
      default:
        return Shield;
    }
  };

  const getCategoryIcon = (category: SecuritySetting["category"]) => {
    switch (category) {
      case "authentication":
        return Key;
      case "access":
        return Lock;
      case "monitoring":
        return Eye;
      case "encryption":
        return Shield;
      default:
        return Shield;
    }
  };

  const toggleSetting = (settingId: string) => {
    setSecuritySettings((prev) =>
      prev.map((setting) =>
        setting.id === settingId
          ? { ...setting, enabled: !setting.enabled }
          : setting,
      ),
    );
  };

  const filteredEvents = securityEvents.filter(
    (event) =>
      event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.user.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const renderOverview = () => (
    <View style={styles.overviewContainer}>
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Shield size={24} color="#4CAF50" />
          <Text style={styles.statValue}>98.5%</Text>
          <Text style={styles.statLabel}>Security Score</Text>
        </View>

        <View style={styles.statCard}>
          <AlertTriangle size={24} color="#F44336" />
          <Text style={styles.statValue}>3</Text>
          <Text style={styles.statLabel}>Active Threats</Text>
        </View>

        <View style={styles.statCard}>
          <Activity size={24} color="#2196F3" />
          <Text style={styles.statValue}>156</Text>
          <Text style={styles.statLabel}>Active Sessions</Text>
        </View>

        <View style={styles.statCard}>
          <Database size={24} color="#9C27B0" />
          <Text style={styles.statValue}>99.9%</Text>
          <Text style={styles.statLabel}>Data Integrity</Text>
        </View>
      </View>

      <View style={styles.systemStatus}>
        <Text style={styles.sectionTitle}>System Status</Text>

        <View style={styles.statusItem}>
          <View style={styles.statusInfo}>
            <Wifi size={20} color="#4CAF50" />
            <Text style={styles.statusText}>Network Security</Text>
          </View>
          <View
            style={[styles.statusIndicator, { backgroundColor: "#4CAF50" }]}
          />
        </View>

        <View style={styles.statusItem}>
          <View style={styles.statusInfo}>
            <Shield size={20} color="#4CAF50" />
            <Text style={styles.statusText}>Firewall</Text>
          </View>
          <View
            style={[styles.statusIndicator, { backgroundColor: "#4CAF50" }]}
          />
        </View>

        <View style={styles.statusItem}>
          <View style={styles.statusInfo}>
            <Lock size={20} color="#4CAF50" />
            <Text style={styles.statusText}>Encryption</Text>
          </View>
          <View
            style={[styles.statusIndicator, { backgroundColor: "#4CAF50" }]}
          />
        </View>

        <View style={styles.statusItem}>
          <View style={styles.statusInfo}>
            <Eye size={20} color="#FF9800" />
            <Text style={styles.statusText}>Monitoring</Text>
          </View>
          <View
            style={[styles.statusIndicator, { backgroundColor: "#FF9800" }]}
          />
        </View>
      </View>

      <View style={styles.recentAlerts}>
        <Text style={styles.sectionTitle}>Recent Security Alerts</Text>

        {securityEvents.slice(0, 3).map((event) => {
          const IconComponent = getEventIcon(event.type);
          return (
            <View key={event.id} style={styles.alertItem}>
              <View
                style={[
                  styles.alertIcon,
                  { backgroundColor: `${getSeverityColor(event.severity)}20` },
                ]}
              >
                <IconComponent
                  size={16}
                  color={getSeverityColor(event.severity)}
                />
              </View>
              <View style={styles.alertContent}>
                <Text style={styles.alertDescription}>{event.description}</Text>
                <Text style={styles.alertTime}>{event.timestamp}</Text>
              </View>
              {!event.resolved && (
                <View style={styles.unresolvedBadge}>
                  <Text style={styles.unresolvedText}>!</Text>
                </View>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );

  const renderEvents = () => (
    <View style={styles.eventsContainer}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search security events..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <ScrollView style={styles.eventsList}>
        {filteredEvents.map((event) => {
          const IconComponent = getEventIcon(event.type);
          return (
            <View key={event.id} style={styles.eventCard}>
              <View style={styles.eventHeader}>
                <View
                  style={[
                    styles.eventIcon,
                    {
                      backgroundColor: `${getSeverityColor(event.severity)}20`,
                    },
                  ]}
                >
                  <IconComponent
                    size={20}
                    color={getSeverityColor(event.severity)}
                  />
                </View>
                <View style={styles.eventInfo}>
                  <Text style={styles.eventUser}>{event.user}</Text>
                  <Text style={styles.eventTime}>{event.timestamp}</Text>
                </View>
                <View
                  style={[
                    styles.severityBadge,
                    { backgroundColor: getSeverityColor(event.severity) },
                  ]}
                >
                  <Text style={styles.severityText}>
                    {event.severity.toUpperCase()}
                  </Text>
                </View>
              </View>

              <Text style={styles.eventDescription}>{event.description}</Text>

              <View style={styles.eventActions}>
                {event.resolved ? (
                  <View style={styles.resolvedStatus}>
                    <CheckCircle size={16} color="#4CAF50" />
                    <Text style={styles.resolvedText}>Resolved</Text>
                  </View>
                ) : (
                  <TouchableOpacity style={styles.resolveButton}>
                    <Text style={styles.resolveButtonText}>Mark Resolved</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );

  const renderSettings = () => (
    <View style={styles.settingsContainer}>
      <ScrollView style={styles.settingsList}>
        {Object.entries(
          securitySettings.reduce(
            (acc, setting) => {
              if (!acc[setting.category]) acc[setting.category] = [];
              acc[setting.category].push(setting);
              return acc;
            },
            {} as Record<string, SecuritySetting[]>,
          ),
        ).map(([category, settings]) => {
          const IconComponent = getCategoryIcon(
            category as SecuritySetting["category"],
          );

          return (
            <View key={category} style={styles.settingCategory}>
              <View style={styles.categoryHeader}>
                <IconComponent size={20} color="#003F87" />
                <Text style={styles.categoryTitle}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </Text>
              </View>

              {settings.map((setting) => (
                <View key={setting.id} style={styles.settingItem}>
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingName}>{setting.name}</Text>
                    <Text style={styles.settingDescription}>
                      {setting.description}
                    </Text>
                  </View>
                  <Switch
                    value={setting.enabled}
                    onValueChange={() => toggleSetting(setting.id)}
                    trackColor={{ false: "#E0E0E0", true: "#003F87" }}
                    thumbColor={setting.enabled ? "#fff" : "#f4f3f4"}
                  />
                </View>
              ))}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Security Center</Text>
        <Text style={styles.headerSubtitle}>
          Monitor and manage system security
        </Text>
      </View>

      <View style={styles.tabContainer}>
        {(["overview", "events", "settings"] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tabButton,
              activeTab === tab && styles.tabButtonActive,
            ]}
            onPress={() => setActiveTab(tab)}
          >
            <Text
              style={[
                styles.tabButtonText,
                activeTab === tab && styles.tabButtonTextActive,
              ]}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.content}>
        {activeTab === "overview" && renderOverview()}
        {activeTab === "events" && renderEvents()}
        {activeTab === "settings" && renderSettings()}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  tabButton: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginRight: 8,
  },
  tabButtonActive: {
    borderBottomWidth: 2,
    borderBottomColor: "#003F87",
  },
  tabButtonText: {
    fontSize: 16,
    color: "#666",
  },
  tabButtonTextActive: {
    color: "#003F87",
    fontWeight: "bold",
  },
  content: {
    flex: 1,
  },
  overviewContainer: {
    padding: 20,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
    textAlign: "center",
  },
  systemStatus: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  statusItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  statusInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  statusText: {
    fontSize: 16,
    color: "#333",
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  recentAlerts: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  alertItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  alertIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  alertContent: {
    flex: 1,
  },
  alertDescription: {
    fontSize: 14,
    color: "#333",
    marginBottom: 2,
  },
  alertTime: {
    fontSize: 12,
    color: "#666",
  },
  unresolvedBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#F44336",
    justifyContent: "center",
    alignItems: "center",
  },
  unresolvedText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  eventsContainer: {
    flex: 1,
  },
  searchContainer: {
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  searchInput: {
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  eventsList: {
    flex: 1,
    padding: 20,
  },
  eventCard: {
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
  eventHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  eventIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  eventInfo: {
    flex: 1,
  },
  eventUser: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  eventTime: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  severityText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  eventDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
    lineHeight: 20,
  },
  eventActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  resolvedStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  resolvedText: {
    fontSize: 14,
    color: "#4CAF50",
    fontWeight: "500",
  },
  resolveButton: {
    backgroundColor: "#003F87",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  resolveButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500",
  },
  settingsContainer: {
    flex: 1,
  },
  settingsList: {
    flex: 1,
    padding: 20,
  },
  settingCategory: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 12,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  settingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingName: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: "#666",
    lineHeight: 18,
  },
});
