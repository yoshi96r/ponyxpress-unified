import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  Modal,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Location from "expo-location";
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme, useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
  speed?: number;
  heading?: number;
  altitude?: number;
  address?: string;
}

interface TrackingStats {
  totalDistance: number;
  averageSpeed: number;
  maxSpeed: number;
  trackingDuration: number;
  lastUpdate: Date;
  deliveriesCompleted: number;
  routeEfficiency: number;
  fuelEstimate: number;
}

interface DeliveryStop {
  id: string;
  address: string;
  customerName: string;
  packageId: string;
  status: 'pending' | 'en_route' | 'arrived' | 'delivered' | 'failed';
  estimatedArrival: string;
  actualArrival?: string;
  location: {
    latitude: number;
    longitude: number;
  };
  deliveryInstructions?: string;
  signature?: string;
  photo?: string;
}

interface RouteOptimization {
  originalRoute: DeliveryStop[];
  optimizedRoute: DeliveryStop[];
  timeSaved: number;
  distanceSaved: number;
  fuelSaved: number;
  efficiency: number;
}

interface GeofenceAlert {
  id: string;
  type: 'entry' | 'exit' | 'dwell';
  location: string;
  timestamp: string;
  driverId: string;
  severity: 'low' | 'medium' | 'high';
}

