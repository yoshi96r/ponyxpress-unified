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
  Globe,
  Settings,
  Shield,
  Bell,
  Database,
  Users,
} from "lucide-react-native";

interface GlobalSetting {
  id: string;
  category: string;
  name: string;
  value: string | boolean;
  type: "toggle" | "text" | "select";
  description: string;
}

const mockGlobalSettings: GlobalSetting[] = [
  {
    id: "1",
    category: "System",
    name: "Maintenance Mode",
    value: false,
    type: "toggle",
    description: "Enable system-wide maintenance mode",
  },
  {
    id: "2",
    category: "System",
    name: "Auto Backup",
    value: true,
    type: "toggle",
    description: "Automatically backup system data daily",
  },
  {
    id: "3",
    category: "Notifications",
    name: "Email Alerts",
    value: true,
    type: "toggle",
    description: "Send email notifications for critical events",
  },
  {
    id: "4",
    category: "Notifications",
    name: "SMS Alerts",
    value: false,
    type: "toggle",
    description: "Send SMS notifications for urgent issues",
  },
  {
    id: "5",
    category: "Security",
    name: "Two-Factor Auth",
    value: true,
    type: "toggle",
    description: "Require 2FA for admin accounts",
  },
  {
    id: "6",
    category: "Security",
    name: "Session Timeout",
    value: "30 minutes",
    type: "select",
    description: "Automatic logout after inactivity",
  },
];

export default function AdminGlobalScreen() {
  const insets = useSafeAreaInsets();
  const [settings, setSettings] = useState<GlobalSetting[]>(mockGlobalSettings);

  const toggleSetting = (id: string) => {
    setSettings((prev) =>
      prev.map((setting) =>
        setting.id === id && setting.type === "toggle"
          ? { ...setting, value: !setting.value }
          : setting,
      ),
    );
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "System":
        return <Settings size={20} color="#003F87" />;
      case "Notifications":
        return <Bell size={20} color="#F59E0B" />;
      case "Security":
        return <Shield size={20} color="#EF4444" />;
      default:
        return <Globe size={20} color="#6B7280" />;
    }
  };

  const groupedSettings = settings.reduce(
    (acc, setting) => {
      if (!acc[setting.category]) {
        acc[setting.category] = [];
      }
      acc[setting.category].push(setting);
      return acc;
    },
    {} as Record<string, GlobalSetting[]>,
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Global Settings</Text>
          <Text style={styles.subtitle}>System-wide configuration</Text>
        </View>

        <View style={styles.overviewGrid}>
          <View style={styles.overviewCard}>
            <Database size={24} color="#003F87" />
            <Text style={styles.overviewValue}>12</Text>
            <Text style={styles.overviewLabel}>Active Services</Text>
          </View>
          <View style={styles.overviewCard}>
            <Users size={24} color="#10B981" />
            <Text style={styles.overviewValue}>45</Text>
            <Text style={styles.overviewLabel}>Admin Users</Text>
          </View>
          <View style={styles.overviewCard}>
            <Globe size={24} color="#F59E0B" />
            <Text style={styles.overviewValue}>3</Text>
            <Text style={styles.overviewLabel}>Regions</Text>
          </View>
        </View>

        {Object.entries(groupedSettings).map(([category, categorySettings]) => (
          <View key={category} style={styles.section}>
            <View style={styles.sectionHeader}>
              {getCategoryIcon(category)}
              <Text style={styles.sectionTitle}>{category}</Text>
            </View>

            <View style={styles.settingsCard}>
              {categorySettings.map((setting, index) => (
                <View key={setting.id}>
                  <View style={styles.settingItem}>
                    <View style={styles.settingInfo}>
                      <Text style={styles.settingName}>{setting.name}</Text>
                      <Text style={styles.settingDescription}>
                        {setting.description}
                      </Text>
                    </View>

                    <View style={styles.settingControl}>
                      {setting.type === "toggle" ? (
                        <Switch
                          value={setting.value as boolean}
                          onValueChange={() => toggleSetting(setting.id)}
                          trackColor={{ false: "#767577", true: "#003F87" }}
                          thumbColor={setting.value ? "#fff" : "#f4f3f4"}
                        />
                      ) : (
                        <TouchableOpacity style={styles.selectButton}>
                          <Text style={styles.selectText}>
                            {setting.value as string}
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>

                  {index < categorySettings.length - 1 && (
                    <View style={styles.settingDivider} />
                  )}
                </View>
              ))}
            </View>
          </View>
        ))}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Database size={20} color="#003F87" />
            <Text style={styles.sectionTitle}>System Information</Text>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>System Version</Text>
              <Text style={styles.infoValue}>v2.1.4</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Database Version</Text>
              <Text style={styles.infoValue}>PostgreSQL 14.2</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Last Updated</Text>
              <Text style={styles.infoValue}>2 days ago</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Uptime</Text>
              <Text style={styles.infoValue}>15 days, 4 hours</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Shield size={20} color="#003F87" />
            <Text style={styles.sectionTitle}>System Actions</Text>
          </View>

          <View style={styles.actionsCard}>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionText}>Backup System</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionText}>Clear Cache</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionText}>Export Logs</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.dangerButton]}
            >
              <Text style={[styles.actionText, { color: "#EF4444" }]}>
                Reset System
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Globe size={20} color="#003F87" />
            <Text style={styles.sectionTitle}>Regional Settings</Text>
          </View>

          <View style={styles.regionCard}>
            {[
              { region: "North America", status: "active", users: 1245 },
              { region: "Europe", status: "active", users: 892 },
              { region: "Asia Pacific", status: "maintenance", users: 567 },
            ].map((region, index) => (
              <View key={`region-${index}`} style={styles.regionItem}>
                <View style={styles.regionInfo}>
                  <Text style={styles.regionName}>{region.region}</Text>
                  <Text style={styles.regionUsers}>{region.users} users</Text>
                </View>
                <View
                  style={[
                    styles.regionStatus,
                    {
                      backgroundColor:
                        region.status === "active" ? "#D1FAE5" : "#FEF3C7",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.regionStatusText,
                      {
                        color:
                          region.status === "active" ? "#065F46" : "#92400E",
                      },
                    ]}
                  >
                    {region.status}
                  </Text>
                </View>
              </View>
            ))}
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
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  settingsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  settingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingName: {
    fontSize: 16,
    fontWeight: "500" as const,
    color: "#1F2937",
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: "#6B7280",
  },
  settingControl: {
    alignItems: "flex-end",
  },
  selectButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
  },
  selectText: {
    fontSize: 14,
    color: "#1F2937",
    fontWeight: "500" as const,
  },
  settingDivider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 4,
  },
  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  infoLabel: {
    fontSize: 14,
    color: "#6B7280",
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  actionsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    gap: 12,
  },
  actionButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    alignItems: "center",
  },
  dangerButton: {
    backgroundColor: "#FEE2E2",
  },
  actionText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  regionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  regionItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  regionInfo: {
    flex: 1,
  },
  regionName: {
    fontSize: 16,
    fontWeight: "500" as const,
    color: "#1F2937",
    marginBottom: 2,
  },
  regionUsers: {
    fontSize: 12,
    color: "#6B7280",
  },
  regionStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  regionStatusText: {
    fontSize: 12,
    fontWeight: "600" as const,
    textTransform: "capitalize" as const,
  },
});
