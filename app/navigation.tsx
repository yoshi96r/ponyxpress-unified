import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface RouteStep {
  id: string;
  address: string;
  customerName: string;
  packageId: string;
  estimatedTime: string;
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
  priority: 'low' | 'medium' | 'high';
  deliveryType: 'standard' | 'signature_required' | 'photo_required';
  notes?: string;
}

interface NavigationData {
  currentLocation: {
    latitude: number;
    longitude: number;
    address: string;
  };
  destination: {
    latitude: number;
    longitude: number;
    address: string;
  };
  route: {
    distance: string;
    duration: string;
    traffic: 'light' | 'moderate' | 'heavy';
  };
  nextSteps: RouteStep[];
}

export default function Navigation() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [navigationData, setNavigationData] = useState<NavigationData | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [selectedStep, setSelectedStep] = useState<RouteStep | null>(null);

  // Check permissions
  if (!permissionService.hasPermission('navigation')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="navigate" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Navigation Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>
            You need navigation permissions to access this feature.
          </Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  useEffect(() => {
    loadNavigationData();
  }, []);

  const loadNavigationData = () => {
    // Mock navigation data
    const mockData: NavigationData = {
      currentLocation: {
        latitude: 37.7749,
        longitude: -122.4194,
        address: 'Current Location - San Francisco, CA',
      },
      destination: {
        latitude: 37.7849,
        longitude: -122.4094,
        address: '123 Main St, San Francisco, CA 94102',
      },
      route: {
        distance: '2.3 miles',
        duration: '8 minutes',
        traffic: 'moderate',
      },
      nextSteps: [
        {
          id: '1',
          address: '123 Main St, San Francisco, CA 94102',
          customerName: 'John Smith',
          packageId: 'PKG-001',
          estimatedTime: '10:30 AM',
          status: 'in_progress',
          priority: 'high',
          deliveryType: 'signature_required',
          notes: 'Ring doorbell twice',
        },
        {
          id: '2',
          address: '456 Oak Ave, San Francisco, CA 94103',
          customerName: 'Sarah Johnson',
          packageId: 'PKG-002',
          estimatedTime: '11:00 AM',
          status: 'pending',
          priority: 'medium',
          deliveryType: 'photo_required',
        },
        {
          id: '3',
          address: '789 Pine Rd, San Francisco, CA 94104',
          customerName: 'Mike Wilson',
          packageId: 'PKG-003',
          estimatedTime: '11:30 AM',
          status: 'pending',
          priority: 'low',
          deliveryType: 'standard',
        },
      ],
    };

    setNavigationData(mockData);
  };

  const startNavigation = () => {
    setIsNavigating(true);
    Alert.alert(
      'Navigation Started',
      'GPS navigation has been activated. Follow the turn-by-turn directions.',
      [{ text: 'OK' }]
    );
  };

  const stopNavigation = () => {
    setIsNavigating(false);
    Alert.alert(
      'Navigation Stopped',
      'GPS navigation has been deactivated.',
      [{ text: 'OK' }]
    );
  };

  const skipStop = (stepId: string) => {
    Alert.alert(
      'Skip Stop',
      'Are you sure you want to skip this delivery stop?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Skip',
          style: 'destructive',
          onPress: () => {
            if (navigationData) {
              const updatedSteps = navigationData.nextSteps.map(step =>
                step.id === stepId ? { ...step, status: 'skipped' as const } : step
              );
              setNavigationData({
                ...navigationData,
                nextSteps: updatedSteps,
              });
            }
          },
        },
      ]
    );
  };

  const completeStop = (stepId: string) => {
    if (navigationData) {
      const updatedSteps = navigationData.nextSteps.map(step =>
        step.id === stepId ? { ...step, status: 'completed' as const } : step
      );
      setNavigationData({
        ...navigationData,
        nextSteps: updatedSteps,
      });
      Alert.alert('Stop Completed', 'Delivery stop marked as completed.');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return theme.colors.success;
      case 'in_progress': return theme.colors.primary[500];
      case 'pending': return theme.colors.warning;
      case 'skipped': return theme.colors.error;
      default: return theme.colors.text.secondary;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return theme.colors.error;
      case 'medium': return theme.colors.warning;
      case 'low': return theme.colors.success;
      default: return theme.colors.text.secondary;
    }
  };

  const getTrafficColor = (traffic: string) => {
    switch (traffic) {
      case 'light': return theme.colors.success;
      case 'moderate': return theme.colors.warning;
      case 'heavy': return theme.colors.error;
      default: return theme.colors.text.secondary;
    }
  };

  const renderRouteStep = (step: RouteStep) => (
    <View key={step.id} style={styles.stepCard}>
      <View style={styles.stepHeader}>
        <View style={styles.stepInfo}>
          <Text style={styles.stepAddress}>{step.address}</Text>
          <Text style={styles.stepCustomer}>{step.customerName}</Text>
          <Text style={styles.stepPackage}>Package: {step.packageId}</Text>
        </View>
        <View style={styles.stepBadges}>
          <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(step.priority) }]}>
            <Text style={styles.badgeText}>{step.priority.toUpperCase()}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(step.status) }]}>
            <Text style={styles.badgeText}>{step.status.replace('_', ' ').toUpperCase()}</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.stepDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="time" size={16} color={theme.colors.text.secondary} />
          <Text style={styles.detailText}>ETA: {step.estimatedTime}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="cube" size={16} color={theme.colors.text.secondary} />
          <Text style={styles.detailText}>Type: {step.deliveryType.replace('_', ' ')}</Text>
        </View>
        {step.notes && (
          <View style={styles.detailRow}>
            <Ionicons name="document-text" size={16} color={theme.colors.text.secondary} />
            <Text style={styles.detailText}>Notes: {step.notes}</Text>
          </View>
        )}
      </View>

      <View style={styles.stepActions}>
        {step.status === 'pending' && (
          <>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('/delivery-confirmation')}
            >
              <Ionicons name="checkmark" size={16} color={theme.colors.success} />
              <Text style={[styles.actionButtonText, { color: theme.colors.success }]}>
                Complete
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => skipStop(step.id)}
            >
              <Ionicons name="close" size={16} color={theme.colors.error} />
              <Text style={[styles.actionButtonText, { color: theme.colors.error }]}>
                Skip
              </Text>
            </TouchableOpacity>
          </>
        )}
        {step.status === 'in_progress' && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => completeStop(step.id)}
          >
            <Ionicons name="checkmark-circle" size={16} color={theme.colors.success} />
            <Text style={[styles.actionButtonText, { color: theme.colors.success }]}>
              Mark Complete
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="call" size={16} color={theme.colors.primary[500]} />
          <Text style={styles.actionButtonText}>Call</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (!navigationData) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <Ionicons name="navigate" size={64} color={theme.colors.primary[500]} />
          <Text style={styles.loadingText}>Loading navigation data...</Text>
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
        <Text style={styles.headerTitle}>Navigation</Text>
        <TouchableOpacity style={styles.mapButton}>
          <Ionicons name="map" size={24} color={theme.colors.primary[500]} />
        </TouchableOpacity>
      </View>

      {/* Route Summary */}
      <View style={styles.routeSummary}>
        <View style={styles.routeInfo}>
          <Text style={styles.routeDistance}>{navigationData.route.distance}</Text>
          <Text style={styles.routeDuration}>{navigationData.route.duration}</Text>
          <View style={styles.trafficInfo}>
            <Ionicons 
              name="car" 
              size={16} 
              color={getTrafficColor(navigationData.route.traffic)} 
            />
            <Text style={[styles.trafficText, { color: getTrafficColor(navigationData.route.traffic) }]}>
              {navigationData.route.traffic} traffic
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.navigationButton, isNavigating && styles.navigationButtonActive]}
          onPress={isNavigating ? stopNavigation : startNavigation}
        >
          <Ionicons 
            name={isNavigating ? "stop" : "navigate"} 
            size={20} 
            color="#fff" 
          />
          <Text style={styles.navigationButtonText}>
            {isNavigating ? 'Stop' : 'Start'} Navigation
          </Text>
        </TouchableOpacity>
      </View>

      {/* Current Destination */}
      <View style={styles.currentDestination}>
        <View style={styles.destinationHeader}>
          <Ionicons name="location" size={24} color={theme.colors.primary[500]} />
          <Text style={styles.destinationTitle}>Current Destination</Text>
        </View>
        <Text style={styles.destinationAddress}>{navigationData.destination.address}</Text>
      </View>

      {/* Route Steps */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Delivery Stops ({navigationData.nextSteps.length})
          </Text>
          {navigationData.nextSteps.map(renderRouteStep)}
        </View>
      </ScrollView>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.quickActionButton}>
          <Ionicons name="call" size={20} color={theme.colors.primary[500]} />
          <Text style={styles.quickActionText}>Call Dispatch</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickActionButton}>
          <Ionicons name="alert-circle" size={20} color={theme.colors.error} />
          <Text style={styles.quickActionText}>Report Issue</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickActionButton}>
          <Ionicons name="refresh" size={20} color={theme.colors.success} />
          <Text style={styles.quickActionText}>Refresh Route</Text>
        </TouchableOpacity>
      </View>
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
    backgroundColor: theme.colors.background.secondary,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  mapButton: {
    padding: 8,
  },
  routeSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  routeInfo: {
    flex: 1,
  },
  routeDistance: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  routeDuration: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  trafficInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trafficText: {
    fontSize: 14,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  navigationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  navigationButtonActive: {
    backgroundColor: theme.colors.error,
  },
  navigationButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  currentDestination: {
    padding: 20,
    backgroundColor: theme.colors.primary[100],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  destinationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  destinationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.primary[500],
  },
  destinationAddress: {
    fontSize: 14,
    color: theme.colors.text.primary,
    lineHeight: 20,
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
  stepCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  stepHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  stepInfo: {
    flex: 1,
  },
  stepAddress: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  stepCustomer: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary[500],
    marginBottom: 2,
  },
  stepPackage: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  stepBadges: {
    gap: 4,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-end',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
  stepDetails: {
    gap: 8,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  stepActions: {
    flexDirection: 'row',
    gap: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary[500],
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: theme.colors.background.secondary,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  quickActionButton: {
    alignItems: 'center',
    gap: 4,
  },
  quickActionText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  accessDeniedText: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: 16,
    textAlign: 'center',
  },
  accessDeniedSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
  backButtonText: {
    color: theme.colors.primary[500],
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: 16,
  },
});
