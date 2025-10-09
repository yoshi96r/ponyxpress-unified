import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card, ProofOfDelivery } from '../../components';

const DeliveryOperationsScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('active');
  const [deliveries, setDeliveries] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [showPOD, setShowPOD] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [metrics, setMetrics] = useState({});

  useEffect(() => {
    loadDeliveryData();
  }, []);

  const loadDeliveryData = async () => {
    try {
      // Mock comprehensive delivery data
      const mockDeliveries = [
        {
          id: 'DEL001',
          trackingNumber: 'FF20241205001',
          status: 'out_for_delivery',
          priority: 'urgent',
          customerName: 'John Smith',
          deliveryAddress: '123 Main St, New York, NY 10001',
          estimatedDelivery: '2024-12-05T14:30:00Z',
          driverId: 'DRV001',
          driverName: 'Mike Johnson',
          packageType: 'Standard',
          weight: '2.5 lbs',
          attempts: 1,
          lastUpdate: '2024-12-05T13:15:00Z',
          gpsLocation: { lat: 40.7128, lng: -74.0060 },
          route: 'Route A-1',
          specialInstructions: 'Leave at front door if no answer'
        },
        {
          id: 'DEL002',
          trackingNumber: 'FF20241205002',
          status: 'in_transit',
          priority: 'standard',
          customerName: 'Sarah Davis',
          deliveryAddress: '456 Oak Ave, Brooklyn, NY 11201',
          estimatedDelivery: '2024-12-05T16:00:00Z',
          driverId: 'DRV002',
          driverName: 'Lisa Chen',
          packageType: 'Express',
          weight: '1.2 lbs',
          attempts: 0,
          lastUpdate: '2024-12-05T12:45:00Z',
          gpsLocation: { lat: 40.6892, lng: -73.9442 },
          route: 'Route B-2',
          specialInstructions: 'Ring doorbell twice'
        },
        {
          id: 'DEL003',
          trackingNumber: 'FF20241205003',
          status: 'failed_attempt',
          priority: 'standard',
          customerName: 'Robert Wilson',
          deliveryAddress: '789 Pine St, Queens, NY 11375',
          estimatedDelivery: '2024-12-05T15:30:00Z',
          driverId: 'DRV001',
          driverName: 'Mike Johnson',
          packageType: 'Standard',
          weight: '3.8 lbs',
          attempts: 2,
          lastUpdate: '2024-12-05T11:30:00Z',
          gpsLocation: { lat: 40.7282, lng: -73.7949 },
          route: 'Route A-1',
          failureReason: 'Customer not available',
          nextAttempt: '2024-12-06T10:00:00Z'
        },
        {
          id: 'DEL004',
          trackingNumber: 'FF20241205004',
          status: 'delivered',
          priority: 'express',
          customerName: 'Emily Johnson',
          deliveryAddress: '321 Elm St, Manhattan, NY 10002',
          estimatedDelivery: '2024-12-05T12:00:00Z',
          actualDelivery: '2024-12-05T11:45:00Z',
          driverId: 'DRV002',
          driverName: 'Lisa Chen',
          packageType: 'Express',
          weight: '0.8 lbs',
          attempts: 1,
          lastUpdate: '2024-12-05T11:45:00Z',
          gpsLocation: { lat: 40.7589, lng: -73.9851 },
          route: 'Route B-2',
          deliveredTo: 'Emily Johnson',
          proofOfDelivery: 'POD-1733404500'
        }
      ];

      const mockDrivers = [
        {
          id: 'DRV001',
          name: 'Mike Johnson',
          status: 'active',
          currentLocation: { lat: 40.7128, lng: -74.0060 },
          deliveriesAssigned: 8,
          deliveriesCompleted: 5,
          vehicle: 'Van #FF-001',
          route: 'Route A-1',
          rating: 4.8,
          phone: '+1 (555) 123-4567'
        },
        {
          id: 'DRV002',
          name: 'Lisa Chen',
          status: 'active',
          currentLocation: { lat: 40.6892, lng: -73.9442 },
          deliveriesAssigned: 6,
          deliveriesCompleted: 4,
          vehicle: 'Truck #FF-002',
          route: 'Route B-2',
          rating: 4.9,
          phone: '+1 (555) 987-6543'
        }
      ];

      const mockMetrics = {
        totalDeliveries: 45,
        completedToday: 32,
        inProgress: 8,
        failedAttempts: 5,
        onTimeRate: 94.2,
        avgDeliveryTime: 28,
        activeDrivers: 12,
        totalDrivers: 15
      };

      setDeliveries(mockDeliveries);
      setDrivers(mockDrivers);
      setMetrics(mockMetrics);
    } catch (error) {
      Alert.alert('Error', 'Failed to load delivery data');
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadDeliveryData();
    setIsRefreshing(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'out_for_delivery': return Colors.warning;
      case 'in_transit': return Colors.info;
      case 'delivered': return Colors.success;
      case 'failed_attempt': return Colors.error;
      default: return Colors.textSecondary;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return Colors.error;
      case 'express': return Colors.warning;
      default: return Colors.textSecondary;
    }
  };

  const handleDeliveryAction = (delivery, action) => {
    switch (action) {
      case 'complete':
        setSelectedDelivery(delivery);
        setShowPOD(true);
        break;
      case 'reassign':
        showDriverAssignment(delivery);
        break;
      case 'contact_customer':
        Alert.alert('Contact Customer', `Calling ${delivery.customerName}...`);
        break;
      case 'view_map':
        Alert.alert('Map View', `Opening map for ${delivery.trackingNumber}`);
        break;
    }
  };

  const showDriverAssignment = (delivery) => {
    Alert.alert(
      'Reassign Driver',
      `Reassign delivery ${delivery.trackingNumber}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reassign', onPress: () => reassignDelivery(delivery) }
      ]
    );
  };

  const reassignDelivery = (delivery) => {
    Alert.alert('Driver Reassigned', `Delivery ${delivery.trackingNumber} has been reassigned.`);
  };

  const handlePODComplete = (deliveryProof) => {
    setShowPOD(false);
    setSelectedDelivery(null);
    
    // Update delivery status
    setDeliveries(prev => prev.map(delivery => 
      delivery.id === deliveryProof.packageId 
        ? { ...delivery, status: deliveryProof.deliveryStatus }
        : delivery
    ));

    Alert.alert('Delivery Updated', 'Delivery status has been updated successfully.');
  };

  const renderTabButton = (tab, title, count) => (
    <TouchableOpacity
      style={[styles.tabButton, activeTab === tab && styles.activeTab]}
      onPress={() => setActiveTab(tab)}
    >
      <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
        {title}
      </Text>
      {count !== undefined && (
        <View style={styles.tabBadge}>
          <Text style={styles.tabBadgeText}>{count}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  const renderMetricsOverview = () => (
    <Card style={styles.metricsCard}>
      <Text style={styles.metricsTitle}>Today's Performance</Text>
      <View style={styles.metricsGrid}>
        <View style={styles.metricItem}>
          <Text style={styles.metricValue}>{metrics.completedToday}</Text>
          <Text style={styles.metricLabel}>Completed</Text>
        </View>
        <View style={styles.metricItem}>
          <Text style={styles.metricValue}>{metrics.inProgress}</Text>
          <Text style={styles.metricLabel}>In Progress</Text>
        </View>
        <View style={styles.metricItem}>
          <Text style={styles.metricValue}>{metrics.onTimeRate}%</Text>
          <Text style={styles.metricLabel}>On Time</Text>
        </View>
        <View style={styles.metricItem}>
          <Text style={styles.metricValue}>{metrics.avgDeliveryTime}m</Text>
          <Text style={styles.metricLabel}>Avg Time</Text>
        </View>
      </View>
    </Card>
  );

  const renderDeliveryCard = (delivery) => (
    <Card key={delivery.id} style={styles.deliveryCard}>
      <View style={styles.deliveryHeader}>
        <View style={styles.deliveryInfo}>
          <Text style={styles.trackingNumber}>{delivery.trackingNumber}</Text>
          <View style={styles.statusRow}>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(delivery.status) + '20' }]}>
              <Text style={[styles.statusText, { color: getStatusColor(delivery.status) }]}>
                {delivery.status.replace('_', ' ').toUpperCase()}
              </Text>
            </View>
            {delivery.priority === 'urgent' && (
              <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(delivery.priority) + '20' }]}>
                <Text style={[styles.priorityText, { color: getPriorityColor(delivery.priority) }]}>
                  URGENT
                </Text>
              </View>
            )}
          </View>
        </View>
        <TouchableOpacity 
          style={styles.mapButton}
          onPress={() => handleDeliveryAction(delivery, 'view_map')}
        >
          <Text style={styles.mapIcon}>🗺️</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.deliveryDetails}>
        <Text style={styles.customerName}>{delivery.customerName}</Text>
        <Text style={styles.deliveryAddress}>{delivery.deliveryAddress}</Text>
        
        <View style={styles.deliveryMeta}>
          <Text style={styles.metaText}>Driver: {delivery.driverName}</Text>
          <Text style={styles.metaText}>ETA: {new Date(delivery.estimatedDelivery).toLocaleTimeString()}</Text>
          {delivery.attempts > 0 && (
            <Text style={styles.metaText}>Attempts: {delivery.attempts}</Text>
          )}
        </View>

        {delivery.specialInstructions && (
          <Text style={styles.specialInstructions}>📝 {delivery.specialInstructions}</Text>
        )}

        {delivery.status === 'failed_attempt' && (
          <View style={styles.failureInfo}>
            <Text style={styles.failureReason}>❌ {delivery.failureReason}</Text>
            <Text style={styles.nextAttempt}>
              Next attempt: {new Date(delivery.nextAttempt).toLocaleString()}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.deliveryActions}>
        {delivery.status === 'out_for_delivery' && (
          <Button
            title="Complete Delivery"
            onPress={() => handleDeliveryAction(delivery, 'complete')}
            style={styles.actionButton}
          />
        )}
        
        <TouchableOpacity 
          style={styles.secondaryButton}
          onPress={() => handleDeliveryAction(delivery, 'contact_customer')}
        >
          <Text style={styles.secondaryButtonText}>📞 Contact</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.secondaryButton}
          onPress={() => handleDeliveryAction(delivery, 'reassign')}
        >
          <Text style={styles.secondaryButtonText}>🔄 Reassign</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );

  const renderDriverCard = (driver) => (
    <Card key={driver.id} style={styles.driverCard}>
      <View style={styles.driverHeader}>
        <View style={styles.driverInfo}>
          <Text style={styles.driverName}>{driver.name}</Text>
          <Text style={styles.driverVehicle}>{driver.vehicle} • {driver.route}</Text>
        </View>
        <View style={styles.driverStatus}>
          <View style={[styles.statusDot, { backgroundColor: Colors.success }]} />
          <Text style={styles.statusLabel}>Active</Text>
        </View>
      </View>
      
      <View style={styles.driverStats}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{driver.deliveriesCompleted}/{driver.deliveriesAssigned}</Text>
          <Text style={styles.statLabel}>Deliveries</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{driver.rating}</Text>
          <Text style={styles.statLabel}>Rating</Text>
        </View>
      </View>
    </Card>
  );

  const filteredDeliveries = deliveries.filter(delivery => {
    switch (activeTab) {
      case 'active':
        return ['out_for_delivery', 'in_transit'].includes(delivery.status);
      case 'completed':
        return delivery.status === 'delivered';
      case 'failed':
        return delivery.status === 'failed_attempt';
      default:
        return true;
    }
  });

  if (showPOD && selectedDelivery) {
    return (
      <ProofOfDelivery
        packageInfo={selectedDelivery}
        onDeliveryComplete={handlePODComplete}
        onCancel={() => setShowPOD(false)}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Delivery Operations</Text>
        <Text style={styles.subtitle}>Real-time delivery management</Text>
      </View>

      {renderMetricsOverview()}

      <View style={styles.tabContainer}>
        {renderTabButton('active', 'Active', metrics.inProgress)}
        {renderTabButton('completed', 'Completed', metrics.completedToday)}
        {renderTabButton('failed', 'Failed', metrics.failedAttempts)}
        {renderTabButton('drivers', 'Drivers', metrics.activeDrivers)}
      </View>

      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'drivers' ? (
          drivers.map(renderDriverCard)
        ) : (
          filteredDeliveries.map(renderDeliveryCard)
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  metricsCard: {
    margin: Spacing.sm,
    padding: Spacing.md,
  },
  metricsTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  metricsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  metricItem: {
    alignItems: 'center',
  },
  metricValue: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  metricLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tabButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  tabText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  activeTabText: {
    color: Colors.primary,
    fontWeight: Typography.fontWeight.medium,
  },
  tabBadge: {
    backgroundColor: Colors.error,
    borderRadius: 10,
    paddingHorizontal: Spacing.xs,
    marginLeft: Spacing.xs,
    minWidth: 20,
    alignItems: 'center',
  },
  tabBadgeText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.white,
    fontWeight: Typography.fontWeight.bold,
  },
  content: {
    flex: 1,
    padding: Spacing.sm,
  },
  deliveryCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  deliveryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  deliveryInfo: {
    flex: 1,
  },
  trackingNumber: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  statusRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
  },
  statusText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
  },
  priorityBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
  },
  priorityText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
  },
  mapButton: {
    padding: Spacing.sm,
  },
  mapIcon: {
    fontSize: 20,
  },
  deliveryDetails: {
    marginBottom: Spacing.md,
  },
  customerName: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  deliveryAddress: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  deliveryMeta: {
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  metaText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  specialInstructions: {
    fontSize: Typography.fontSize.sm,
    color: Colors.info,
    fontStyle: 'italic',
    marginBottom: Spacing.sm,
  },
  failureInfo: {
    backgroundColor: Colors.error + '10',
    padding: Spacing.sm,
    borderRadius: 8,
    marginBottom: Spacing.sm,
  },
  failureReason: {
    fontSize: Typography.fontSize.sm,
    color: Colors.error,
    fontWeight: Typography.fontWeight.medium,
  },
  nextAttempt: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  deliveryActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionButton: {
    flex: 2,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: Colors.backgroundSecondary,
    padding: Spacing.sm,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  driverCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  driverHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  driverInfo: {
    flex: 1,
  },
  driverName: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  driverVehicle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  driverStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.xs,
  },
  statusLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  driverStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  statLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
});

export default DeliveryOperationsScreen;
