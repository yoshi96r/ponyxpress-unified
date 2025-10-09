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
  Shield,
  Users,
  Key,
  Lock,
  Eye,
  AlertTriangle,
} from "lucide-react-native";

interface AccessRole {
  id: string;
  name: string;
  permissions: string[];
  userCount: number;
  lastModified: string;
}

interface SecurityEvent {
  id: string;
  type: "login" | "failed_login" | "permission_change" | "data_access";
  user: string;
  timestamp: string;
  details: string;
  severity: "low" | "medium" | "high";
}

const mockRoles: AccessRole[] = [
  {
    id: "1",
    name: "Super Admin",
    permissions: ["all_access", "user_management", "system_config"],
    userCount: 3,
    lastModified: "2 days ago",
  },
  {
    id: "2",
    name: "Fleet Manager",
    permissions: ["fleet_management", "driver_management", "route_planning"],
    userCount: 8,
    lastModified: "1 week ago",
  },
  {
    id: "3",
    name: "Supervisor",
    permissions: ["route_monitoring", "performance_reports", "driver_support"],
    userCount: 15,
    lastModified: "3 days ago",
  },
  {
    id: "4",
    name: "Driver",
    permissions: ["route_access", "delivery_updates", "basic_reports"],
    userCount: 124,
    lastModified: "1 day ago",
  },
];

const mockSecurityEvents: SecurityEvent[] = [
  {
    id: "1",
    type: "failed_login",
    user: "admin@usps.gov",
    timestamp: "2 hours ago",
    details: "Multiple failed login attempts",
    severity: "high",
  },
  {
    id: "2",
    type: "permission_change",
    user: "supervisor@usps.gov",
    timestamp: "4 hours ago",
    details: "Role permissions updated",
    severity: "medium",
  },
  {
    id: "3",
    type: "data_access",
    user: "manager@usps.gov",
    timestamp: "6 hours ago",
    details: "Accessed sensitive driver data",
    severity: "low",
  },
];

