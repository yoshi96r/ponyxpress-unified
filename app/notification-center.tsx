/**
 * Notification Center Screen
 * Manage and view all notifications (SMS, Email, Push)
 */

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Switch,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import {
  Bell,
  MessageSquare,
  Mail,
  Smartphone,
  Send,
  Clock,
  CheckCircle,
  XCircle,
  Settings,
  Plus,
} from "lucide-react-native";

import { apiService } from "../services/ApiService";
import { notificationService } from "../services/NotificationService";

interface NotificationLog {
  id: string;
  type: "SMS" | "EMAIL" | "PUSH";
  recipient: string;
  content: string;
  packageId?: string;
  status: "SENT" | "FAILED" | "PENDING";
  createdAt: string;
  sentBy: {
    name: string;
    employeeId: string;
  };
  package?: {
    trackingNumber: string;
    recipientName: string;
  };
}

export default function NotificationCenterScreen() {
  const [notifications, setNotifications] = useState<NotificationLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<"ALL" | "SMS" | "EMAIL" | "PUSH">("ALL");
  const [pushEnabled, setPushEnabled] = useState(true);
  const [pushToken, setPushToken] = useState<string | null>(null);

  useEffect(() => {
    initializeNotifications();
    loadNotificationHistory();
  }, []);

  useEffect(() => {
    if (filter !== "ALL") {
      loadNotificationHistory(filter);
    } else {
      loadNotificationHistory();
    }
  }, [filter]);

  const initializeNotifications = async () => {
    try {
      // Get push token
      const token = notificationService.getPushToken();
      setPushToken(token);

      // Set up notification listeners
      const unsubscribeReceived = notificationService.onNotificationReceived(
        (notification) => {
          console.log("📱 Notification received in center:", notification);
          // Refresh the list when new notifications arrive
          loadNotificationHistory();
        },
      );

      const unsubscribeResponse = notificationService.onNotificationResponse(
        (response) => {
          console.log("👆 Notification response in center:", response);
          // Handle notification tap actions
          handleNotificationAction(response);
        },
      );

      return () => {
        unsubscribeReceived();
        unsubscribeResponse();
      };
    } catch (error) {
      console.error("Error initializing notifications:", error);
    }
  };

  const loadNotificationHistory = async (type?: string) => {
    try {
      setIsLoading(true);
      const params: any = { limit: 50 };
      if (type && type !== "ALL") {
        params.type = type;
      }

      const response = await apiService.request(
        "GET",
        "/notifications/history",
        undefined,
        { params },
      );
      setNotifications(response.notifications || []);
    } catch (error) {
      console.error("Error loading notification history:", error);
      Alert.alert("Error", "Failed to load notification history");
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNotificationHistory(filter !== "ALL" ? filter : undefined);
    setRefreshing(false);
  };

  const handleNotificationAction = (response: any) => {
    const { actionIdentifier, notification } = response;
    const { data } = notification.request.content;

    switch (actionIdentifier) {
      case "view_details":
        if (data.packageId) {
          router.push(`/package-details/${data.packageId}`);
        }
        break;
      case "track_package":
        if (data.packageId) {
          router.push(`/package-tracking/${data.packageId}`);
        }
        break;
      default:
        // Default action (notification tap)
        if (data.packageId) {
          router.push(`/package-details/${data.packageId}`);
        }
        break;
    }
  };

  const sendTestNotification = async () => {
    try {
      await notificationService.sendLocalNotification({
        title: "Test Notification",
        body: "This is a test notification from Pony-Xpress",
        data: { test: true },
        categoryId: "delivery",
      });

      Alert.alert("Success", "Test notification sent!");
    } catch (error) {
      console.error("Error sending test notification:", error);
      Alert.alert("Error", "Failed to send test notification");
    }
  };

  const togglePushNotifications = async (enabled: boolean) => {
    setPushEnabled(enabled);

    if (enabled && !pushToken) {
      // Try to register for push notifications
      await initializeNotifications();
    }

    // In a real app, you might want to update user preferences on the server
    Alert.alert(
      "Push Notifications",
      `Push notifications ${enabled ? "enabled" : "disabled"}`,
      [{ text: "OK" }],
    );
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "SMS":
        return <MessageSquare size={20} color="#4CAF50" />;
      case "EMAIL":
        return <Mail size={20} color="#2196F3" />;
      case "PUSH":
        return <Smartphone size={20} color="#FF9800" />;
      default:
        return <Bell size={20} color="#757575" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "SENT":
        return <CheckCircle size={16} color="#4CAF50" />;
      case "FAILED":
        return <XCircle size={16} color="#F44336" />;
      case "PENDING":
        return <Clock size={16} color="#FF9800" />;
      default:
        return <Clock size={16} color="#757575" />;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const filteredNotifications = notifications.filter(
    (notification) => filter === "ALL" || notification.type === filter,
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Notification Center</Text>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={sendTestNotification}
        >
          <Send size={24} color="#003F87" />
        </TouchableOpacity>
      </View>

      {/* Push Notification Settings */}
      <View style={styles.settingsSection}>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Bell size={20} color="#003F87" />
            <Text style={styles.settingLabel}>Push Notifications</Text>
          </View>
          <Switch
            value={pushEnabled}
            onValueChange={togglePushNotifications}
            trackColor={{ false: "#767577", true: "#003F87" }}
            thumbColor={pushEnabled ? "#FFFFFF" : "#f4f3f4"}
          />
        </View>

        {pushToken && (
          <Text style={styles.tokenInfo}>
            Device registered for notifications
          </Text>
        )}
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        {["ALL", "SMS", "EMAIL", "PUSH"].map((filterType) => (
          <TouchableOpacity
            key={filterType}
            style={[
              styles.filterTab,
              filter === filterType && styles.activeFilterTab,
            ]}
            onPress={() => setFilter(filterType as any)}
          >
            <Text
              style={[
                styles.filterText,
                filter === filterType && styles.activeFilterText,
              ]}
            >
              {filterType}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Notification List */}
      <ScrollView
        style={styles.notificationList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading notifications...</Text>
          </View>
        ) : filteredNotifications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Bell size={48} color="#CCCCCC" />
            <Text style={styles.emptyText}>No notifications found</Text>
            <Text style={styles.emptySubtext}>
              {filter === "ALL"
                ? "Notifications will appear here when sent"
                : `No ${filter.toLowerCase()} notifications found`}
            </Text>
          </View>
        ) : (
          filteredNotifications.map((notification) => (
            <View key={notification.id} style={styles.notificationItem}>
              <View style={styles.notificationHeader}>
                <View style={styles.notificationTypeContainer}>
                  {getNotificationIcon(notification.type)}
                  <Text style={styles.notificationType}>
                    {notification.type}
                  </Text>
                </View>
                <View style={styles.notificationStatus}>
                  {getStatusIcon(notification.status)}
                  <Text style={styles.statusText}>{notification.status}</Text>
                </View>
              </View>

              <Text style={styles.notificationContent} numberOfLines={2}>
                {notification.content}
              </Text>

              <View style={styles.notificationMeta}>
                <Text style={styles.recipient}>
                  To: {notification.recipient}
                </Text>
                <Text style={styles.timestamp}>
                  {formatDate(notification.createdAt)}
                </Text>
              </View>

              {notification.package && (
                <View style={styles.packageInfo}>
                  <Text style={styles.packageText}>
                    📦 {notification.package.trackingNumber} -{" "}
                    {notification.package.recipientName}
                  </Text>
                </View>
              )}

              <Text style={styles.sentBy}>
                Sent by {notification.sentBy.name} (
                {notification.sentBy.employeeId})
              </Text>
            </View>
          ))
        )}
      </ScrollView>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push("/send-notification")}
        >
          <Plus size={20} color="#FFFFFF" />
          <Text style={styles.actionButtonText}>Send Notification</Text>
        </TouchableOpacity>
      </View>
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
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#003F87",
  },
  headerButton: {
    padding: 8,
  },
  settingsSection: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    marginBottom: 8,
  },
  settingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  settingInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  settingLabel: {
    fontSize: 16,
    marginLeft: 12,
    color: "#333",
  },
  tokenInfo: {
    fontSize: 12,
    color: "#4CAF50",
    marginTop: 8,
    textAlign: "center",
  },
  filterContainer: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginHorizontal: 4,
    borderRadius: 20,
    alignItems: "center",
  },
  activeFilterTab: {
    backgroundColor: "#003F87",
  },
  filterText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  activeFilterText: {
    color: "#FFFFFF",
  },
  notificationList: {
    flex: 1,
  },
  loadingContainer: {
    padding: 40,
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    color: "#666",
  },
  emptyContainer: {
    padding: 40,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#666",
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
    marginTop: 8,
    textAlign: "center",
  },
  notificationItem: {
    backgroundColor: "#FFFFFF",
    margin: 8,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  notificationHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  notificationTypeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  notificationType: {
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 8,
    color: "#333",
  },
  notificationStatus: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusText: {
    fontSize: 12,
    marginLeft: 4,
    color: "#666",
  },
  notificationContent: {
    fontSize: 16,
    color: "#333",
    marginBottom: 8,
    lineHeight: 22,
  },
  notificationMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  recipient: {
    fontSize: 12,
    color: "#666",
    flex: 1,
  },
  timestamp: {
    fontSize: 12,
    color: "#999",
  },
  packageInfo: {
    backgroundColor: "#f0f8ff",
    padding: 8,
    borderRadius: 6,
    marginBottom: 8,
  },
  packageText: {
    fontSize: 12,
    color: "#003F87",
  },
  sentBy: {
    fontSize: 11,
    color: "#999",
    fontStyle: "italic",
  },
  quickActions: {
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  actionButton: {
    backgroundColor: "#003F87",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 8,
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
});