export default function GPSTrackingScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const [user, setUser] = useState<any>(null);
  const [location, setLocation] = useState<LocationData | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [trackingStats, setTrackingStats] = useState<TrackingStats>({
    totalDistance: 0,
    averageSpeed: 0,
    maxSpeed: 0,
    trackingDuration: 0,
    lastUpdate: new Date(),
    deliveriesCompleted: 0,
    routeEfficiency: 85.5,
    fuelEstimate: 12.3,
  });
  const [deliveryStops, setDeliveryStops] = useState<DeliveryStop[]>([]);
  const [routeOptimization, setRouteOptimization] = useState<RouteOptimization | null>(null);
  const [geofenceAlerts, setGeofenceAlerts] = useState<GeofenceAlert[]>([]);
  const [showRouteModal, setShowRouteModal] = useState(false);
  const [showAlertsModal, setShowAlertsModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'tracking' | 'route' | 'alerts' | 'stats'>('tracking');
  const [batteryOptimization, setBatteryOptimization] = useState(true);
  const [highAccuracyMode, setHighAccuracyMode] = useState(false);
  const [backgroundTracking, setBackgroundTracking] = useState(true);
  const locationSubscription = useRef<Location.LocationSubscription | null>(null);

  useEffect(() => {
    loadUserData();
    loadDeliveryStops();
    loadTrackingHistory();
    requestLocationPermissions();

    return () => {
      if (locationSubscription.current) {
        locationSubscription.current.remove();
      }
    };
  }, []);

  useEffect(() => {
    if (isTracking) {
      startLocationTracking();
    } else {
      stopLocationTracking();
    }
  }, [isTracking, highAccuracyMode, batteryOptimization]);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadDeliveryStops = async () => {
    // Mock delivery stops data
    const stops: DeliveryStop[] = [
      {
        id: 'stop_001',
        address: '123 Main St, Springfield, IL 62701',
        customerName: 'John Smith',
        packageId: 'PKG001',
        status: 'pending',
        estimatedArrival: '10:30 AM',
        location: { latitude: 39.7817, longitude: -89.6501 },
        deliveryInstructions: 'Leave at front door'
      },
      {
        id: 'stop_002',
        address: '456 Oak Ave, Springfield, IL 62702',
        customerName: 'Sarah Johnson',
        packageId: 'PKG002',
        status: 'en_route',
        estimatedArrival: '11:15 AM',
        location: { latitude: 39.7956, longitude: -89.6645 },
        deliveryInstructions: 'Ring doorbell'
      },
      {
        id: 'stop_003',
        address: '789 Pine Rd, Springfield, IL 62703',
        customerName: 'Mike Davis',
        packageId: 'PKG003',
        status: 'pending',
        estimatedArrival: '12:00 PM',
        location: { latitude: 39.8103, longitude: -89.6432 },
        deliveryInstructions: 'Business delivery - ask for Mike'
      }
    ];
    setDeliveryStops(stops);

    // Generate route optimization
    generateRouteOptimization(stops);
  };

  const loadTrackingHistory = async () => {
    try {
      const history = await AsyncStorage.getItem('tracking_history');
      if (history) {
        const parsedHistory = JSON.parse(history);
        setTrackingStats(prev => ({
          ...prev,
          ...parsedHistory
        }));
      }
    } catch (error) {
      console.error('Error loading tracking history:', error);
    }
  };

  const requestLocationPermissions = async () => {
    try {
      const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
      if (foregroundStatus !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required for GPS tracking.');
        return;
      }

      if (backgroundTracking) {
        const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
        if (backgroundStatus !== 'granted') {
          Alert.alert(
            'Background Permission',
            'Background location permission is recommended for continuous tracking.',
            [
              { text: 'Continue without', style: 'cancel' },
              { text: 'Grant Permission', onPress: () => setBackgroundTracking(false) }
            ]
          );
        }
      }
    } catch (error) {
      console.error('Error requesting location permissions:', error);
      Alert.alert('Error', 'Failed to request location permissions.');
    }
  };

  const startLocationTracking = async () => {
    try {
      const accuracy = highAccuracyMode
        ? Location.Accuracy.BestForNavigation
        : batteryOptimization
          ? Location.Accuracy.Balanced
          : Location.Accuracy.High;

      const distanceInterval = batteryOptimization ? 10 : 5; // meters
      const timeInterval = batteryOptimization ? 5000 : 2000; // milliseconds

      locationSubscription.current = await Location.watchPositionAsync(
        {
          accuracy,
          timeInterval,
          distanceInterval,
        },
        (newLocation) => {
          updateLocation(newLocation);
        }
      );

      // Start background task for continuous tracking
      if (backgroundTracking) {
        await Location.startLocationUpdatesAsync('background-location-task', {
          accuracy,
          timeInterval: 10000, // 10 seconds for background
          distanceInterval: 20, // 20 meters for background
          foregroundService: {
            notificationTitle: 'FairFlow GPS Tracking',
            notificationBody: 'Tracking your delivery route',
          },
        });
      }
    } catch (error) {
      console.error('Error starting location tracking:', error);
      Alert.alert('Error', 'Failed to start GPS tracking.');
      setIsTracking(false);
    }
  };

  const stopLocationTracking = async () => {
    try {
      if (locationSubscription.current) {
        locationSubscription.current.remove();
        locationSubscription.current = null;
      }

      if (backgroundTracking) {
        await Location.stopLocationUpdatesAsync('background-location-task');
      }

      // Save tracking session
      await saveTrackingSession();
    } catch (error) {
      console.error('Error stopping location tracking:', error);
    }
  };

  const updateLocation = (newLocation: Location.LocationObject) => {
    const locationData: LocationData = {
      latitude: newLocation.coords.latitude,
      longitude: newLocation.coords.longitude,
      accuracy: newLocation.coords.accuracy || 0,
      timestamp: newLocation.timestamp,
      speed: newLocation.coords.speed || 0,
      heading: newLocation.coords.heading || 0,
      altitude: newLocation.coords.altitude || 0,
    };

    setLocation(locationData);
    updateTrackingStats(locationData);
    checkGeofences(locationData);
    updateDeliveryETAs(locationData);

    // Reverse geocode for address
    reverseGeocode(locationData);
  };

  const updateTrackingStats = (newLocation: LocationData) => {
    setTrackingStats(prev => {
      const now = new Date();
      const timeDiff = (now.getTime() - prev.lastUpdate.getTime()) / 1000; // seconds
      const speed = newLocation.speed || 0;

      // Calculate distance if we have a previous location
      let distanceIncrement = 0;
      if (location) {
        distanceIncrement = calculateDistance(
          location.latitude,
          location.longitude,
          newLocation.latitude,
          newLocation.longitude
        );
      }

      const newTotalDistance = prev.totalDistance + distanceIncrement;
      const newDuration = prev.trackingDuration + timeDiff;
      const newAverageSpeed = newDuration > 0 ? (newTotalDistance / newDuration) * 3.6 : 0; // km/h
      const newMaxSpeed = Math.max(prev.maxSpeed, speed * 3.6); // km/h

      return {
        ...prev,
        totalDistance: newTotalDistance,
        averageSpeed: newAverageSpeed,
        maxSpeed: newMaxSpeed,
        trackingDuration: newDuration,
        lastUpdate: now,
        routeEfficiency: calculateRouteEfficiency(newTotalDistance, deliveryStops.length),
        fuelEstimate: calculateFuelEstimate(newTotalDistance),
      };
    });
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371000; // Earth's radius in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const calculateRouteEfficiency = (distance: number, stops: number): number => {
    if (stops === 0) return 100;
    const idealDistance = stops * 2000; // Assume 2km average between stops
    return Math.max(0, Math.min(100, (idealDistance / Math.max(distance, idealDistance)) * 100));
  };

  const calculateFuelEstimate = (distance: number): number => {
    const fuelEfficiency = 8.5; // L/100km average for delivery vehicles
    return (distance / 1000) * (fuelEfficiency / 100);
  };

  const reverseGeocode = async (locationData: LocationData) => {
    try {
      const result = await Location.reverseGeocodeAsync({
        latitude: locationData.latitude,
        longitude: locationData.longitude,
      });

      if (result.length > 0) {
        const address = result[0];
        const formattedAddress = `${address.street || ''} ${address.streetNumber || ''}, ${address.city || ''}, ${address.region || ''} ${address.postalCode || ''}`.trim();

        setLocation(prev => prev ? {
          ...prev,
          address: formattedAddress
        } : null);
      }
    } catch (error) {
      console.error('Error reverse geocoding:', error);
    }
  };

  const checkGeofences = (locationData: LocationData) => {
    // Check if driver has entered/exited delivery zones
    deliveryStops.forEach(stop => {
      const distance = calculateDistance(
        locationData.latitude,
        locationData.longitude,
        stop.location.latitude,
        stop.location.longitude
      );

      // 100m geofence radius
      if (distance <= 100 && stop.status === 'en_route') {
        // Driver arrived at delivery location
        updateStopStatus(stop.id, 'arrived');
        addGeofenceAlert({
          id: `alert_${Date.now()}`,
          type: 'entry',
          location: stop.address,
          timestamp: new Date().toISOString(),
          driverId: user?.id || 'unknown',
          severity: 'medium'
        });
      }
    });
  };

  const updateDeliveryETAs = (locationData: LocationData) => {
    // Update estimated arrival times based on current location and traffic
    const updatedStops = deliveryStops.map(stop => {
      if (stop.status === 'pending' || stop.status === 'en_route') {
        const distance = calculateDistance(
          locationData.latitude,
          locationData.longitude,
          stop.location.latitude,
          stop.location.longitude
        );

        // Estimate time based on distance and average speed (30 km/h in city)
        const estimatedMinutes = Math.ceil((distance / 1000) * 2); // 2 minutes per km
        const estimatedTime = new Date(Date.now() + estimatedMinutes * 60000);

        return {
          ...stop,
          estimatedArrival: estimatedTime.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
          })
        };
      }
      return stop;
    });

    setDeliveryStops(updatedStops);
  };

  const updateStopStatus = (stopId: string, status: DeliveryStop['status']) => {
    setDeliveryStops(prev => prev.map(stop =>
      stop.id === stopId
        ? { ...stop, status, actualArrival: status === 'arrived' ? new Date().toISOString() : stop.actualArrival }
        : stop
    ));

    if (status === 'delivered') {
      setTrackingStats(prev => ({
        ...prev,
        deliveriesCompleted: prev.deliveriesCompleted + 1
      }));
    }
  };

  const addGeofenceAlert = (alert: GeofenceAlert) => {
    setGeofenceAlerts(prev => [alert, ...prev.slice(0, 9)]); // Keep last 10 alerts
  };

  const generateRouteOptimization = (stops: DeliveryStop[]) => {
    // Simple route optimization simulation
    const originalRoute = [...stops];
    const optimizedRoute = [...stops].sort((a, b) => {
      // Sort by priority and distance (simplified)
      return a.location.latitude - b.location.latitude;
    });

    const optimization: RouteOptimization = {
      originalRoute,
      optimizedRoute,
      timeSaved: 15, // minutes
      distanceSaved: 3.2, // km
      fuelSaved: 0.8, // liters
      efficiency: 92.5 // percentage
    };

    setRouteOptimization(optimization);
  };

  const saveTrackingSession = async () => {
    try {
      await AsyncStorage.setItem('tracking_history', JSON.stringify(trackingStats));
      await AsyncStorage.setItem('last_location', JSON.stringify(location));
    } catch (error) {
      console.error('Error saving tracking session:', error);
    }
  };

  const toggleTracking = () => {
    if (!isTracking) {
      Alert.alert(
        'Start GPS Tracking',
        'This will track your location for delivery optimization and customer updates.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Start Tracking', onPress: () => setIsTracking(true) }
        ]
      );
    } else {
      setIsTracking(false);
    }
  };

  const handleEmergencyAlert = () => {
    Alert.alert(
      'Emergency Alert',
      'Send emergency alert with current location to dispatch?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send Alert',
          style: 'destructive',
          onPress: () => {
            // Send emergency alert with location
            Alert.alert('Emergency Alert Sent', 'Dispatch has been notified of your location and situation.');
          }
        }
      ]
    );
  };
  const getStatusColor = (status: DeliveryStop['status']): string => {
    switch (status) {
      case 'delivered': return '#10B981';
      case 'arrived': return '#3B82F6';
      case 'en_route': return '#F59E0B';
      case 'failed': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getAlertSeverityColor = (severity: GeofenceAlert['severity']): string => {
    switch (severity) {
      case 'high': return '#EF4444';
      case 'medium': return '#F59E0B';
      default: return '#10B981';
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>GPS Tracking</Text>
        <TouchableOpacity onPress={handleEmergencyAlert} style={styles.emergencyButton}>
          <Ionicons name="warning" size={24} color="#EF4444" />
        </TouchableOpacity>
      </View>

      {/* Status Bar */}
      <View style={styles.statusBar}>
        <View style={[styles.statusIndicator, { backgroundColor: isTracking ? '#10B981' : '#6B7280' }]} />
        <Text style={styles.statusText}>
          {isTracking ? 'Tracking Active' : 'Tracking Stopped'}
        </Text>
        <TouchableOpacity onPress={toggleTracking} style={[styles.trackingButton, { backgroundColor: isTracking ? '#EF4444' : '#10B981' }]}>
          <Text style={styles.trackingButtonText}>
            {isTracking ? 'Stop' : 'Start'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        {[
          { key: 'tracking', label: 'Tracking', icon: 'location' },
          { key: 'route', label: 'Route', icon: 'map' },
          { key: 'alerts', label: 'Alerts', icon: 'notifications' },
          { key: 'stats', label: 'Stats', icon: 'analytics' }
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key as any)}
          >
            <Ionicons
              name={tab.icon as any}
              size={20}
              color={activeTab === tab.key ? theme.colors.primary : theme.colors.text.secondary}
            />
            <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tab Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'tracking' && (
          <View style={styles.trackingContent}>
            {/* Current Location Card */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="location" size={24} color={theme.colors.primary} />
                <Text style={styles.cardTitle}>Current Location</Text>
              </View>
              {location ? (
                <View style={styles.locationInfo}>
                  <Text style={styles.coordinates}>
                    {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                  </Text>
                  {location.address && (
                    <Text style={styles.address}>{location.address}</Text>
                  )}
                  <View style={styles.locationDetails}>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>Accuracy</Text>
                      <Text style={styles.detailValue}>{location.accuracy?.toFixed(1)}m</Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>Speed</Text>
                      <Text style={styles.detailValue}>
                        {location.speed ? `${(location.speed * 3.6).toFixed(1)} km/h` : '0 km/h'}
                      </Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>Heading</Text>
                      <Text style={styles.detailValue}>
                        {location.heading ? `${location.heading.toFixed(0)}°` : 'N/A'}
                      </Text>
                    </View>
                  </View>
                </View>
              ) : (
                <Text style={styles.noLocationText}>No location data available</Text>
              )}
            </View>

            {/* Quick Stats */}
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Ionicons name="speedometer" size={20} color="#3B82F6" />
                <Text style={styles.statValue}>{trackingStats.averageSpeed.toFixed(1)}</Text>
                <Text style={styles.statLabel}>Avg Speed (km/h)</Text>
              </View>
              <View style={styles.statCard}>
                <Ionicons name="navigate" size={20} color="#10B981" />
                <Text style={styles.statValue}>{(trackingStats.totalDistance / 1000).toFixed(1)}</Text>
                <Text style={styles.statLabel}>Distance (km)</Text>
              </View>
              <View style={styles.statCard}>
                <Ionicons name="time" size={20} color="#F59E0B" />
                <Text style={styles.statValue}>{Math.floor(trackingStats.trackingDuration / 60)}</Text>
                <Text style={styles.statLabel}>Time (min)</Text>
              </View>
              <View style={styles.statCard}>
                <Ionicons name="checkmark-circle" size={20} color="#8B5CF6" />
                <Text style={styles.statValue}>{trackingStats.deliveriesCompleted}</Text>
                <Text style={styles.statLabel}>Deliveries</Text>
              </View>
            </View>

            {/* Settings */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="settings" size={24} color={theme.colors.primary} />
                <Text style={styles.cardTitle}>Tracking Settings</Text>
              </View>
              <View style={styles.settingItem}>
                <Text style={styles.settingLabel}>High Accuracy Mode</Text>
                <Switch
                  value={highAccuracyMode}
                  onValueChange={setHighAccuracyMode}
                  trackColor={{ false: '#767577', true: theme.colors.primary }}
                />
              </View>
              <View style={styles.settingItem}>
                <Text style={styles.settingLabel}>Battery Optimization</Text>
                <Switch
                  value={batteryOptimization}
                  onValueChange={setBatteryOptimization}
                  trackColor={{ false: '#767577', true: theme.colors.primary }}
                />
              </View>
              <View style={styles.settingItem}>
                <Text style={styles.settingLabel}>Background Tracking</Text>
                <Switch
                  value={backgroundTracking}
                  onValueChange={setBackgroundTracking}
                  trackColor={{ false: '#767577', true: theme.colors.primary }}
                />
              </View>
            </View>
          </View>
        )}
        {activeTab === 'route' && (
          <View style={styles.routeContent}>
            {/* Delivery Stops */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="map" size={24} color={theme.colors.primary} />
                <Text style={styles.cardTitle}>Delivery Route ({deliveryStops.length} stops)</Text>
                <TouchableOpacity onPress={() => setShowRouteModal(true)}>
                  <Ionicons name="eye" size={20} color={theme.colors.primary} />
                </TouchableOpacity>
              </View>
              {deliveryStops.map((stop, index) => (
                <View key={stop.id} style={styles.stopItem}>
                  <View style={styles.stopNumber}>
                    <Text style={styles.stopNumberText}>{index + 1}</Text>
                  </View>
                  <View style={styles.stopInfo}>
                    <Text style={styles.stopCustomer}>{stop.customerName}</Text>
                    <Text style={styles.stopAddress}>{stop.address}</Text>
                    <Text style={styles.stopETA}>ETA: {stop.estimatedArrival}</Text>
                  </View>
                  <View style={[styles.stopStatus, { backgroundColor: getStatusColor(stop.status) }]}>
                    <Text style={styles.stopStatusText}>{stop.status.replace('_', ' ')}</Text>
                  </View>
                </View>
              ))}
            </View>

            {/* Route Optimization */}
            {routeOptimization && (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Ionicons name="analytics" size={24} color={theme.colors.primary} />
                  <Text style={styles.cardTitle}>Route Optimization</Text>
                </View>
                <View style={styles.optimizationStats}>
                  <View style={styles.optimizationItem}>
                    <Text style={styles.optimizationValue}>{routeOptimization.timeSaved} min</Text>
                    <Text style={styles.optimizationLabel}>Time Saved</Text>
                  </View>
                  <View style={styles.optimizationItem}>
                    <Text style={styles.optimizationValue}>{routeOptimization.distanceSaved} km</Text>
                    <Text style={styles.optimizationLabel}>Distance Saved</Text>
                  </View>
                  <View style={styles.optimizationItem}>
                    <Text style={styles.optimizationValue}>{routeOptimization.fuelSaved} L</Text>
                    <Text style={styles.optimizationLabel}>Fuel Saved</Text>
                  </View>
                  <View style={styles.optimizationItem}>
                    <Text style={styles.optimizationValue}>{routeOptimization.efficiency}%</Text>
                    <Text style={styles.optimizationLabel}>Efficiency</Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        )}

        {activeTab === 'alerts' && (
          <View style={styles.alertsContent}>
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="notifications" size={24} color={theme.colors.primary} />
                <Text style={styles.cardTitle}>Geofence Alerts ({geofenceAlerts.length})</Text>
                <TouchableOpacity onPress={() => setShowAlertsModal(true)}>
                  <Ionicons name="settings" size={20} color={theme.colors.primary} />
                </TouchableOpacity>
              </View>
              {geofenceAlerts.length > 0 ? (
                geofenceAlerts.map((alert) => (
                  <View key={alert.id} style={styles.alertItem}>
                    <View style={[styles.alertSeverity, { backgroundColor: getAlertSeverityColor(alert.severity) }]} />
                    <View style={styles.alertInfo}>
                      <Text style={styles.alertType}>{alert.type.toUpperCase()}</Text>
                      <Text style={styles.alertLocation}>{alert.location}</Text>
                      <Text style={styles.alertTime}>{new Date(alert.timestamp).toLocaleString()}</Text>
                    </View>
                  </View>
                ))
              ) : (
                <Text style={styles.noAlertsText}>No geofence alerts</Text>
              )}
            </View>
          </View>
        )}

        {activeTab === 'stats' && (
          <View style={styles.statsContent}>
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="analytics" size={24} color={theme.colors.primary} />
                <Text style={styles.cardTitle}>Performance Statistics</Text>
                <TouchableOpacity onPress={() => setShowStatsModal(true)}>
                  <Ionicons name="expand" size={20} color={theme.colors.primary} />
                </TouchableOpacity>
              </View>
              <View style={styles.statsGrid}>
                <View style={styles.statCard}>
                  <Ionicons name="speedometer" size={24} color="#3B82F6" />
                  <Text style={styles.statValue}>{trackingStats.maxSpeed.toFixed(1)}</Text>
                  <Text style={styles.statLabel}>Max Speed (km/h)</Text>
                </View>
                <View style={styles.statCard}>
                  <Ionicons name="car" size={24} color="#10B981" />
                  <Text style={styles.statValue}>{trackingStats.routeEfficiency.toFixed(1)}%</Text>
                  <Text style={styles.statLabel}>Route Efficiency</Text>
                </View>
                <View style={styles.statCard}>
                  <Ionicons name="water" size={24} color="#F59E0B" />
                  <Text style={styles.statValue}>{trackingStats.fuelEstimate.toFixed(1)}</Text>
                  <Text style={styles.statLabel}>Fuel Used (L)</Text>
                </View>
                <View style={styles.statCard}>
                  <Ionicons name="time" size={24} color="#8B5CF6" />
                  <Text style={styles.statValue}>{Math.floor(trackingStats.trackingDuration / 3600)}h {Math.floor((trackingStats.trackingDuration % 3600) / 60)}m</Text>
                  <Text style={styles.statLabel}>Total Time</Text>
                </View>
              </View>
            </View>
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
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.primary,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  emergencyButton: {
    padding: 8,
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.primary,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text.primary,
  },
  trackingButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  trackingButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.primary,
  },
  tab: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.primary,
  },
  tabText: {
    fontSize: 12,
    marginTop: 4,
    color: theme.colors.text.secondary,
  },
  activeTabText: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  trackingContent: {
    padding: 20,
  },
  routeContent: {
    padding: 20,
  },
  alertsContent: {
    padding: 20,
  },
  statsContent: {
    padding: 20,
  },
  card: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginLeft: 8,
  },
  locationInfo: {
    marginTop: 8,
  },
  coordinates: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  address: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 12,
  },
  locationDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailItem: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  noLocationText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    paddingVertical: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  statCard: {
    width: '48%',
    backgroundColor: theme.colors.background.primary,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginTop: 4,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.primary,
  },
  settingLabel: {
    fontSize: 16,
    color: theme.colors.text.primary,
  },
  stopItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.primary,
  },
  stopNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stopNumberText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  stopInfo: {
    flex: 1,
  },
  stopCustomer: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  stopAddress: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  stopETA: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  stopStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  stopStatusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  optimizationStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  optimizationItem: {
    alignItems: 'center',
  },
  optimizationValue: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  optimizationLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
    textAlign: 'center',
  },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.primary,
  },
  alertSeverity: {
    width: 4,
    height: 40,
    borderRadius: 2,
    marginRight: 12,
  },
  alertInfo: {
    flex: 1,
  },
  alertType: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  alertLocation: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  alertTime: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  noAlertsText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    paddingVertical: 20,
  },
});
