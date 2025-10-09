import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import { Button, Card, LoadingSpinner } from './index';
import notificationService from '../services/notifications';

const NotificationCenter = ({ 
  onNotificationPress,
  onClose,
  style 
}) => {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [permissionStatus, setPermissionStatus] = useState('default');
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    initializeNotifications();
    setupEventListeners();
    
    return () => {
      cleanupEventListeners();
    };
  }, []);

  const initializeNotifications = async () => {
    try {
      setIsLoading(true);
      
      // Check if notifications are supported
      if (!notificationService.isNotificationSupported()) {
        setPermissionStatus('unsupported');
        setIsLoading(false);
        return;
      }

      // Initialize notification service
      await notificationService.initialize();
      
      // Get current permission status
      const permission = notificationService.getPermissionStatus();
      setPermissionStatus(permission);
      
      // Load existing notifications
      const existingNotifications = notificationService.getNotificationQueue();
      setNotifications(existingNotifications);
      setUnreadCount(notificationService.getUnreadCount());
      
    } catch (error) {
      console.error('Initialize notifications error:', error);
      Alert.alert('Error', 'Failed to initialize notifications');
    } finally {
      setIsLoading(false);
    }
  };

  const setupEventListeners = () => {
    notificationService.addEventListener('message', handleNewNotification);
    notificationService.addEventListener('read', handleNotificationRead);
    notificationService.addEventListener('clear', handleNotificationsClear);
  };

  const cleanupEventListeners = () => {
    notificationService.removeEventListener('message', handleNewNotification);
    notificationService.removeEventListener('read', handleNotificationRead);
    notificationService.removeEventListener('clear', handleNotificationsClear);
  };

  const handleNewNotification = (notification) => {
    setNotifications(prev => [notification, ...prev]);
    setUnreadCount(prev => prev + 1);
  };

  const handleNotificationRead = (notification) => {
    setNotifications(prev =>
      prev.map(n => n.id === notification.id ? { ...n, read: true } : n)
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const handleNotificationsClear = () => {
    setNotifications([]);
    setUnreadCount(0);
  };

  const requestPermission = async () => {
    try {
      setIsLoading(true);
      await notificationService.requestPermission();
      setPermissionStatus('granted');
      Alert.alert('Success', 'Notifications enabled successfully!');
    } catch (error) {
      console.error('Request permission error:', error);
      Alert.alert('Error', error.message || 'Failed to enable notifications');
      setPermissionStatus('denied');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNotificationPress = (notification) => {
    // Mark as read
    if (!notification.read) {
      notificationService.markAsRead(notification.id);
    }
    
    // Call parent handler
    if (onNotificationPress) {
      onNotificationPress(notification);
    }
  };

  const clearAllNotifications = () => {
    Alert.alert(
      'Clear All Notifications',
      'Are you sure you want to clear all notifications?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            notificationService.clearNotificationQueue();
          },
        },
      ]
    );
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString();
  };

  const getNotificationIcon = (notification) => {
    const { data } = notification;
    
    switch (data?.type) {
      case 'order_update': return '📦';
      case 'driver_assigned': return '🚗';
      case 'delivery_complete': return '✅';
      case 'payment_success': return '💳';
      case 'chat_message': return '💬';
      case 'promotion': return '🎉';
      default: return '🔔';
    }
  };

  const NotificationItem = ({ notification }) => {
    const { id, title, body, timestamp, read, data } = notification;
    
    return (
      <TouchableOpacity
        style={[
          styles.notificationItem,
          !read && styles.notificationItemUnread
        ]}
        onPress={() => handleNotificationPress(notification)}
      >
        <View style={styles.notificationIcon}>
          <Text style={styles.notificationIconText}>
            {getNotificationIcon(notification)}
          </Text>
        </View>
        
        <View style={styles.notificationContent}>
          <Text style={[
            styles.notificationTitle,
            !read && styles.notificationTitleUnread
          ]}>
            {title}
          </Text>
          <Text style={styles.notificationBody} numberOfLines={2}>
            {body}
          </Text>
          <Text style={styles.notificationTime}>
            {formatTimestamp(timestamp)}
          </Text>
        </View>
        
        {!read && (
          <View style={styles.unreadIndicator} />
        )}
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer, style]}>
        <LoadingSpinner size="large" />
        <Text style={styles.loadingText}>Loading notifications...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title}>Notifications</Text>
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>
        
        <View style={styles.headerRight}>
          {notifications.length > 0 && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={clearAllNotifications}
            >
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
          )}
          
          {onClose && (
            <TouchableOpacity
              style={styles.closeButton}
              onPress={onClose}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Permission Request */}
      {permissionStatus === 'default' && (
        <Card style={styles.permissionCard}>
          <Text style={styles.permissionTitle}>Enable Notifications</Text>
          <Text style={styles.permissionText}>
            Get notified about order updates, messages, and important information.
          </Text>
          <Button
            title="Enable Notifications"
            onPress={requestPermission}
            style={styles.permissionButton}
          />
        </Card>
      )}

      {/* Permission Denied */}
      {permissionStatus === 'denied' && (
        <Card style={styles.permissionCard}>
          <Text style={styles.permissionTitle}>Notifications Blocked</Text>
          <Text style={styles.permissionText}>
            Notifications are currently blocked. Please enable them in your browser settings to receive updates.
          </Text>
        </Card>
      )}

      {/* Unsupported */}
      {permissionStatus === 'unsupported' && (
        <Card style={styles.permissionCard}>
          <Text style={styles.permissionTitle}>Notifications Not Supported</Text>
          <Text style={styles.permissionText}>
            Your browser doesn't support push notifications.
          </Text>
        </Card>
      )}

      {/* Notifications List */}
      {notifications.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateIcon}>🔔</Text>
          <Text style={styles.emptyStateTitle}>No Notifications</Text>
          <Text style={styles.emptyStateText}>
            You'll see notifications here when you receive them.
          </Text>
        </View>
      ) : (
        <ScrollView 
          style={styles.notificationsList}
          showsVerticalScrollIndicator={false}
        >
          {notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  loadingText: {
    marginTop: Spacing.lg,
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  unreadBadge: {
    backgroundColor: Colors.error,
    borderRadius: 10,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    marginLeft: Spacing.sm,
    minWidth: 20,
    alignItems: 'center',
  },
  unreadBadgeText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clearButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginRight: Spacing.sm,
  },
  clearButtonText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.error,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  permissionCard: {
    margin: Spacing.lg,
    padding: Spacing.lg,
    backgroundColor: Colors.primary + '10',
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  permissionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  permissionText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.base,
  },
  permissionButton: {
    alignSelf: 'flex-start',
  },
  notificationsList: {
    flex: 1,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.background,
  },
  notificationItemUnread: {
    backgroundColor: Colors.primary + '05',
  },
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  notificationIconText: {
    fontSize: 18,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  notificationTitleUnread: {
    fontWeight: Typography.fontWeight.semibold,
  },
  notificationBody: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.sm,
  },
  notificationTime: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textTertiary,
  },
  unreadIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
    marginLeft: Spacing.sm,
    marginTop: Spacing.sm,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: Spacing.lg,
  },
  emptyStateTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  emptyStateText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});

export default NotificationCenter;
