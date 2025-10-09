import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card } from '../../components';
import apiClient from '../../services/apiClient';
import websocketService from '../../services/websocketService';

const OrderTrackingScreen = ({ navigation, route }) => {
  const { orderId, orderType, orderData, trackingNumber } = route.params || {};
  const [currentStatus, setCurrentStatus] = useState('confirmed');
  const [trackingData, setTrackingData] = useState(null);
  const [trackingEvents, setTrackingEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTrackingData();
    setupRealTimeTracking();

    return () => {
      // Cleanup WebSocket subscriptions
      if (trackingNumber) {
        websocketService.unsubscribeFromPackage(trackingNumber);
      }
    };
  }, [trackingNumber]);

  const loadTrackingData = async () => {
    if (!trackingNumber) {
      setLoading(false);
      return;
    }

    try {
      const response = await apiClient.trackPackage(trackingNumber);
      setTrackingData(response.package);
      setTrackingEvents(response.events || []);
      setCurrentStatus(response.package?.status || 'confirmed');
    } catch (error) {
      console.error('Failed to load tracking data:', error);
      Alert.alert('Error', 'Failed to load tracking information');
    } finally {
      setLoading(false);
    }
  };

  const setupRealTimeTracking = () => {
    if (!trackingNumber) return;

    // Subscribe to package updates
    websocketService.subscribeToPackage(trackingNumber);

    // Listen for tracking updates
    websocketService.on('tracking_update', (data) => {
      if (data.tracking_number === trackingNumber) {
        setTrackingData(prev => ({ ...prev, ...data }));
        setCurrentStatus(data.status);
      }
    });

    // Listen for location updates
    websocketService.on('location_update', (data) => {
      if (data.tracking_number === trackingNumber) {
        setTrackingData(prev => ({
          ...prev,
          current_location: data.location,
          driver_location: data.driver_location
        }));
      }
    });

    // Listen for delivery updates
    websocketService.on('delivery_update', (data) => {
      if (data.tracking_number === trackingNumber) {
        setTrackingEvents(prev => [data, ...prev]);
        setCurrentStatus(data.status);
      }
    });
  };

  const getServiceIcon = () => {
    switch (orderType) {
      case 'rideshare': return '🚗';
      case 'food': return '🍕';
      case 'courier': return '📦';
      case 'pet': return '🐕';
      case 'business': return '🚚';
      default: return '📍';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.serviceIcon}>{getServiceIcon()}</Text>
          <Text style={styles.title}>Tracking Order</Text>
          <Text style={styles.orderId}>Order ID: {orderId}</Text>
        </View>

        <View style={styles.mapSection}>
          <Card style={styles.mapCard}>
            <View style={styles.mapPlaceholder}>
              <Text style={styles.mapIcon}>🗺️</Text>
              <Text style={styles.mapText}>Live Tracking Map</Text>
              <Text style={styles.mapSubtext}>
                Real-time location updates
              </Text>
            </View>
          </Card>
        </View>

        <View style={styles.statusSection}>
          <Text style={styles.sectionTitle}>Current Status</Text>
          <Card>
            <Text style={styles.statusText}>
              {currentStatus === 'confirmed' ? 'Order Confirmed' : 'In Progress'}
            </Text>
            <Text style={styles.statusTime}>
              Updated {currentStatus === 'confirmed' ? 'just now' : '2 minutes ago'}
            </Text>
          </Card>
        </View>

        <View style={styles.actionsSection}>
          <Button
            title="Contact Support"
            variant="outline"
            fullWidth
          />
          <Button
            title="Cancel Order"
            variant="outline"
            style={styles.cancelButton}
            fullWidth
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    padding: Spacing.xl,
    backgroundColor: Colors.primary,
  },
  serviceIcon: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
    marginBottom: Spacing.sm,
  },
  orderId: {
    fontSize: Typography.fontSize.base,
    color: Colors.white,
    opacity: 0.9,
  },
  mapSection: {
    padding: Spacing.xl,
  },
  mapCard: {
    backgroundColor: Colors.backgroundSecondary,
  },
  mapPlaceholder: {
    alignItems: 'center',
    padding: Spacing['4xl'],
  },
  mapIcon: {
    fontSize: 48,
    marginBottom: Spacing.lg,
  },
  mapText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  mapSubtext: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  statusSection: {
    padding: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  statusText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  statusTime: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  actionsSection: {
    padding: Spacing.xl,
  },
  cancelButton: {
    marginTop: Spacing.md,
    borderColor: Colors.error,
  },
});

export default OrderTrackingScreen;