export default function AdminAccessScreen() {
  const insets = useSafeAreaInsets();
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const getSeverityColor = (severity: SecurityEvent["severity"]) => {
    switch (severity) {
      case "high":
        return "#EF4444";
      case "medium":
        return "#F59E0B";
      case "low":
        return "#10B981";
      default:
        return "#6B7280";
    }
  };

  const getEventIcon = (type: SecurityEvent["type"]) => {
    switch (type) {
      case "login":
        return <Key size={16} color="#10B981" />;
      case "failed_login":
        return <AlertTriangle size={16} color="#EF4444" />;
      case "permission_change":
        return <Shield size={16} color="#F59E0B" />;
      case "data_access":
        return <Eye size={16} color="#3B82F6" />;
      default:
        return <Shield size={16} color="#6B7280" />;
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Access Control</Text>
          <Text style={styles.subtitle}>Manage user roles and permissions</Text>
        </View>

        <View style={styles.overviewGrid}>
          <View style={styles.overviewCard}>
            <Users size={24} color="#003F87" />
            <Text style={styles.overviewValue}>150</Text>
            <Text style={styles.overviewLabel}>Total Users</Text>
          </View>
          <View style={styles.overviewCard}>
            <Shield size={24} color="#10B981" />
            <Text style={styles.overviewValue}>4</Text>
            <Text style={styles.overviewLabel}>Active Roles</Text>
          </View>
          <View style={styles.overviewCard}>
            <AlertTriangle size={24} color="#EF4444" />
            <Text style={styles.overviewValue}>3</Text>
            <Text style={styles.overviewLabel}>Security Alerts</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>User Roles</Text>
          {mockRoles.map((role) => (
            <TouchableOpacity
              key={role.id}
              style={[
                styles.roleCard,
                selectedRole === role.id && styles.roleCardSelected,
              ]}
              onPress={() =>
                setSelectedRole(selectedRole === role.id ? null : role.id)
              }
            >
              <View style={styles.roleHeader}>
                <View style={styles.roleInfo}>
                  <Shield size={20} color="#003F87" />
                  <View style={styles.roleDetails}>
                    <Text style={styles.roleName}>{role.name}</Text>
                    <Text style={styles.roleUsers}>{role.userCount} users</Text>
                  </View>
                </View>
                <Text style={styles.roleModified}>
                  Modified {role.lastModified}
                </Text>
              </View>

              {selectedRole === role.id && (
                <View style={styles.rolePermissions}>
                  <Text style={styles.permissionsTitle}>Permissions:</Text>
                  <View style={styles.permissionsList}>
                    {role.permissions.map((permission) => (
                      <View key={permission} style={styles.permissionTag}>
                        <Text style={styles.permissionText}>
                          {permission.replace("_", " ").toUpperCase()}
                        </Text>
                      </View>
                    ))}
                  </View>
                  <View style={styles.roleActions}>
                    <TouchableOpacity style={styles.actionButton}>
                      <Text style={styles.actionText}>Edit Role</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionButton}>
                      <Text style={styles.actionText}>Manage Users</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security Events</Text>
          {mockSecurityEvents.map((event) => (
            <View key={event.id} style={styles.eventCard}>
              <View style={styles.eventHeader}>
                <View style={styles.eventInfo}>
                  {getEventIcon(event.type)}
                  <View style={styles.eventDetails}>
                    <Text style={styles.eventUser}>{event.user}</Text>
                    <Text style={styles.eventDescription}>{event.details}</Text>
                  </View>
                </View>
                <View style={styles.eventMeta}>
                  <Text style={styles.eventTime}>{event.timestamp}</Text>
                  <View
                    style={[
                      styles.severityBadge,
                      {
                        backgroundColor:
                          getSeverityColor(event.severity) + "20",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.severityText,
                        { color: getSeverityColor(event.severity) },
                      ]}
                    >
                      {event.severity}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security Settings</Text>
          <View style={styles.settingsCard}>
            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Lock size={20} color="#003F87" />
                <View style={styles.settingDetails}>
                  <Text style={styles.settingName}>Password Policy</Text>
                  <Text style={styles.settingDescription}>
                    Minimum 8 characters, special characters required
                  </Text>
                </View>
              </View>
              <TouchableOpacity style={styles.settingButton}>
                <Text style={styles.settingButtonText}>Configure</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Key size={20} color="#003F87" />
                <View style={styles.settingDetails}>
                  <Text style={styles.settingName}>
                    Two-Factor Authentication
                  </Text>
                  <Text style={styles.settingDescription}>
                    Required for admin and supervisor roles
                  </Text>
                </View>
              </View>
              <TouchableOpacity style={styles.settingButton}>
                <Text style={styles.settingButtonText}>Manage</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Eye size={20} color="#003F87" />
                <View style={styles.settingDetails}>
                  <Text style={styles.settingName}>Audit Logging</Text>
                  <Text style={styles.settingDescription}>
                    Track all user actions and system changes
                  </Text>
                </View>
              </View>
              <TouchableOpacity style={styles.settingButton}>
                <Text style={styles.settingButtonText}>View Logs</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Active Sessions</Text>
          <View style={styles.sessionsCard}>
            {[
              {
                user: "admin@usps.gov",
                location: "New York, NY",
                device: "Chrome on Windows",
                active: "2 hours",
              },
              {
                user: "supervisor@usps.gov",
                location: "Los Angeles, CA",
                device: "Safari on macOS",
                active: "45 minutes",
              },
              {
                user: "manager@usps.gov",
                location: "Chicago, IL",
                device: "Mobile App",
                active: "1 hour",
              },
            ].map((session, index) => (
              <View key={`session-${index}`} style={styles.sessionItem}>
                <View style={styles.sessionInfo}>
                  <Text style={styles.sessionUser}>{session.user}</Text>
                  <Text style={styles.sessionDetails}>
                    {session.location} • {session.device}
                  </Text>
                </View>
                <View style={styles.sessionMeta}>
                  <Text style={styles.sessionActive}>
                    Active {session.active}
                  </Text>
                  <TouchableOpacity style={styles.terminateButton}>
                    <Text style={styles.terminateText}>Terminate</Text>
                  </TouchableOpacity>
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
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600" as const,
    color: "#1F2937",
    marginBottom: 16,
  },
  roleCard: {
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
  roleCardSelected: {
    borderWidth: 2,
    borderColor: "#003F87",
  },
  roleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  roleInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  roleDetails: {
    flex: 1,
  },
  roleName: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
    marginBottom: 2,
  },
  roleUsers: {
    fontSize: 12,
    color: "#6B7280",
  },
  roleModified: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  rolePermissions: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  permissionsTitle: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#1F2937",
    marginBottom: 8,
  },
  permissionsList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  permissionTag: {
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  permissionText: {
    fontSize: 10,
    color: "#6B7280",
    fontWeight: "600" as const,
  },
  roleActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
  },
  actionText: {
    fontSize: 12,
    color: "#003F87",
    fontWeight: "600" as const,
  },
  eventCard: {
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
  eventHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  eventInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  eventDetails: {
    flex: 1,
  },
  eventUser: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#1F2937",
    marginBottom: 2,
  },
  eventDescription: {
    fontSize: 12,
    color: "#6B7280",
  },
  eventMeta: {
    alignItems: "flex-end",
    gap: 4,
  },
  eventTime: {
    fontSize: 12,
    color: "#9CA3AF",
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
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  settingInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  settingDetails: {
    flex: 1,
  },
  settingName: {
    fontSize: 16,
    fontWeight: "500" as const,
    color: "#1F2937",
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    color: "#6B7280",
  },
  settingButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#F3F4F6",
    borderRadius: 6,
  },
  settingButtonText: {
    fontSize: 12,
    color: "#003F87",
    fontWeight: "600" as const,
  },
  sessionsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sessionItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  sessionInfo: {
    flex: 1,
  },
  sessionUser: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#1F2937",
    marginBottom: 2,
  },
  sessionDetails: {
    fontSize: 12,
    color: "#6B7280",
  },
  sessionMeta: {
    alignItems: "flex-end",
    gap: 8,
  },
  sessionActive: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  terminateButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: "#FEE2E2",
    borderRadius: 4,
  },
  terminateText: {
    fontSize: 10,
    color: "#EF4444",
    fontWeight: "600" as const,
  },
});
