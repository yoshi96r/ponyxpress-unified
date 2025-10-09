/**
 * Live Tracking Map Component
 * Real-time GPS tracking with route optimization and delivery ETAs
 */

import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Alert } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { locationService, LocationCoordinates, DeliveryETA } from '../services/LocationService';
import { webSocketService } from '../services/WebSocketService';
import { Truck, MapPin, Clock, Navigation } from 'lucide-react-native';

interface Package {
  id: string;
  trackingNumber: string;
  recipientName: string;
  address: string;
  coordinates: { lat: number; lng: number };
  priority: string;
  status: string;
}

interface LiveTrackingMapProps {
  packages: Package[];
  driverId?: string;
  vehicleId?: string;
  showRouteOptimization?: boolean;
  onLocationUpdate?: (location: LocationCoordinates) => void;
  onETAUpdate?: (etas: DeliveryETA[]) => void;
}

export default function LiveTrackingMap({
  packages,
  driverId,
  vehicleId,
  showRouteOptimization = true,
  onLocationUpdate,
  onETAUpdate
}: LiveTrackingMapProps) {
  const mapRef = useRef<MapView>(null);
  const [currentLocation, setCurrentLocation] = useState<LocationCoordinates | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [optimizedRoute, setOptimizedRoute] = useState<string[]>([]);
  const [deliveryETAs, setDeliveryETAs] = useState<DeliveryETA[]>([]);
  const [routeCoordinates, setRouteCoordinates] = useState<LocationCoordinates[]>([]);
  const [driverLocations, setDriverLocations] = useState<Map<string, LocationCoordinates>>(new Map());

  useEffect(() => {
    initializeMap();
    setupWebSocketListeners();
    
    return () => {
      locationService.stopTracking();
      cleanup();
    };
  }, []);

  useEffect(() => {
    if (currentLocation && packages.length > 0 && showRouteOptimization) {
      optimizeDeliveryRoute();
    }
  }, [currentLocation, packages]);

  const initializeMap = async () => {
    try {
      // Request location permissions
      const hasPermission = await locationService.requestPermissions();
      if (!hasPermission) {
        Alert.alert(
          'Location Permission Required',
          'Please enable location services to use live tracking features.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Get current location
      const location = await locationService.getCurrentLocation();
      if (location) {
        setCurrentLocation(location);
        centerMapOnLocation(location);
        
        if (onLocationUpdate) {
          onLocationUpdate(location);
        }
      }

      // Set up location tracking listener
      const unsubscribe = locationService.onLocationUpdate((location) => {
        setCurrentLocation(location);
        if (onLocationUpdate) {
          onLocationUpdate(location);
        }
      });

      return unsubscribe;
    } catch (error) {
      console.error('Error initializing map:', error);
      Alert.alert('Error', 'Failed to initialize location services');
    }
  };

  const setupWebSocketListeners = () => {
    // Listen for other driver location updates
    const unsubscribeLocation = webSocketService.onLocationUpdate((data) => {
      if (data.driverId !== driverId) {
        setDriverLocations(prev => new Map(prev.set(data.driverId, {
          latitude: data.location.lat,
          longitude: data.location.lng,
          timestamp: Date.now()
        })));
      }
    });

    // Listen for delivery updates that might affect ETAs
    const unsubscribeDelivery = webSocketService.onDeliveryUpdate((data) => {
      if (currentLocation) {
        updateDeliveryETAs();
      }
    });

    return () => {
      unsubscribeLocation();
      unsubscribeDelivery();
    };
  };

  const startTracking = async () => {
    try {
      const success = await locationService.startTracking();
      if (success) {
        setIsTracking(true);
        Alert.alert('Tracking Started', 'Live location tracking is now active');
      } else {
        Alert.alert('Error', 'Failed to start location tracking');
      }
    } catch (error) {
      console.error('Error starting tracking:', error);
      Alert.alert('Error', 'Failed to start tracking');
    }
  };

  const stopTracking = async () => {
    try {
      await locationService.stopTracking();
      setIsTracking(false);
      Alert.alert('Tracking Stopped', 'Location tracking has been disabled');
    } catch (error) {
      console.error('Error stopping tracking:', error);
    }
  };

  const optimizeDeliveryRoute = async () => {
    if (!currentLocation || packages.length === 0) return;

    try {
      const destinations = packages.map(pkg => ({
        id: pkg.id,
        location: {
          latitude: pkg.coordinates.lat,
          longitude: pkg.coordinates.lng,
          timestamp: Date.now()
        },
        priority: pkg.priority
      }));

      const optimization = await locationService.optimizeRoute(
        currentLocation,
        destinations,
        {
          trafficModel: 'best_guess',
          avoidTolls: false,
          avoidHighways: false
        }
      );

      if (optimization) {
        setOptimizedRoute(optimization.optimizedOrder);
        setRouteCoordinates(optimization.waypoints);
        
        // Calculate ETAs for optimized route
        await updateDeliveryETAs();
      }
    } catch (error) {
      console.error('Error optimizing route:', error);
    }
  };

  const updateDeliveryETAs = async () => {
    if (!currentLocation || packages.length === 0) return;

    try {
      const deliveries = optimizedRoute.length > 0 
        ? optimizedRoute.map(packageId => {
            const pkg = packages.find(p => p.id === packageId);
            return pkg ? {
              packageId: pkg.id,
              location: {
                latitude: pkg.coordinates.lat,
                longitude: pkg.coordinates.lng,
                timestamp: Date.now()
              }
            } : null;
          }).filter(Boolean) as { packageId: string; location: LocationCoordinates }[]
        : packages.map(pkg => ({
            packageId: pkg.id,
            location: {
              latitude: pkg.coordinates.lat,
              longitude: pkg.coordinates.lng,
              timestamp: Date.now()
            }
          }));

      const etas = await locationService.calculateDeliveryETAs(currentLocation, deliveries);
      setDeliveryETAs(etas);
      
      if (onETAUpdate) {
        onETAUpdate(etas);
      }
    } catch (error) {
      console.error('Error updating delivery ETAs:', error);
    }
  };

  const centerMapOnLocation = (location: LocationCoordinates) => {
    if (mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01
      }, 1000);
    }
  };

  const centerMapOnRoute = () => {
    if (mapRef.current && packages.length > 0) {
      const coordinates = [
        ...(currentLocation ? [currentLocation] : []),
        ...packages.map(pkg => ({
          latitude: pkg.coordinates.lat,
          longitude: pkg.coordinates.lng
        }))
      ];

      mapRef.current.fitToCoordinates(coordinates, {
        edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
        animated: true
      });
    }
  };

  const getMarkerColor = (priority: string) => {
    switch (priority) {
      case 'EXPRESS': return '#FF4444';
      case 'PRIORITY': return '#FF8800';
      case 'STANDARD': return '#4CAF50';
      case 'GROUND': return '#2196F3';
      default: return '#757575';
    }
  };

  const getETAForPackage = (packageId: string): DeliveryETA | undefined => {
    return deliveryETAs.find(eta => eta.packageId === packageId);
  };

  const cleanup = () => {
    // Cleanup function for component unmount
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        showsUserLocation={true}
        showsMyLocationButton={false}
        showsTraffic={true}
        initialRegion={{
          latitude: currentLocation?.latitude || 40.7128,
          longitude: currentLocation?.longitude || -74.0060,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05
        }}
      >
        {/* Current location marker */}
        {currentLocation && (
          <Marker
            coordinate={{
              latitude: currentLocation.latitude,
              longitude: currentLocation.longitude
            }}
            title="Current Location"
            description={`Speed: ${currentLocation.speed?.toFixed(1) || 0} m/s`}
          >
            <View style={styles.currentLocationMarker}>
              <Truck size={24} color="#FFFFFF" />
            </View>
          </Marker>
        )}

        {/* Package delivery markers */}
        {packages.map((pkg, index) => {
          const eta = getETAForPackage(pkg.id);
          const isOptimized = optimizedRoute.includes(pkg.id);
          const routeOrder = optimizedRoute.indexOf(pkg.id) + 1;

          return (
            <Marker
              key={pkg.id}
              coordinate={{
                latitude: pkg.coordinates.lat,
                longitude: pkg.coordinates.lng
              }}
              title={`${pkg.trackingNumber} - ${pkg.recipientName}`}
              description={`${pkg.address} | ETA: ${eta ? eta.estimatedArrival.toLocaleTimeString() : 'Calculating...'}`}
            >
              <View style={[
                styles.packageMarker,
                { backgroundColor: getMarkerColor(pkg.priority) }
              ]}>
                <MapPin size={20} color="#FFFFFF" />
                {isOptimized && (
                  <View style={styles.routeOrderBadge}>
                    <Text style={styles.routeOrderText}>{routeOrder}</Text>
                  </View>
                )}
              </View>
            </Marker>
          );
        })}

        {/* Other driver locations */}
        {Array.from(driverLocations.entries()).map(([driverId, location]) => (
          <Marker
            key={driverId}
            coordinate={{
              latitude: location.latitude,
              longitude: location.longitude
            }}
            title={`Driver ${driverId}`}
            description="Other driver location"
          >
            <View style={styles.otherDriverMarker}>
              <Truck size={20} color="#666666" />
            </View>
          </Marker>
        ))}

        {/* Optimized route polyline */}
        {routeCoordinates.length > 0 && (
          <Polyline
            coordinates={routeCoordinates.map(coord => ({
              latitude: coord.latitude,
              longitude: coord.longitude
            }))}
            strokeColor="#2196F3"
            strokeWidth={3}
            strokePattern={[1]}
          />
        )}
      </MapView>

      {/* Control buttons */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.controlButton, isTracking && styles.activeButton]}
          onPress={isTracking ? stopTracking : startTracking}
        >
          <Navigation size={20} color={isTracking ? "#FFFFFF" : "#2196F3"} />
          <Text style={[styles.controlButtonText, isTracking && styles.activeButtonText]}>
            {isTracking ? 'Stop Tracking' : 'Start Tracking'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.controlButton}
          onPress={centerMapOnRoute}
        >
          <MapPin size={20} color="#2196F3" />
          <Text style={styles.controlButtonText}>Center Route</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.controlButton}
          onPress={optimizeDeliveryRoute}
        >
          <Clock size={20} color="#2196F3" />
          <Text style={styles.controlButtonText}>Optimize</Text>
        </TouchableOpacity>
      </View>

      {/* ETA display */}
      {deliveryETAs.length > 0 && (
        <View style={styles.etaContainer}>
          <Text style={styles.etaTitle}>Delivery ETAs</Text>
          {deliveryETAs.slice(0, 3).map((eta) => {
            const pkg = packages.find(p => p.id === eta.packageId);
            return (
              <View key={eta.packageId} style={styles.etaItem}>
                <Text style={styles.etaPackage}>{pkg?.trackingNumber}</Text>
                <Text style={styles.etaTime}>
                  {eta.estimatedArrival.toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </Text>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  currentLocationMarker: {
    backgroundColor: '#2196F3',
    borderRadius: 20,
    padding: 8,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  packageMarker: {
    borderRadius: 15,
    padding: 6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  otherDriverMarker: {
    backgroundColor: '#757575',
    borderRadius: 15,
    padding: 6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    opacity: 0.7,
  },
  routeOrderBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FF4444',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  routeOrderText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  controls: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  controlButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  activeButton: {
    backgroundColor: '#2196F3',
  },
  controlButtonText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
  },
  activeButtonText: {
    color: '#FFFFFF',
  },
  etaContainer: {
    position: 'absolute',
    top: 20,
    right: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    minWidth: 200,
  },
  etaTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  etaItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  etaPackage: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  etaTime: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
  },
});
