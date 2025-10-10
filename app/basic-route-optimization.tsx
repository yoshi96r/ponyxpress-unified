import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Modal, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface RouteStop {
  id: string;
  address: string;
  customerName: string;
  packageCount: number;
  estimatedTime: number;
  priority: 'low' | 'medium' | 'high';
  timeWindow?: {
    start: string;
    end: string;
  };
  coordinates: {
    latitude: number;
    longitude: number;
  };
}

interface OptimizedRoute {
  id: string;
  name: string;
  driverId: string;
  driverName: string;
  vehicleId: string;
  stops: RouteStop[];
  totalDistance: number;
  estimatedDuration: number;
  fuelCost: number;
  efficiency: number;
  status: 'draft' | 'optimized' | 'assigned' | 'in_progress' | 'completed';
}

interface OptimizationSettings {
  prioritizeTimeWindows: boolean;
  minimizeDistance: boolean;
  minimizeFuelCost: boolean;
  balanceWorkload: boolean;
  avoidTraffic: boolean;
  considerVehicleCapacity: boolean;
}

export default function BasicRouteOptimization() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [routes, setRoutes] = useState<OptimizedRoute[]>([]);
  const [settings, setSettings] = useState<OptimizationSettings>({
    prioritizeTimeWindows: true,
    minimizeDistance: true,
    minimizeFuelCost: true,
    balanceWorkload: false,
    avoidTraffic: true,
    considerVehicleCapacity: true
  });
  const [selectedRoute, setSelectedRoute] = useState<OptimizedRoute | null>(null);
  const [showRouteModal, setShowRouteModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);

  useEffect(() => {
    loadUserData();
    loadRoutes();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadRoutes = async () => {
    // Mock route data
    const mockRoutes: OptimizedRoute[] = [
      {
        id: 'ROUTE-001',
        name: 'Downtown Delivery Route',
        driverId: 'DRV-001',
        driverName: 'John Smith',
        vehicleId: 'VAN-101',
        totalDistance: 45.2,
        estimatedDuration: 480,
        fuelCost: 28.50,
        efficiency: 92,
        status: 'optimized',
        stops: [
          {
            id: 'STOP-001',
            address: '123 Main St, Downtown',
            customerName: 'ABC Corp',
            packageCount: 3,
            estimatedTime: 15,
            priority: 'high',
            timeWindow: { start: '09:00', end: '11:00' },
            coordinates: { latitude: 40.7589, longitude: -73.9851 }
          },
          {
            id: 'STOP-002',
            address: '456 Oak Ave, Downtown',
            customerName: 'XYZ Inc',
            packageCount: 2,
            estimatedTime: 10,
            priority: 'medium',
            timeWindow: { start: '10:00', end: '14:00' },
            coordinates: { latitude: 40.7505, longitude: -73.9934 }
          },
          {
            id: 'STOP-003',
            address: '789 Pine St, Downtown',
            customerName: 'DEF Ltd',
            packageCount: 1,
            estimatedTime: 8,
            priority: 'low',
            coordinates: { latitude: 40.7614, longitude: -73.9776 }
          }
        ]
      },
      {
        id: 'ROUTE-002',
        name: 'Suburban Express Route',
        driverId: 'DRV-002',
        driverName: 'Sarah Wilson',
        vehicleId: 'TRUCK-205',
        totalDistance: 67.8,
        estimatedDuration: 540,
        fuelCost: 42.30,
        efficiency: 88,
        status: 'assigned',
        stops: [
          {
            id: 'STOP-004',
            address: '321 Elm St, Suburbs',
            customerName: 'GHI Corp',
            packageCount: 5,
            estimatedTime: 20,
            priority: 'high',
            timeWindow: { start: '08:00', end: '12:00' },
            coordinates: { latitude: 40.7282, longitude: -74.0776 }
          },
          {
            id: 'STOP-005',
            address: '654 Maple Ave, Suburbs',
            customerName: 'JKL Inc',
            packageCount: 3,
            estimatedTime: 12,
            priority: 'medium',
            coordinates: { latitude: 40.7350, longitude: -74.0600 }
          }
        ]
      },
      {
        id: 'ROUTE-003',
        name: 'Industrial Zone Route',
        driverId: 'DRV-003',
        driverName: 'Mike Rodriguez',
        vehicleId: 'VAN-102',
        totalDistance: 38.5,
        estimatedDuration: 420,
        fuelCost: 24.75,
        efficiency: 95,
        status: 'in_progress',
        stops: [
          {
            id: 'STOP-006',
            address: '987 Industrial Blvd',
            customerName: 'MNO Manufacturing',
            packageCount: 8,
            estimatedTime: 25,
            priority: 'high',
            timeWindow: { start: '07:00', end: '16:00' },
            coordinates: { latitude: 40.7400, longitude: -74.0500 }
          }
        ]
      }
    ];

    setRoutes(mockRoutes);
  };

  if (!permissionService.hasPermission('basic_route_optimization')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="map" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Route Optimization Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires route optimization permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return '#8E8E93';
      case 'optimized': return '#007AFF';
      case 'assigned': return '#FF9500';
      case 'in_progress': return '#34C759';
      case 'completed': return '#5856D6';
      default: return theme.colors.text.secondary;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return '#34C759';
      case 'medium': return '#FF9500';
      case 'high': return '#FF3B30';
      default: return theme.colors.text.secondary;
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const optimizeRoutes = async () => {
    setIsOptimizing(true);
    
    // Simulate optimization process
    setTimeout(() => {
      const optimizedRoutes = routes.map(route => ({
        ...route,
        status: 'optimized' as const,
        efficiency: Math.min(route.efficiency + Math.random() * 5, 100),
        totalDistance: route.totalDistance * (0.9 + Math.random() * 0.1),
        estimatedDuration: Math.floor(route.estimatedDuration * (0.85 + Math.random() * 0.15)),
        fuelCost: route.fuelCost * (0.85 + Math.random() * 0.15)
      }));
      
      setRoutes(optimizedRoutes);
      setIsOptimizing(false);
    }, 3000);
  };

  const renderRouteModal = () => (
    <Modal
      visible={showRouteModal}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowRouteModal(false)}
    >
      {selectedRoute && (
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{selectedRoute.name}</Text>
            <TouchableOpacity onPress={() => setShowRouteModal(false)}>
              <Ionicons name="close" size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.routeInfoSection}>
              <Text style={styles.sectionTitle}>Route Information</Text>
              <View style={styles.routeInfoGrid}>
                <View style={styles.routeInfoItem}>
                  <Text style={styles.routeInfoLabel}>Driver:</Text>
                  <Text style={styles.routeInfoValue}>{selectedRoute.driverName}</Text>
                </View>
                <View style={styles.routeInfoItem}>
                  <Text style={styles.routeInfoLabel}>Vehicle:</Text>
                  <Text style={styles.routeInfoValue}>{selectedRoute.vehicleId}</Text>
                </View>
                <View style={styles.routeInfoItem}>
                  <Text style={styles.routeInfoLabel}>Distance:</Text>
                  <Text style={styles.routeInfoValue}>{selectedRoute.totalDistance.toFixed(1)} km</Text>
                </View>
                <View style={styles.routeInfoItem}>
                  <Text style={styles.routeInfoLabel}>Duration:</Text>
                  <Text style={styles.routeInfoValue}>{formatDuration(selectedRoute.estimatedDuration)}</Text>
                </View>
                <View style={styles.routeInfoItem}>
                  <Text style={styles.routeInfoLabel}>Fuel Cost:</Text>
                  <Text style={styles.routeInfoValue}>${selectedRoute.fuelCost.toFixed(2)}</Text>
                </View>
                <View style={styles.routeInfoItem}>
                  <Text style={styles.routeInfoLabel}>Efficiency:</Text>
                  <Text style={styles.routeInfoValue}>{selectedRoute.efficiency.toFixed(1)}%</Text>
                </View>
              </View>
            </View>

            <View style={styles.stopsSection}>
              <Text style={styles.sectionTitle}>Stops ({selectedRoute.stops.length})</Text>
              {selectedRoute.stops.map((stop, index) => (
                <View key={stop.id} style={styles.stopCard}>
                  <View style={styles.stopHeader}>
                    <View style={styles.stopNumber}>
                      <Text style={styles.stopNumberText}>{index + 1}</Text>
                    </View>
                    <View style={styles.stopInfo}>
                      <Text style={styles.stopCustomer}>{stop.customerName}</Text>
                      <Text style={styles.stopAddress}>{stop.address}</Text>
                    </View>
                    <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(stop.priority) }]}>
                      <Text style={styles.priorityText}>{stop.priority.toUpperCase()}</Text>
                    </View>
                  </View>
                  
                  <View style={styles.stopDetails}>
                    <View style={styles.stopDetail}>
                      <Ionicons name="cube" size={16} color={theme.colors.text.secondary} />
                      <Text style={styles.stopDetailText}>{stop.packageCount} packages</Text>
                    </View>
                    <View style={styles.stopDetail}>
                      <Ionicons name="time" size={16} color={theme.colors.text.secondary} />
                      <Text style={styles.stopDetailText}>{stop.estimatedTime} min</Text>
                    </View>
                    {stop.timeWindow && (
                      <View style={styles.stopDetail}>
                        <Ionicons name="calendar" size={16} color={theme.colors.text.secondary} />
                        <Text style={styles.stopDetailText}>
                          {stop.timeWindow.start} - {stop.timeWindow.end}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.modalActionButton}>
              <Ionicons name="map" size={20} color="#FFFFFF" />
              <Text style={styles.modalActionText}>View on Map</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalActionButton}>
              <Ionicons name="create" size={20} color="#FFFFFF" />
              <Text style={styles.modalActionText}>Edit Route</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </Modal>
  );

  const renderSettingsModal = () => (
    <Modal
      visible={showSettingsModal}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowSettingsModal(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Optimization Settings</Text>
          <TouchableOpacity onPress={() => setShowSettingsModal(false)}>
            <Ionicons name="close" size={24} color={theme.colors.text.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <View style={styles.settingsSection}>
            <Text style={styles.sectionTitle}>Optimization Priorities</Text>
            {Object.entries(settings).map(([key, value]) => (
              <View key={key} style={styles.settingItem}>
                <Text style={styles.settingLabel}>
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                </Text>
                <TouchableOpacity
                  style={[styles.settingToggle, value && styles.settingToggleActive]}
                  onPress={() => setSettings(prev => ({ ...prev, [key]: !value }))}
                >
                  <View style={[styles.settingToggleThumb, value && styles.settingToggleThumbActive]} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </ScrollView>

        <View style={styles.modalActions}>
          <TouchableOpacity 
            style={styles.modalActionButton}
            onPress={() => setShowSettingsModal(false)}
          >
            <Ionicons name="checkmark" size={20} color="#FFFFFF" />
            <Text style={styles.modalActionText}>Save Settings</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Route Optimization</Text>
        <Text style={styles.headerSubtitle}>Optimize delivery routes for efficiency</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{routes.length}</Text>
            <Text style={styles.statLabel}>Total Routes</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {routes.reduce((sum, route) => sum + route.totalDistance, 0).toFixed(1)}
            </Text>
            <Text style={styles.statLabel}>Total Distance (km)</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              ${routes.reduce((sum, route) => sum + route.fuelCost, 0).toFixed(2)}
            </Text>
            <Text style={styles.statLabel}>Total Fuel Cost</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {(routes.reduce((sum, route) => sum + route.efficiency, 0) / routes.length).toFixed(1)}%
            </Text>
            <Text style={styles.statLabel}>Avg Efficiency</Text>
          </View>
        </View>
      </View>

      <View style={styles.actionsContainer}>
        <TouchableOpacity 
          style={[styles.optimizeButton, isOptimizing && styles.optimizeButtonDisabled]}
          onPress={optimizeRoutes}
          disabled={isOptimizing}
        >
          <Ionicons name={isOptimizing ? "sync" : "flash"} size={20} color="#FFFFFF" />
          <Text style={styles.optimizeButtonText}>
            {isOptimizing ? 'Optimizing...' : 'Optimize All Routes'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.settingsButton}
          onPress={() => setShowSettingsModal(true)}
        >
          <Ionicons name="settings" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {routes.map((route) => (
          <TouchableOpacity
            key={route.id}
            style={styles.routeCard}
            onPress={() => {
              setSelectedRoute(route);
              setShowRouteModal(true);
            }}
          >
            <View style={styles.routeHeader}>
              <View style={styles.routeInfo}>
                <Text style={styles.routeName}>{route.name}</Text>
                <Text style={styles.routeDriver}>Driver: {route.driverName}</Text>
                <Text style={styles.routeVehicle}>Vehicle: {route.vehicleId}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(route.status) }]}>
                <Text style={styles.statusText}>{route.status.replace('_', ' ').toUpperCase()}</Text>
              </View>
            </View>

            <View style={styles.routeMetrics}>
              <View style={styles.routeMetric}>
                <Ionicons name="location" size={16} color={theme.colors.text.secondary} />
                <Text style={styles.routeMetricText}>{route.stops.length} stops</Text>
              </View>
              <View style={styles.routeMetric}>
                <Ionicons name="map" size={16} color={theme.colors.text.secondary} />
                <Text style={styles.routeMetricText}>{route.totalDistance.toFixed(1)} km</Text>
              </View>
              <View style={styles.routeMetric}>
                <Ionicons name="time" size={16} color={theme.colors.text.secondary} />
                <Text style={styles.routeMetricText}>{formatDuration(route.estimatedDuration)}</Text>
              </View>
              <View style={styles.routeMetric}>
                <Ionicons name="cash" size={16} color={theme.colors.text.secondary} />
                <Text style={styles.routeMetricText}>${route.fuelCost.toFixed(2)}</Text>
              </View>
            </View>

            <View style={styles.efficiencyContainer}>
              <Text style={styles.efficiencyLabel}>Efficiency: {route.efficiency.toFixed(1)}%</Text>
              <View style={styles.efficiencyBar}>
                <View 
                  style={[
                    styles.efficiencyFill,
                    { 
                      width: `${route.efficiency}%`,
                      backgroundColor: route.efficiency >= 90 ? '#34C759' : route.efficiency >= 75 ? '#FF9500' : '#FF3B30'
                    }
                  ]}
                />
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {routes.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="map-outline" size={64} color={theme.colors.text.secondary} />
            <Text style={styles.emptyStateText}>No Routes Available</Text>
            <Text style={styles.emptyStateSubtext}>Create routes to start optimizing delivery paths</Text>
          </View>
        )}
      </ScrollView>

      {renderRouteModal()}
      {renderSettingsModal()}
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
  header: {
    padding: 20,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  headerSubtitle: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  statsContainer: {
    padding: 16,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  statLabel: {
    fontSize: 10,
    color: theme.colors.text.secondary,
    marginTop: 4,
    textAlign: 'center',
  },
  actionsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  optimizeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    gap: 8,
  },
  optimizeButtonDisabled: {
    opacity: 0.6,
  },
  optimizeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  settingsButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#34C759',
    borderRadius: 8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  routeCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  routeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  routeInfo: {
    flex: 1,
  },
  routeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  routeDriver: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  routeVehicle: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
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
  routeMetrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 12,
  },
  routeMetric: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  routeMetricText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  efficiencyContainer: {
    marginTop: 8,
  },
  efficiencyLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  efficiencyBar: {
    height: 6,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 3,
    overflow: 'hidden',
  },
  efficiencyFill: {
    height: '100%',
    borderRadius: 3,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 16,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  routeInfoSection: {
    marginBottom: 24,
  },
  routeInfoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  routeInfoItem: {
    width: '48%',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  routeInfoLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  routeInfoValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 4,
  },
  stopsSection: {
    marginBottom: 24,
  },
  stopCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  stopHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  stopNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stopNumberText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  stopInfo: {
    flex: 1,
  },
  stopCustomer: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  stopAddress: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  priorityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  priorityText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  stopDetails: {
    flexDirection: 'row',
    gap: 16,
  },
  stopDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stopDetailText: {
    fontSize: 10,
    color: theme.colors.text.secondary,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  modalActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    gap: 8,
  },
  modalActionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  settingsSection: {
    marginBottom: 24,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  settingLabel: {
    fontSize: 14,
    color: theme.colors.text.primary,
    flex: 1,
  },
  settingToggle: {
    width: 44,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E5E5EA',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  settingToggleActive: {
    backgroundColor: theme.colors.accent,
  },
  settingToggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 2,
  },
  settingToggleThumbActive: {
    transform: [{ translateX: 20 }],
  },
});
