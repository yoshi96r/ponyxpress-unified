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

interface DispatchOrder {
  id: string;
  customerName: string;
  pickupAddress: string;
  deliveryAddress: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  serviceType: 'standard' | 'express' | 'overnight' | 'same_day';
  estimatedDistance: number;
  estimatedTime: number;
  packageWeight: number;
  status: 'pending' | 'assigned' | 'in_transit' | 'delivered';
  createdAt: string;
  deadline: string;
}

interface Driver {
  id: string;
  name: string;
  status: 'available' | 'busy' | 'offline';
  currentLocation: string;
  capacity: number;
  currentLoad: number;
  rating: number;
  vehicleType: string;
  estimatedArrival?: string;
}

interface DispatchRecommendation {
  driverId: string;
  driverName: string;
  score: number;
  reasons: string[];
  estimatedTime: string;
  efficiency: number;
}

export default function SmartDispatchScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [pendingOrders, setPendingOrders] = useState<DispatchOrder[]>([]);
  const [availableDrivers, setAvailableDrivers] = useState<Driver[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<DispatchOrder | null>(null);
  const [recommendations, setRecommendations] = useState<DispatchRecommendation[]>([]);
  const [autoDispatch, setAutoDispatch] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
    loadPendingOrders();
    loadAvailableDrivers();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadPendingOrders = () => {
    // Mock data - replace with actual API call
    setPendingOrders([
      {
        id: 'ORD-2024-001',
        customerName: 'John Smith',
        pickupAddress: '123 Main St, Downtown',
        deliveryAddress: '456 Oak Ave, Uptown',
        priority: 'high',
        serviceType: 'express',
        estimatedDistance: 5.2,
        estimatedTime: 25,
        packageWeight: 2.5,
        status: 'pending',
        createdAt: '2024-01-10 09:30:00',
        deadline: '2024-01-10 14:00:00'
      },
      {
        id: 'ORD-2024-002',
        customerName: 'Sarah Johnson',
        pickupAddress: '789 Pine St, Midtown',
        deliveryAddress: '321 Elm Dr, Suburbs',
        priority: 'medium',
        serviceType: 'standard',
        estimatedDistance: 8.7,
        estimatedTime: 35,
        packageWeight: 1.2,
        status: 'pending',
        createdAt: '2024-01-10 10:15:00',
        deadline: '2024-01-11 17:00:00'
      },
      {
        id: 'ORD-2024-003',
        customerName: 'Mike Wilson',
        pickupAddress: '555 Cedar Blvd, Industrial',
        deliveryAddress: '777 Maple St, Downtown',
        priority: 'urgent',
        serviceType: 'same_day',
        estimatedDistance: 3.1,
        estimatedTime: 15,
        packageWeight: 0.8,
        status: 'pending',
        createdAt: '2024-01-10 11:00:00',
        deadline: '2024-01-10 16:00:00'
      }
    ]);
  };

  const loadAvailableDrivers = () => {
    // Mock data - replace with actual API call
    setAvailableDrivers([
      {
        id: 'DRV-001',
        name: 'Alex Rodriguez',
        status: 'available',
        currentLocation: 'Downtown Hub',
        capacity: 50,
        currentLoad: 15,
        rating: 4.8,
        vehicleType: 'Van',
        estimatedArrival: '5 min'
      },
      {
        id: 'DRV-002',
        name: 'Emma Thompson',
        status: 'available',
        currentLocation: 'Midtown Station',
        capacity: 30,
        currentLoad: 8,
        rating: 4.9,
        vehicleType: 'Car',
        estimatedArrival: '12 min'
      },
      {
        id: 'DRV-003',
        name: 'David Chen',
        status: 'busy',
        currentLocation: 'Route 15',
        capacity: 75,
        currentLoad: 45,
        rating: 4.7,
        vehicleType: 'Truck',
        estimatedArrival: '25 min'
      }
    ]);
    setLoading(false);
  };

  const generateRecommendations = (order: DispatchOrder) => {
    // Mock AI-powered recommendations
    const mockRecommendations: DispatchRecommendation[] = [
      {
        driverId: 'DRV-001',
        driverName: 'Alex Rodriguez',
        score: 95,
        reasons: ['Closest to pickup', 'High rating', 'Available capacity'],
        estimatedTime: '20 min',
        efficiency: 92
      },
      {
        driverId: 'DRV-002',
        driverName: 'Emma Thompson',
        score: 87,
        reasons: ['Optimal route match', 'Excellent rating', 'Light current load'],
        estimatedTime: '28 min',
        efficiency: 88
      },
      {
        driverId: 'DRV-003',
        driverName: 'David Chen',
        score: 72,
        reasons: ['Large capacity', 'Good rating', 'Will be available soon'],
        estimatedTime: '35 min',
        efficiency: 75
      }
    ];
    setRecommendations(mockRecommendations);
  };

  const handleOrderSelect = (order: DispatchOrder) => {
    setSelectedOrder(order);
    generateRecommendations(order);
  };

  const handleDispatch = (driverId: string, orderId: string) => {
    Alert.alert(
      'Confirm Dispatch',
      `Assign order ${orderId} to ${recommendations.find(r => r.driverId === driverId)?.driverName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Dispatch', onPress: () => {
          // Update order status
          setPendingOrders(orders => 
            orders.map(order => 
              order.id === orderId ? { ...order, status: 'assigned' } : order
            )
          );
          setSelectedOrder(null);
          setRecommendations([]);
          Alert.alert('Success', 'Order dispatched successfully!');
        }}
      ]
    );
  };

  const handleAutoDispatch = () => {
    if (pendingOrders.length === 0) {
      Alert.alert('No Orders', 'No pending orders to dispatch.');
      return;
    }

    Alert.alert(
      'Auto Dispatch',
      `Automatically dispatch ${pendingOrders.length} pending orders using AI optimization?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Dispatch All', onPress: () => {
          // Mock auto dispatch
          setPendingOrders([]);
          Alert.alert('Success', 'All orders have been automatically dispatched!');
        }}
      ]
    );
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return '#10B981';
      case 'busy': return '#F59E0B';
      case 'offline': return '#6B7280';
      default: return theme.colors.text.secondary;
    }
  };

  if (!permissionService.hasPermission('dispatch_management') && !permissionService.hasPermission('operations')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="car-outline" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Access Denied</Text>
          <Text style={styles.accessDeniedSubtext}>
            You don't have permission to access smart dispatch.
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
        <Text style={styles.title}>Smart Dispatch</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleAutoDispatch} style={styles.autoButton}>
            <Ionicons name="flash" size={20} color="#FFFFFF" />
            <Text style={styles.autoButtonText}>Auto</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Auto Dispatch Toggle */}
      <View style={styles.autoDispatchContainer}>
        <View style={styles.autoDispatchInfo}>
          <Text style={styles.autoDispatchLabel}>Auto Dispatch</Text>
          <Text style={styles.autoDispatchDescription}>
            Automatically assign orders to optimal drivers
          </Text>
        </View>
        <Switch
          value={autoDispatch}
          onValueChange={setAutoDispatch}
          trackColor={{ false: theme.colors.border, true: '#007AFF' }}
          thumbColor={autoDispatch ? '#FFFFFF' : '#f4f3f4'}
        />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Pending Orders */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pending Orders ({pendingOrders.length})</Text>
          
          {pendingOrders.map((order) => (
            <TouchableOpacity
              key={order.id}
              style={[
                styles.orderItem,
                selectedOrder?.id === order.id && styles.selectedOrderItem
              ]}
              onPress={() => handleOrderSelect(order)}
            >
              <View style={styles.orderHeader}>
                <Text style={styles.orderId}>{order.id}</Text>
                <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(order.priority) }]}>
                  <Text style={styles.priorityText}>{order.priority.toUpperCase()}</Text>
                </View>
              </View>

              <Text style={styles.customerName}>{order.customerName}</Text>
              
              <View style={styles.addressContainer}>
                <View style={styles.addressRow}>
                  <Ionicons name="location" size={16} color="#10B981" />
                  <Text style={styles.addressText}>{order.pickupAddress}</Text>
                </View>
                <View style={styles.addressRow}>
                  <Ionicons name="flag" size={16} color="#EF4444" />
                  <Text style={styles.addressText}>{order.deliveryAddress}</Text>
                </View>
              </View>

              <View style={styles.orderStats}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Distance</Text>
                  <Text style={styles.statValue}>{order.estimatedDistance} mi</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Time</Text>
                  <Text style={styles.statValue}>{order.estimatedTime} min</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Weight</Text>
                  <Text style={styles.statValue}>{order.packageWeight} lbs</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Deadline</Text>
                  <Text style={styles.statValue}>{order.deadline.split(' ')[1]}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Driver Recommendations */}
        {selectedOrder && recommendations.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Recommended Drivers for {selectedOrder.id}
            </Text>
            
            {recommendations.map((rec) => (
              <View key={rec.driverId} style={styles.recommendationItem}>
                <View style={styles.recommendationHeader}>
                  <View style={styles.driverInfo}>
                    <Text style={styles.driverName}>{rec.driverName}</Text>
                    <View style={styles.scoreContainer}>
                      <Text style={styles.scoreLabel}>Match Score:</Text>
                      <Text style={[styles.scoreValue, { color: rec.score >= 90 ? '#10B981' : rec.score >= 80 ? '#F59E0B' : '#EF4444' }]}>
                        {rec.score}%
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleDispatch(rec.driverId, selectedOrder.id)}
                    style={styles.dispatchButton}
                  >
                    <Text style={styles.dispatchButtonText}>Dispatch</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.recommendationDetails}>
                  <Text style={styles.estimatedTime}>ETA: {rec.estimatedTime}</Text>
                  <Text style={styles.efficiency}>Efficiency: {rec.efficiency}%</Text>
                </View>

                <View style={styles.reasonsContainer}>
                  {rec.reasons.map((reason, index) => (
                    <View key={index} style={styles.reasonTag}>
                      <Text style={styles.reasonText}>{reason}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Available Drivers */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Available Drivers</Text>
          
          {availableDrivers.map((driver) => (
            <View key={driver.id} style={styles.driverItem}>
              <View style={styles.driverHeader}>
                <View style={styles.driverBasicInfo}>
                  <Text style={styles.driverName}>{driver.name}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(driver.status) }]}>
                    <Text style={styles.statusText}>{driver.status.toUpperCase()}</Text>
                  </View>
                </View>
                <Text style={styles.vehicleType}>{driver.vehicleType}</Text>
              </View>

              <View style={styles.driverStats}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Location</Text>
                  <Text style={styles.statValue}>{driver.currentLocation}</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Load</Text>
                  <Text style={styles.statValue}>{driver.currentLoad}/{driver.capacity} lbs</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Rating</Text>
                  <View style={styles.ratingContainer}>
                    <Ionicons name="star" size={14} color="#F59E0B" />
                    <Text style={styles.statValue}>{driver.rating}</Text>
                  </View>
                </View>
                {driver.estimatedArrival && (
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>ETA</Text>
                    <Text style={styles.statValue}>{driver.estimatedArrival}</Text>
                  </View>
                )}
              </View>
            </View>
          ))}
        </View>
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
  autoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  autoButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  autoDispatchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.background.secondary,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  autoDispatchInfo: {
    flex: 1,
  },
  autoDispatchLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  autoDispatchDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  orderItem: {
    backgroundColor: theme.colors.background.secondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedOrderItem: {
    borderColor: '#007AFF',
    backgroundColor: '#007AFF10',
  },
  orderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  orderId: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  priorityText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  customerName: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
  addressContainer: {
    marginBottom: 12,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  addressText: {
    fontSize: 14,
    color: theme.colors.text.primary,
    marginLeft: 8,
    flex: 1,
  },
  orderStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  recommendationItem: {
    backgroundColor: theme.colors.background.secondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  driverInfo: {
    flex: 1,
  },
  driverName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginRight: 4,
  },
  scoreValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  dispatchButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  dispatchButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  recommendationDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  estimatedTime: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  efficiency: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  reasonsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  reasonTag: {
    backgroundColor: '#007AFF20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  reasonText: {
    color: '#007AFF',
    fontSize: 12,
    fontWeight: '500',
  },
  driverItem: {
    backgroundColor: theme.colors.background.secondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  driverHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  driverBasicInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginLeft: 8,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  vehicleType: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  driverStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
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
