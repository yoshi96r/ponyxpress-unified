import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from "react-native";
import { router } from "expo-router";
import {
  Bell,
  BellOff,
  Package,
  MapPin,
  Clock,
  AlertTriangle,
  CheckCircle,
  Settings,
  Trash2,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "delivery" | "route" | "system" | "alert";
  timestamp: string;
  read: boolean;
  priority: "low" | "medium" | "high";
}

interface NotificationSettings {
  deliveryUpdates: boolean;
  routeChanges: boolean;
  systemAlerts: boolean;
  emergencyAlerts: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [settings, setSettings] = useState<NotificationSettings>({
    deliveryUpdates: true,
    routeChanges: true,
    systemAlerts: true,
    emergencyAlerts: true,
    soundEnabled: true,
    vibrationEnabled: true,
  });
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    loadNotifications();
    loadSettings();
    requestNotificationPermissions();
  }, []);

  const requestNotificationPermissions = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Notifications Disabled",
        "Please enable notifications in your device settings to receive important delivery updates.",
      );
    }
  };

  const loadNotifications = async () => {
    try {
      const stored = await AsyncStorage.getItem("notifications");
      if (stored) {
        setNotifications(JSON.parse(stored));
      } else {
        // Mock notifications for demo
        const mockNotifications: NotificationItem[] = [
          {
            id: "1",
            title: "Route Updated",
            message:
              "Your route has been optimized. 3 stops reordered for efficiency.",
            type: "route",
            timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
            read: false,
            priority: "medium",
          },
          {
            id: "2",
            title: "Delivery Attempt Failed",
            message: "Package 9400110897700000000005 - Customer not available",
            type: "delivery",
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            read: false,
            priority: "high",
          },
          {
            id: "3",
            title: "System Maintenance",
            message: "Scheduled maintenance tonight 11 PM - 2 AM EST",
            type: "system",
            timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
            read: true,
            priority: "low",
          },
          {
            id: "4",
            title: "Weather Alert",
            message: "Heavy rain expected in your delivery area. Drive safely.",
            type: "alert",
            timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
            read: true,
            priority: "high",
          },
        ];
        setNotifications(mockNotifications);
        await AsyncStorage.setItem(
          "notifications",
          JSON.stringify(mockNotifications),
        );
      }
    } catch (error) {
      console.error("Failed to load notifications:", error);
    }
  };

  const loadSettings = async () => {
    try {
      const stored = await AsyncStorage.getItem("notification_settings");
      if (stored) {
        setSettings(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Failed to load notification settings:", error);
    }
  };

  const saveSettings = async (newSettings: NotificationSettings) => {
    try {
      await AsyncStorage.setItem(
        "notification_settings",
        JSON.stringify(newSettings),
      );
      setSettings(newSettings);
    } catch (error) {
      console.error("Failed to save notification settings:", error);
    }
  };

  const markAsRead = async (notificationId: string) => {
    const updated = notifications.map((notif) =>
      notif.id === notificationId ? { ...notif, read: true } : notif,
    );
    setNotifications(updated);
    await AsyncStorage.setItem("notifications", JSON.stringify(updated));
  };

  const deleteNotification = async (notificationId: string) => {
    const updated = notifications.filter(
      (notif) => notif.id !== notificationId,
    );
    setNotifications(updated);
    await AsyncStorage.setItem("notifications", JSON.stringify(updated));
  };

  const clearAllNotifications = () => {
    Alert.alert(
      "Clear All Notifications",
      "Are you sure you want to delete all notifications?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: async () => {
            setNotifications([]);
            await AsyncStorage.removeItem("notifications");
          },
        },
      ],
    );
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "delivery":
        return <Package size={20} color="#003F87" />;
      case "route":
        return <MapPin size={20} color="#4CAF50" />;
      case "system":
        return <Settings size={20} color="#666" />;
      case "alert":
        return <AlertTriangle size={20} color="#FF9800" />;
      default:
        return <Bell size={20} color="#666" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "#FF5722";
      case "medium":
        return "#FF9800";
      case "low":
        return "#4CAF50";
      default:
        return "#666";
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 60) {
      return `${diffMins}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else {
      return `${diffDays}d ago`;
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  if (showSettings) {
    return (
      <SafeAreaView style={styles.container} edges={["bottom"]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setShowSettings(false)}>
            <Text style={styles.backButton}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Notification Settings</Text>
          <View style={styles.spacer} />
        </View>

        <ScrollView style={styles.settingsContainer}>
          <View style={styles.settingSection}>
            <Text style={styles.sectionTitle}>Notification Types</Text>

            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Package size={20} color="#003F87" />
                <View style={styles.settingText}>
                  <Text style={styles.settingLabel}>Delivery Updates</Text>
                  <Text style={styles.settingDescription}>
                    Package status changes and delivery confirmations
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.deliveryUpdates}
                onValueChange={(value) =>
                  saveSettings({ ...settings, deliveryUpdates: value })
                }
                trackColor={{ false: "#e0e0e0", true: "#003F87" }}
              />
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <MapPin size={20} color="#4CAF50" />
                <View style={styles.settingText}>
                  <Text style={styles.settingLabel}>Route Changes</Text>
                  <Text style={styles.settingDescription}>
                    Route optimizations and stop modifications
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.routeChanges}
                onValueChange={(value) =>
                  saveSettings({ ...settings, routeChanges: value })
                }
                trackColor={{ false: "#e0e0e0", true: "#003F87" }}
              />
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Settings size={20} color="#666" />
                <View style={styles.settingText}>
                  <Text style={styles.settingLabel}>System Alerts</Text>
                  <Text style={styles.settingDescription}>
                    App updates and maintenance notifications
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.systemAlerts}
                onValueChange={(value) =>
                  saveSettings({ ...settings, systemAlerts: value })
                }
                trackColor={{ false: "#e0e0e0", true: "#003F87" }}
              />
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <AlertTriangle size={20} color="#FF9800" />
                <View style={styles.settingText}>
                  <Text style={styles.settingLabel}>Emergency Alerts</Text>
                  <Text style={styles.settingDescription}>
                    Weather warnings and safety alerts
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.emergencyAlerts}
                onValueChange={(value) =>
                  saveSettings({ ...settings, emergencyAlerts: value })
                }
                trackColor={{ false: "#e0e0e0", true: "#003F87" }}
              />
            </View>
          </View>

          <View style={styles.settingSection}>
            <Text style={styles.sectionTitle}>Alert Preferences</Text>

            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Bell size={20} color="#003F87" />
                <View style={styles.settingText}>
                  <Text style={styles.settingLabel}>Sound</Text>
                  <Text style={styles.settingDescription}>
                    Play notification sounds
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.soundEnabled}
                onValueChange={(value) =>
                  saveSettings({ ...settings, soundEnabled: value })
                }
                trackColor={{ false: "#e0e0e0", true: "#003F87" }}
              />
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Bell size={20} color="#003F87" />
                <View style={styles.settingText}>
                  <Text style={styles.settingLabel}>Vibration</Text>
                  <Text style={styles.settingDescription}>
                    Vibrate for notifications
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.vibrationEnabled}
                onValueChange={(value) =>
                  saveSettings({ ...settings, vibrationEnabled: value })
                }
                trackColor={{ false: "#e0e0e0", true: "#003F87" }}
              />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Notifications</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setShowSettings(true)}
          >
            <Settings size={20} color="#003F87" />
          </TouchableOpacity>
          {notifications.length > 0 && (
            <TouchableOpacity
              style={styles.headerButton}
              onPress={clearAllNotifications}
            >
              <Trash2 size={20} color="#FF5722" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {unreadCount > 0 && (
        <View style={styles.unreadBanner}>
          <Bell size={16} color="#003F87" />
          <Text style={styles.unreadText}>
            You have {unreadCount} unread notification
            {unreadCount !== 1 ? "s" : ""}
          </Text>
        </View>
      )}

      <ScrollView style={styles.notificationsList}>
        {notifications.length === 0 ? (
          <View style={styles.emptyState}>
            <BellOff size={48} color="#ccc" />
            <Text style={styles.emptyTitle}>No Notifications</Text>
            <Text style={styles.emptyMessage}>
              You&apos;re all caught up! Notifications will appear here when you
              receive them.
            </Text>
          </View>
        ) : (
          notifications.map((notification) => (
            <TouchableOpacity
              key={notification.id}
              style={[
                styles.notificationItem,
                !notification.read && styles.unreadNotification,
              ]}
              onPress={() => markAsRead(notification.id)}
            >
              <View style={styles.notificationContent}>
                <View style={styles.notificationHeader}>
                  <View style={styles.notificationIcon}>
                    {getNotificationIcon(notification.type)}
                  </View>
                  <View style={styles.notificationMeta}>
                    <Text style={styles.notificationTime}>
                      {formatTimestamp(notification.timestamp)}
                    </Text>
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
                  </View>
                </View>

                <Text
                  style={[
                    styles.notificationTitle,
                    !notification.read && styles.unreadTitle,
                  ]}
                >
                  {notification.title}
                </Text>

                <Text style={styles.notificationMessage}>
                  {notification.message}
                </Text>

                {!notification.read && <View style={styles.unreadIndicator} />}
              </View>

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => deleteNotification(notification.id)}
              >
                <Trash2 size={16} color="#999" />
              </TouchableOpacity>
            </TouchableOpacity>
          ))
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  headerActions: {
    flexDirection: "row",
    gap: 12,
  },
  headerButton: {
    padding: 8,
  },
  backButton: {
    fontSize: 16,
    color: "#003F87",
    fontWeight: "500",
  },
  unreadBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F1FF",
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  unreadText: {
    fontSize: 14,
    color: "#003F87",
    fontWeight: "500",
  },
  notificationsList: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#666",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
    lineHeight: 20,
  },
  notificationItem: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  unreadNotification: {
    borderLeftWidth: 4,
    borderLeftColor: "#003F87",
  },
  notificationContent: {
    flex: 1,
  },
  notificationHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  notificationIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
  },
  notificationMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  notificationTime: {
    fontSize: 12,
    color: "#999",
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  unreadTitle: {
    fontWeight: "bold",
  },
  notificationMessage: {
    fontSize: 14,
    color: "#666",
    lineHeight: 18,
  },
  unreadIndicator: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#003F87",
  },
  deleteButton: {
    padding: 8,
    justifyContent: "center",
  },
  settingsContainer: {
    flex: 1,
  },
  settingSection: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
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
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  settingText: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    color: "#666",
  },
  spacer: {
    width: 60,
  },
});
