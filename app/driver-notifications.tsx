import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface Notification {
  id: string;
  type: 'order_assigned' | 'route_updated' | 'delivery_reminder' | 'emergency' | 'system' | 'promotion';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  actionRequired: boolean;
  relatedOrderId?: string;
  driverId?: string;
}

interface NotificationSettings {
  orderAssignments: boolean;
  routeUpdates: boolean;
  deliveryReminders: boolean;
  emergencyAlerts: boolean;
  systemUpdates: boolean;
  promotions: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  pushNotifications: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
}

export default function DriverNotificationsScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [settings, setSettings] = useState<NotificationSettings>({
    orderAssignments: true,
    routeUpdates: true,
    deliveryReminders: true,
    emergencyAlerts: true,
    systemUpdates: false,
    promotions: false,
    soundEnabled: true,
    vibrationEnabled: true,
    pushNotifications: true,
    emailNotifications: false,
    smsNotifications: false
  });
  const [selectedTab, setSelectedTab] = useState<'notifications' | 'settings'>('notifications');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
    loadNotifications();
    loadSettings();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadNotifications = () => {
    // Mock data - replace with actual API call
    setNotifications([
      {
        id: '1',
        type: 'order_assigned',
        title: 'New Order Assigned',
        message: 'Order ORD-2024-001 has been assigned to you. Pickup at 123 Main St.',
        timestamp: '2024-01-10 14:30:00',
        isRead: false,
        priority: 'high',
        actionRequired: true,
        relatedOrderId: 'ORD-2024-001',
        driverId: 'DRV-001'
      },
      {
        id: '2',
        type: 'route_updated',
        title: 'Route Optimized',
        message: 'Your delivery route has been optimized. New ETA: 3:45 PM.',
        timestamp: '2024-01-10 14:15:00',
        isRead: false,
        priority: 'medium',
        actionRequired: false,
        driverId: 'DRV-001'
      },
      {
        id: '3',
        type: 'delivery_reminder',
        title: 'Delivery Reminder',
        message: 'Reminder: Package delivery to 456 Oak Ave due by 4:00 PM.',
        timestamp: '2024-01-10 13:45:00',
        isRead: true,
        priority: 'medium',
        actionRequired: false,
        relatedOrderId: 'ORD-2024-001'
      },
      {
        id: '4',
        type: 'emergency',
        title: 'Emergency Alert',
        message: 'Weather alert: Heavy rain expected. Drive safely and allow extra time.',
        timestamp: '2024-01-10 13:00:00',
        isRead: true,
        priority: 'urgent',
        actionRequired: false
      },
      {
        id: '5',
        type: 'system',
        title: 'App Update Available',
        message: 'Version 2.1.0 is available with new features and bug fixes.',
        timestamp: '2024-01-10 12:00:00',
        isRead: true,
        priority: 'low',
        actionRequired: false
      }
    ]);
    setLoading(false);
  };

  const loadSettings = () => {
    // Load from storage or API
    // Settings are already initialized with defaults
  };

  const handleNotificationPress = (notification: Notification) => {
    // Mark as read
    setNotifications(notifications.map(n => 
      n.id === notification.id ? { ...n, isRead: true } : n
    ));

    if (notification.actionRequired) {
      if (notification.type === 'order_assigned' && notification.relatedOrderId) {
        Alert.alert(
          'Order Action Required',
          `Accept order ${notification.relatedOrderId}?`,
          [
            { text: 'Decline', style: 'cancel' },
            { text: 'Accept', onPress: () => {
              Alert.alert('Order Accepted', 'You have accepted the delivery order.');
            }}
          ]
        );
      }
    } else {
      Alert.alert(notification.title, notification.message);
    }
  };

  const handleMarkAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    Alert.alert('Success', 'All notifications marked as read.');
  };

  const handleClearAll = () => {
    Alert.alert(
      'Clear All Notifications',
      'Are you sure you want to clear all notifications?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear All', style: 'destructive', onPress: () => {
          setNotifications([]);
          Alert.alert('Cleared', 'All notifications have been cleared.');
        }}
      ]
    );
  };

  const handleSettingChange = (setting: keyof NotificationSettings, value: boolean) => {
    setSettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  const handleTestNotification = () => {
    Alert.alert(
      'Test Notification',
      'This is a test notification to verify your settings.',
      [{ text: 'OK' }]
    );
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'order_assigned': return 'cube';
      case 'route_updated': return 'map';
      case 'delivery_reminder': return 'time';
      case 'emergency': return 'warning';
      case 'system': return 'settings';
      case 'promotion': return 'gift';
      default: return 'notifications';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return '#EF4444';
      case 'high': return '#F59E0B';
      case 'medium': return '#3B82F6';
      case 'low': return '#10B981';
      default: return theme.colors.text.secondary;
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (!permissionService.hasPermission('driver_notifications') && !permissionService.hasPermission('driver_operations')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="notifications-outline" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Access Denied</Text>
          <Text style={styles.accessDeniedSubtext}>
            You don't have permission to access driver notifications.
          </Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Driver Notifications</Text>
        <View style={styles.headerActions}>
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{unreadCount}</Text>
            </View>
          )}
          <TouchableOpacity onPress={handleMarkAllRead} style={styles.actionButton}>
            <Ionicons name="checkmark-done" size={20} color="#007AFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'notifications' && styles.activeTab]}
          onPress={() => setSelectedTab('notifications')}
        >
          <Text style={[styles.tabText, selectedTab === 'notifications' && styles.activeTabText]}>
            Notifications
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'settings' && styles.activeTab]}
          onPress={() => setSelectedTab('settings')}
        >
          <Text style={[styles.tabText, selectedTab === 'settings' && styles.activeTabText]}>
            Settings
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {selectedTab === 'notifications' ? (
          // Notifications Tab
          <View>
            {notifications.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="notifications-off" size={64} color={theme.colors.text.secondary} />
                <Text style={styles.emptyStateText}>No notifications</Text>
                <Text style={styles.emptyStateSubtext}>
                  You're all caught up! New notifications will appear here.
                </Text>
              </View>
            ) : (
              <>
                <View style={styles.actionsRow}>
                  <TouchableOpacity onPress={handleMarkAllRead} style={styles.bulkActionButton}>
                    <Ionicons name="checkmark-done" size={16} color="#007AFF" />
                    <Text style={styles.bulkActionText}>Mark All Read</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleClearAll} style={styles.bulkActionButton}>
                    <Ionicons name="trash" size={16} color="#EF4444" />
                    <Text style={[styles.bulkActionText, { color: '#EF4444' }]}>Clear All</Text>
                  </TouchableOpacity>
                </View>

                {notifications.map((notification) => (
                  <TouchableOpacity
                    key={notification.id}
                    style={[
                      styles.notificationItem,
                      !notification.isRead && styles.unreadNotification
                    ]}
                    onPress={() => handleNotificationPress(notification)}
                  >
                    <View style={styles.notificationHeader}>
                      <View style={styles.notificationIcon}>
                        <Ionicons 
                          name={getNotificationIcon(notification.type)} 
                          size={24} 
                          color={getPriorityColor(notification.priority)} 
                        />
                      </View>
                      <View style={styles.notificationContent}>
                        <View style={styles.notificationTitleRow}>
                          <Text style={[
                            styles.notificationTitle,
                            !notification.isRead && styles.unreadTitle
                          ]}>
                            {notification.title}
                          </Text>
                          {notification.actionRequired && (
                            <View style={styles.actionRequiredBadge}>
                              <Text style={styles.actionRequiredText}>ACTION</Text>
                            </View>
                          )}
                        </View>
                        <Text style={styles.notificationMessage}>{notification.message}</Text>
                        <Text style={styles.notificationTime}>{notification.timestamp}</Text>
                      </View>
                      {!notification.isRead && (
                        <View style={styles.unreadIndicator} />
                      )}
                    </View>
                  </TouchableOpacity>
                ))}
              </>
            )}
          </View>
        ) : (
          // Settings Tab
          <View>
            <View style={styles.settingsSection}>
              <Text style={styles.settingsSectionTitle}>Notification Types</Text>
              
              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingLabel}>Order Assignments</Text>
                  <Text style={styles.settingDescription}>New delivery orders assigned to you</Text>
                </View>
                <Switch
                  value={settings.orderAssignments}
                  onValueChange={(value) => handleSettingChange('orderAssignments', value)}
                  trackColor={{ false: theme.colors.border, true: '#007AFF' }}
                  thumbColor={settings.orderAssignments ? '#FFFFFF' : '#f4f3f4'}
                />
              </View>

              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingLabel}>Route Updates</Text>
                  <Text style={styles.settingDescription}>Changes to your delivery route</Text>
                </View>
                <Switch
                  value={settings.routeUpdates}
                  onValueChange={(value) => handleSettingChange('routeUpdates', value)}
                  trackColor={{ false: theme.colors.border, true: '#007AFF' }}
                  thumbColor={settings.routeUpdates ? '#FFFFFF' : '#f4f3f4'}
                />
              </View>

              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingLabel}>Delivery Reminders</Text>
                  <Text style={styles.settingDescription}>Reminders for upcoming deliveries</Text>
                </View>
                <Switch
                  value={settings.deliveryReminders}
                  onValueChange={(value) => handleSettingChange('deliveryReminders', value)}
                  trackColor={{ false: theme.colors.border, true: '#007AFF' }}
                  thumbColor={settings.deliveryReminders ? '#FFFFFF' : '#f4f3f4'}
                />
              </View>

              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingLabel}>Emergency Alerts</Text>
                  <Text style={styles.settingDescription}>Critical safety and weather alerts</Text>
                </View>
                <Switch
                  value={settings.emergencyAlerts}
                  onValueChange={(value) => handleSettingChange('emergencyAlerts', value)}
                  trackColor={{ false: theme.colors.border, true: '#007AFF' }}
                  thumbColor={settings.emergencyAlerts ? '#FFFFFF' : '#f4f3f4'}
                />
              </View>

              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingLabel}>System Updates</Text>
                  <Text style={styles.settingDescription}>App updates and maintenance notices</Text>
                </View>
                <Switch
                  value={settings.systemUpdates}
                  onValueChange={(value) => handleSettingChange('systemUpdates', value)}
                  trackColor={{ false: theme.colors.border, true: '#007AFF' }}
                  thumbColor={settings.systemUpdates ? '#FFFFFF' : '#f4f3f4'}
                />
              </View>

              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingLabel}>Promotions</Text>
                  <Text style={styles.settingDescription}>Special offers and incentives</Text>
                </View>
                <Switch
                  value={settings.promotions}
                  onValueChange={(value) => handleSettingChange('promotions', value)}
                  trackColor={{ false: theme.colors.border, true: '#007AFF' }}
                  thumbColor={settings.promotions ? '#FFFFFF' : '#f4f3f4'}
                />
              </View>
            </View>

            <View style={styles.settingsSection}>
              <Text style={styles.settingsSectionTitle}>Delivery Methods</Text>
              
              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingLabel}>Push Notifications</Text>
                  <Text style={styles.settingDescription}>In-app notifications</Text>
                </View>
                <Switch
                  value={settings.pushNotifications}
                  onValueChange={(value) => handleSettingChange('pushNotifications', value)}
                  trackColor={{ false: theme.colors.border, true: '#007AFF' }}
                  thumbColor={settings.pushNotifications ? '#FFFFFF' : '#f4f3f4'}
                />
              </View>

              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingLabel}>Email Notifications</Text>
                  <Text style={styles.settingDescription}>Notifications via email</Text>
                </View>
                <Switch
                  value={settings.emailNotifications}
                  onValueChange={(value) => handleSettingChange('emailNotifications', value)}
                  trackColor={{ false: theme.colors.border, true: '#007AFF' }}
                  thumbColor={settings.emailNotifications ? '#FFFFFF' : '#f4f3f4'}
                />
              </View>

              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingLabel}>SMS Notifications</Text>
                  <Text style={styles.settingDescription}>Text message notifications</Text>
                </View>
                <Switch
                  value={settings.smsNotifications}
                  onValueChange={(value) => handleSettingChange('smsNotifications', value)}
                  trackColor={{ false: theme.colors.border, true: '#007AFF' }}
                  thumbColor={settings.smsNotifications ? '#FFFFFF' : '#f4f3f4'}
                />
              </View>
            </View>

            <View style={styles.settingsSection}>
              <Text style={styles.settingsSectionTitle}>Sound & Vibration</Text>
              
              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingLabel}>Sound</Text>
                  <Text style={styles.settingDescription}>Play sound for notifications</Text>
                </View>
                <Switch
                  value={settings.soundEnabled}
                  onValueChange={(value) => handleSettingChange('soundEnabled', value)}
                  trackColor={{ false: theme.colors.border, true: '#007AFF' }}
                  thumbColor={settings.soundEnabled ? '#FFFFFF' : '#f4f3f4'}
                />
              </View>

              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingLabel}>Vibration</Text>
                  <Text style={styles.settingDescription}>Vibrate for notifications</Text>
                </View>
                <Switch
                  value={settings.vibrationEnabled}
                  onValueChange={(value) => handleSettingChange('vibrationEnabled', value)}
                  trackColor={{ false: theme.colors.border, true: '#007AFF' }}
                  thumbColor={settings.vibrationEnabled ? '#FFFFFF' : '#f4f3f4'}
                />
              </View>
            </View>

            <TouchableOpacity onPress={handleTestNotification} style={styles.testButton}>
              <Ionicons name="notifications" size={20} color="#007AFF" />
              <Text style={styles.testButtonText}>Test Notification</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  unreadBadge: {
    backgroundColor: '#EF4444',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginRight: 8,
    minWidth: 20,
    alignItems: 'center',
  },
  unreadText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  actionButton: {
    padding: 8,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    margin: 20,
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: theme.colors.background.primary,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text.secondary,
  },
  activeTabText: {
    color: theme.colors.text.primary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  bulkActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: theme.colors.background.secondary,
  },
  bulkActionText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  notificationItem: {
    backgroundColor: theme.colors.background.secondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  unreadNotification: {
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  notificationIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text.primary,
    flex: 1,
  },
  unreadTitle: {
    fontWeight: '600',
  },
  actionRequiredBadge: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  actionRequiredText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  notificationMessage: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
    marginBottom: 8,
  },
  notificationTime: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  unreadIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#007AFF',
    marginLeft: 8,
    marginTop: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  settingsSection: {
    marginBottom: 24,
  },
  settingsSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.background.secondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background.secondary,
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  testButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  accessDeniedText: {
    fontSize: 24,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  accessDeniedSubtext: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
