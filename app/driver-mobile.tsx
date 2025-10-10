import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface DeliveryOrder {
  id: string;
  customerName: string;
  address: string;
  packageCount: number;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  estimatedTime: string;
  status: 'assigned' | 'picked_up' | 'in_transit' | 'delivered';
  specialInstructions?: string;
  contactNumber: string;
}

interface DriverStats {
  todayDeliveries: number;
  completedDeliveries: number;
  pendingDeliveries: number;
  totalEarnings: number;
  rating: number;
  efficiency: number;
}

export default function DriverMobile() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);
  const [stats, setStats] = useState<DriverStats | null>(null);
  const [activeTab, setActiveTab] = useState<'orders' | 'stats' | 'navigation'>('orders');
  const [refreshing, setRefreshing] = useState(false);
  const [driverStatus, setDriverStatus] = useState<'offline' | 'available' | 'busy'>('offline');

  useEffect(() => {
    loadUserData();
    loadOrders();
    loadStats();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadOrders = async () => {
    // Mock driver orders
    const mockOrders: DeliveryOrder[] = [
      {
        id: 'ORD-001',
        customerName: 'Sarah Johnson',
        address: '123 Main St, Downtown',
        packageCount: 2,
        priority: 'high',
        estimatedTime: '15 min',
        status: 'assigned',
        specialInstructions: 'Ring doorbell twice, leave at door',
        contactNumber: '+1 (555) 123-4567'
      },
      {
        id: 'ORD-002',
        customerName: 'Mike Chen',
        address: '456 Oak Ave, Midtown',
        packageCount: 1,
        priority: 'medium',
        estimatedTime: '25 min',
        status: 'assigned',
        contactNumber: '+1 (555) 234-5678'
      },
      {
        id: 'ORD-003',
        customerName: 'Emily Davis',
        address: '789 Pine Rd, Uptown',
        packageCount: 3,
        priority: 'urgent',
        estimatedTime: '10 min',
        status: 'picked_up',
        specialInstructions: 'Fragile items - handle with care',
        contactNumber: '+1 (555) 345-6789'
      }
    ];
    setOrders(mockOrders);
  };

  const loadStats = async () => {
    // Mock driver stats
    const mockStats: DriverStats = {
      todayDeliveries: 12,
      completedDeliveries: 8,
      pendingDeliveries: 4,
      totalEarnings: 156.50,
      rating: 4.8,
      efficiency: 94
    };
    setStats(mockStats);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadOrders(), loadStats()]);
    setRefreshing(false);
  };

  if (!permissionService.hasPermission('driver_mobile')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="car" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Driver Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature is only available to drivers</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const handleStatusChange = (newStatus: 'offline' | 'available' | 'busy') => {
    setDriverStatus(newStatus);
    Alert.alert('Status Updated', `You are now ${newStatus}`);
  };

  const handleOrderAction = (orderId: string, action: 'accept' | 'pickup' | 'deliver' | 'navigate') => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    switch (action) {
      case 'accept':
        Alert.alert('Order Accepted', `Order ${orderId} has been accepted`);
        break;
      case 'pickup':
        Alert.alert('Package Picked Up', `Packages for ${order.customerName} have been picked up`);
        break;
      case 'deliver':
        Alert.alert('Delivery Confirmed', `Order ${orderId} has been delivered`);
        break;
      case 'navigate':
        Alert.alert('Navigation', `Opening navigation to ${order.address}`);
        break;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return '#FF3B30';
      case 'high': return '#FF9500';
      case 'medium': return '#007AFF';
      case 'low': return '#34C759';
      default: return theme.colors.text.secondary;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'assigned': return '#007AFF';
      case 'picked_up': return '#FF9500';
      case 'in_transit': return '#FF9500';
      case 'delivered': return '#34C759';
      default: return theme.colors.text.secondary;
    }
  };

  const renderStatusIndicator = () => (
    <View style={styles.statusContainer}>
      <Text style={styles.statusLabel}>Status:</Text>
      <View style={styles.statusButtons}>
        {(['offline', 'available', 'busy'] as const).map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.statusButton,
              driverStatus === status && styles.statusButtonActive,
              { backgroundColor: driverStatus === status ? 
                (status === 'available' ? '#34C759' : status === 'busy' ? '#FF9500' : '#8E8E93') : 
                theme.colors.background.secondary 
              }
            ]}
            onPress={() => handleStatusChange(status)}
          >
            <Text style={[
              styles.statusButtonText,
              { color: driverStatus === status ? '#FFFFFF' : theme.colors.text.primary }
            ]}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderOrders = () => (
    <ScrollView style={styles.ordersContainer}>
      {orders.map((order) => (
        <View key={order.id} style={styles.orderCard}>
          <View style={styles.orderHeader}>
            <View style={styles.orderInfo}>
              <Text style={styles.orderTitle}>{order.customerName}</Text>
              <Text style={styles.orderAddress}>{order.address}</Text>
            </View>
            <View style={styles.orderMeta}>
              <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(order.priority) }]}>
                <Text style={styles.priorityText}>{order.priority.toUpperCase()}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) }]}>
                <Text style={styles.statusText}>{order.status.replace('_', ' ').toUpperCase()}</Text>
              </View>
            </View>
          </View>

          <View style={styles.orderDetails}>
            <View style={styles.orderDetailRow}>
              <Ionicons name="cube" size={16} color={theme.colors.text.secondary} />
              <Text style={styles.orderDetailText}>{order.packageCount} packages</Text>
            </View>
            <View style={styles.orderDetailRow}>
              <Ionicons name="time" size={16} color={theme.colors.text.secondary} />
              <Text style={styles.orderDetailText}>ETA: {order.estimatedTime}</Text>
            </View>
            <View style={styles.orderDetailRow}>
              <Ionicons name="call" size={16} color={theme.colors.text.secondary} />
              <Text style={styles.orderDetailText}>{order.contactNumber}</Text>
            </View>
          </View>

          {order.specialInstructions && (
            <View style={styles.instructionsContainer}>
              <Ionicons name="information-circle" size={16} color={theme.colors.accent} />
              <Text style={styles.instructionsText}>{order.specialInstructions}</Text>
            </View>
          )}

          <View style={styles.orderActions}>
            {order.status === 'assigned' && (
              <>
                <TouchableOpacity
                  style={[styles.actionButton, styles.acceptButton]}
                  onPress={() => handleOrderAction(order.id, 'accept')}
                >
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                  <Text style={styles.actionButtonText}>Accept</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.navigateButton]}
                  onPress={() => handleOrderAction(order.id, 'navigate')}
                >
                  <Ionicons name="navigate" size={16} color="#FFFFFF" />
                  <Text style={styles.actionButtonText}>Navigate</Text>
                </TouchableOpacity>
              </>
            )}
            {order.status === 'picked_up' && (
              <TouchableOpacity
                style={[styles.actionButton, styles.deliverButton]}
                onPress={() => handleOrderAction(order.id, 'deliver')}
              >
                <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                <Text style={styles.actionButtonText}>Mark Delivered</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const renderStats = () => (
    <ScrollView style={styles.statsContainer}>
      {stats && (
        <>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Ionicons name="cube" size={24} color={theme.colors.accent} />
              <Text style={styles.statValue}>{stats.todayDeliveries}</Text>
              <Text style={styles.statLabel}>Today's Deliveries</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="checkmark-circle" size={24} color="#34C759" />
              <Text style={styles.statValue}>{stats.completedDeliveries}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="time" size={24} color="#FF9500" />
              <Text style={styles.statValue}>{stats.pendingDeliveries}</Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="cash" size={24} color="#34C759" />
              <Text style={styles.statValue}>${stats.totalEarnings}</Text>
              <Text style={styles.statLabel}>Today's Earnings</Text>
            </View>
          </View>

          <View style={styles.performanceSection}>
            <Text style={styles.sectionTitle}>Performance</Text>
            <View style={styles.performanceCard}>
              <View style={styles.performanceRow}>
                <Text style={styles.performanceLabel}>Rating</Text>
                <View style={styles.ratingContainer}>
                  <Ionicons name="star" size={16} color="#FFD700" />
                  <Text style={styles.performanceValue}>{stats.rating}/5.0</Text>
                </View>
              </View>
              <View style={styles.performanceRow}>
                <Text style={styles.performanceLabel}>Efficiency</Text>
                <Text style={styles.performanceValue}>{stats.efficiency}%</Text>
              </View>
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {renderStatusIndicator()}

        <View style={styles.tabContainer}>
          {[
            { key: 'orders', label: 'Orders', icon: 'list' },
            { key: 'stats', label: 'Stats', icon: 'analytics' },
            { key: 'navigation', label: 'Navigation', icon: 'navigate' }
          ].map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, activeTab === tab.key && styles.activeTab]}
              onPress={() => setActiveTab(tab.key as any)}
            >
              <Ionicons 
                name={tab.icon as any} 
                size={20} 
                color={activeTab === tab.key ? theme.colors.accent : theme.colors.text.secondary} 
              />
              <Text style={[
                styles.tabText,
                { color: activeTab === tab.key ? theme.colors.accent : theme.colors.text.secondary }
              ]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {activeTab === 'orders' && renderOrders()}
        {activeTab === 'stats' && renderStats()}
        {activeTab === 'navigation' && (
          <View style={styles.comingSoon}>
            <Ionicons name="navigate" size={64} color={theme.colors.text.secondary} />
            <Text style={styles.comingSoonText}>Navigation Coming Soon</Text>
            <Text style={styles.comingSoonSubtext}>Integrated GPS navigation will be available in the next update</Text>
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
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  accessDeniedText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 16,
    textAlign: 'center',
  },
  accessDeniedSubtext: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
  backButton: {
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: theme.colors.accent,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  statusContainer: {
    padding: 16,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  statusButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  statusButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  statusButtonActive: {
    // Active styles handled in render
  },
  statusButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.accent,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  ordersContainer: {
    padding: 16,
  },
  orderCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  orderInfo: {
    flex: 1,
  },
  orderTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  orderAddress: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  orderMeta: {
    alignItems: 'flex-end',
    gap: 8,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  orderDetails: {
    gap: 8,
    marginBottom: 12,
  },
  orderDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  orderDetailText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  instructionsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 8,
    marginBottom: 12,
  },
  instructionsText: {
    fontSize: 14,
    color: theme.colors.text.primary,
    flex: 1,
  },
  orderActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 4,
  },
  acceptButton: {
    backgroundColor: '#34C759',
  },
  navigateButton: {
    backgroundColor: '#007AFF',
  },
  deliverButton: {
    backgroundColor: '#34C759',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  statsContainer: {
    padding: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginTop: 4,
  },
  performanceSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  performanceCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  performanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  performanceLabel: {
    fontSize: 16,
    color: theme.colors.text.primary,
  },
  performanceValue: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  comingSoon: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  comingSoonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 16,
    textAlign: 'center',
  },
  comingSoonSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
});
