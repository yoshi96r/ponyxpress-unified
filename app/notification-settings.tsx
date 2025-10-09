import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Switch,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Bell,
  Volume2,
  VolumeX,
  Smartphone,
  Mail,
  MessageSquare,
  Clock,
  MapPin,
  Package,
  AlertTriangle,
  CheckCircle,
  Settings,
  Moon,
  Sun,
} from "lucide-react-native";

interface NotificationSetting {
  id: string;
  title: string;
  description: string;
  type: "push" | "sms" | "email";
  enabled: boolean;
  icon: any;
}

interface NotificationHistory {
  id: string;
  title: string;
  message: string;
  type: "delivery" | "route" | "system" | "emergency";
  timestamp: string;
  read: boolean;
  priority: "low" | "medium" | "high";
}

export default function NotificationSettingsScreen() {
  const [notificationSettings, setNotificationSettings] = useState<
    NotificationSetting[]
  >([]);
  const [notificationHistory, setNotificationHistory] = useState<
    NotificationHistory[]
  >([]);
  const [globalSettings, setGlobalSettings] = useState({
    masterEnabled: true,
    soundEnabled: true,
    vibrationEnabled: true,
    quietHours: false,
    quietStart: "22:00",
    quietEnd: "07:00",
    darkMode: false,
  });
  const [selectedTab, setSelectedTab] = useState<"settings" | "history">(
    "settings",
  );

  useEffect(() => {
    loadNotificationData();
  }, []);

  const loadNotificationData = () => {
    // Mock notification settings
    const mockSettings: NotificationSetting[] = [
      {
        id: "1",
        title: "Delivery Updates",
        description: "Get notified about delivery confirmations and failures",
        type: "push",
        enabled: true,
        icon: Package,
      },
      {
        id: "2",
        title: "Route Changes",
        description: "Receive alerts when your route is modified",
        type: "push",
        enabled: true,
        icon: MapPin,
      },
      {
        id: "3",
        title: "Emergency Alerts",
        description: "Critical safety and emergency notifications",
        type: "push",
        enabled: true,
        icon: AlertTriangle,
      },
      {
        id: "4",
        title: "System Maintenance",
        description: "Updates about app and system maintenance",
        type: "email",
        enabled: false,
        icon: Settings,
      },
      {
        id: "5",
        title: "Performance Reports",
        description: "Weekly and monthly performance summaries",
        type: "email",
        enabled: true,
        icon: CheckCircle,
      },
      {
        id: "6",
        title: "Schedule Reminders",
        description: "Reminders about shift start times and breaks",
        type: "sms",
        enabled: true,
        icon: Clock,
      },
    ];

    const mockHistory: NotificationHistory[] = [
      {
        id: "1",
        title: "Route Updated",
        message: "Your delivery route has been optimized. 3 new stops added.",
        type: "route",
        timestamp: "2024-01-15 09:30",
        read: false,
        priority: "medium",
      },
      {
        id: "2",
        title: "Delivery Confirmed",
        message:
          "Package 1Z999AA1234567890 delivered successfully to John Smith.",
        type: "delivery",
        timestamp: "2024-01-15 08:45",
        read: true,
        priority: "low",
      },
      {
        id: "3",
        title: "Emergency Alert",
        message:
          "Severe weather warning in your delivery area. Exercise caution.",
        type: "emergency",
        timestamp: "2024-01-15 07:15",
        read: true,
        priority: "high",
      },
      {
        id: "4",
        title: "System Maintenance",
        message: "Scheduled maintenance tonight from 11 PM to 2 AM.",
        type: "system",
        timestamp: "2024-01-14 16:00",
        read: true,
        priority: "low",
      },
    ];

    setNotificationSettings(mockSettings);
    setNotificationHistory(mockHistory);
  };

  const toggleNotificationSetting = (id: string) => {
    setNotificationSettings((prev) =>
      prev.map((setting) =>
        setting.id === id ? { ...setting, enabled: !setting.enabled } : setting,
      ),
    );
  };

  const toggleGlobalSetting = (key: string, value: boolean) => {
    setGlobalSettings((prev) => ({ ...prev, [key]: value }));
  };

  const markAsRead = (id: string) => {
    setNotificationHistory((prev) =>
      prev.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification,
      ),
    );
  };

  const clearAllNotifications = () => {
    Alert.alert(
      "Clear All Notifications",
      "Are you sure you want to clear all notification history?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: () => setNotificationHistory([]),
        },
      ],
    );
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "delivery":
        return Package;
      case "route":
        return MapPin;
      case "system":
        return Settings;
      case "emergency":
        return AlertTriangle;
      default:
        return Bell;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "delivery":
        return "#4CAF50";
      case "route":
        return "#2196F3";
      case "system":
        return "#666";
      case "emergency":
        return "#F44336";
      default:
        return "#666";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "#F44336";
      case "medium":
        return "#FF9800";
      case "low":
        return "#4CAF50";
      default:
        return "#666";
    }
  };

  const getNotificationTypeIcon = (type: string) => {
    switch (type) {
      case "push":
        return Smartphone;
      case "sms":
        return MessageSquare;
      case "email":
        return Mail;
      default:
        return Bell;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Notifications</Text>
        <View style={styles.tabSelector}>
          <TouchableOpacity
            style={[styles.tab, selectedTab === "settings" && styles.tabActive]}
            onPress={() => setSelectedTab("settings")}
          >
            <Text
              style={[
                styles.tabText,
                selectedTab === "settings" && styles.tabTextActive,
              ]}
            >
              Settings
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedTab === "history" && styles.tabActive]}
            onPress={() => setSelectedTab("history")}
          >
            <Text
              style={[
                styles.tabText,
                selectedTab === "history" && styles.tabTextActive,
              ]}
            >
              History
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {selectedTab === "settings" ? (
          <>
            {/* Global Settings */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Global Settings</Text>

              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Bell size={20} color="#666" />
                  <View style={styles.settingDetails}>
                    <Text style={styles.settingTitle}>
                      Master Notifications
                    </Text>
                    <Text style={styles.settingDescription}>
                      Enable or disable all notifications
                    </Text>
                  </View>
                </View>
                <Switch
                  value={globalSettings.masterEnabled}
                  onValueChange={(value) =>
                    toggleGlobalSetting("masterEnabled", value)
                  }
                  trackColor={{ false: "#E0E0E0", true: "#003F87" }}
                />
              </View>

              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  {globalSettings.soundEnabled ? (
                    <Volume2 size={20} color="#666" />
                  ) : (
                    <VolumeX size={20} color="#666" />
                  )}
                  <View style={styles.settingDetails}>
                    <Text style={styles.settingTitle}>Sound</Text>
                    <Text style={styles.settingDescription}>
                      Play sound for notifications
                    </Text>
                  </View>
                </View>
                <Switch
                  value={globalSettings.soundEnabled}
                  onValueChange={(value) =>
                    toggleGlobalSetting("soundEnabled", value)
                  }
                  trackColor={{ false: "#E0E0E0", true: "#003F87" }}
                  disabled={!globalSettings.masterEnabled}
                />
              </View>

              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Smartphone size={20} color="#666" />
                  <View style={styles.settingDetails}>
                    <Text style={styles.settingTitle}>Vibration</Text>
                    <Text style={styles.settingDescription}>
                      Vibrate for notifications
                    </Text>
                  </View>
                </View>
                <Switch
                  value={globalSettings.vibrationEnabled}
                  onValueChange={(value) =>
                    toggleGlobalSetting("vibrationEnabled", value)
                  }
                  trackColor={{ false: "#E0E0E0", true: "#003F87" }}
                  disabled={!globalSettings.masterEnabled}
                />
              </View>

              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  {globalSettings.darkMode ? (
                    <Moon size={20} color="#666" />
                  ) : (
                    <Sun size={20} color="#666" />
                  )}
                  <View style={styles.settingDetails}>
                    <Text style={styles.settingTitle}>Dark Mode</Text>
                    <Text style={styles.settingDescription}>
                      Use dark theme for the app
                    </Text>
                  </View>
                </View>
                <Switch
                  value={globalSettings.darkMode}
                  onValueChange={(value) =>
                    toggleGlobalSetting("darkMode", value)
                  }
                  trackColor={{ false: "#E0E0E0", true: "#003F87" }}
                />
              </View>

              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Clock size={20} color="#666" />
                  <View style={styles.settingDetails}>
                    <Text style={styles.settingTitle}>Quiet Hours</Text>
                    <Text style={styles.settingDescription}>
                      Silence notifications during set hours
                    </Text>
                  </View>
                </View>
                <Switch
                  value={globalSettings.quietHours}
                  onValueChange={(value) =>
                    toggleGlobalSetting("quietHours", value)
                  }
                  trackColor={{ false: "#E0E0E0", true: "#003F87" }}
                  disabled={!globalSettings.masterEnabled}
                />
              </View>

              {globalSettings.quietHours && (
                <View style={styles.quietHoursContainer}>
                  <View style={styles.timeInputContainer}>
                    <Text style={styles.timeLabel}>From:</Text>
                    <TextInput
                      style={styles.timeInput}
                      value={globalSettings.quietStart}
                      onChangeText={(text) =>
                        setGlobalSettings((prev) => ({
                          ...prev,
                          quietStart: text,
                        }))
                      }
                      placeholder="22:00"
                    />
                  </View>
                  <View style={styles.timeInputContainer}>
                    <Text style={styles.timeLabel}>To:</Text>
                    <TextInput
                      style={styles.timeInput}
                      value={globalSettings.quietEnd}
                      onChangeText={(text) =>
                        setGlobalSettings((prev) => ({
                          ...prev,
                          quietEnd: text,
                        }))
                      }
                      placeholder="07:00"
                    />
                  </View>
                </View>
              )}
            </View>

            {/* Notification Types */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Notification Types</Text>

              {notificationSettings.map((setting) => {
                const TypeIcon = getNotificationTypeIcon(setting.type);

                return (
                  <View key={setting.id} style={styles.settingItem}>
                    <View style={styles.settingInfo}>
                      <setting.icon size={20} color="#666" />
                      <View style={styles.settingDetails}>
                        <View style={styles.settingTitleRow}>
                          <Text style={styles.settingTitle}>
                            {setting.title}
                          </Text>
                          <View style={styles.typeIndicator}>
                            <TypeIcon size={12} color="#666" />
                            <Text style={styles.typeText}>
                              {setting.type.toUpperCase()}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.settingDescription}>
                          {setting.description}
                        </Text>
                      </View>
                    </View>
                    <Switch
                      value={setting.enabled}
                      onValueChange={() =>
                        toggleNotificationSetting(setting.id)
                      }
                      trackColor={{ false: "#E0E0E0", true: "#003F87" }}
                      disabled={!globalSettings.masterEnabled}
                    />
                  </View>
                );
              })}
            </View>
          </>
        ) : (
          <>
            {/* Notification History */}
            <View style={styles.section}>
              <View style={styles.historyHeader}>
                <Text style={styles.sectionTitle}>Recent Notifications</Text>
                <TouchableOpacity
                  style={styles.clearButton}
                  onPress={clearAllNotifications}
                >
                  <Text style={styles.clearButtonText}>Clear All</Text>
                </TouchableOpacity>
              </View>

              {notificationHistory.length === 0 ? (
                <View style={styles.emptyState}>
                  <Bell size={48} color="#ccc" />
                  <Text style={styles.emptyText}>No notifications</Text>
                  <Text style={styles.emptySubtext}>You're all caught up!</Text>
                </View>
              ) : (
                notificationHistory.map((notification) => {
                  const TypeIcon = getTypeIcon(notification.type);

                  return (
                    <TouchableOpacity
                      key={notification.id}
                      style={[
                        styles.notificationItem,
                        !notification.read && styles.notificationUnread,
                      ]}
                      onPress={() => markAsRead(notification.id)}
                    >
                      <View style={styles.notificationIcon}>
                        <TypeIcon
                          size={20}
                          color={getTypeColor(notification.type)}
                        />
                      </View>

                      <View style={styles.notificationContent}>
                        <View style={styles.notificationHeader}>
                          <Text style={styles.notificationTitle}>
                            {notification.title}
                          </Text>
                          <View style={styles.notificationMeta}>
                            <View
                              style={[
                                styles.priorityDot,
                                {
                                  backgroundColor: getPriorityColor(
                                    notification.priority,
                                  ),
                                },
                              ]}
                            />
                            <Text style={styles.notificationTime}>
                              {notification.timestamp}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.notificationMessage}>
                          {notification.message}
                        </Text>
                      </View>

                      {!notification.read && (
                        <View style={styles.unreadIndicator} />
                      )}
                    </TouchableOpacity>
                  );
                })
              )}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#003F87",
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 16,
  },
  tabSelector: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 6,
  },
  tabActive: {
    backgroundColor: "#fff",
  },
  tabText: {
    fontSize: 14,
    color: "#B3D9FF",
    fontWeight: "500",
  },
  tabTextActive: {
    color: "#003F87",
  },
  section: {
    backgroundColor: "#fff",
    margin: 20,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  settingInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  settingDetails: {
    flex: 1,
  },
  settingTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 2,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  settingDescription: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  typeIndicator: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 4,
  },
  typeText: {
    fontSize: 10,
    color: "#666",
    fontWeight: "bold",
  },
  quietHoursContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
    gap: 16,
  },
  timeInputContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  timeLabel: {
    fontSize: 14,
    color: "#666",
  },
  timeInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    textAlign: "center",
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#F44336",
    borderRadius: 6,
  },
  clearButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    color: "#666",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
  },
  notificationItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
    gap: 12,
  },
  notificationUnread: {
    backgroundColor: "#F8F9FF",
  },
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
  },
  notificationContent: {
    flex: 1,
  },
  notificationHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
    marginRight: 8,
  },
  notificationMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  notificationTime: {
    fontSize: 12,
    color: "#999",
  },
  notificationMessage: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  unreadIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#003F87",
    marginTop: 6,
  },
});
