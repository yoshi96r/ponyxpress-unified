/**
 * Live Tracking Map Component - Web Version
 * Web-compatible version with placeholder map
 */

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Alert } from 'react-native';
import { LocationCoordinates, DeliveryETA } from '../services/LocationService';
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

const LiveTrackingMap: React.FC<LiveTrackingMapProps> = ({
  packages,
  driverId,
  vehicleId,
  showRouteOptimization = true,
  onLocationUpdate,
  onETAUpdate,
}) => {
  const [currentLocation, setCurrentLocation] = useState<LocationCoordinates | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [deliveryETAs, setDeliveryETAs] = useState<DeliveryETA[]>([]);

  useEffect(() => {
    // Simulate location updates for web
    if (isTracking) {
      const interval = setInterval(() => {
        const mockLocation: LocationCoordinates = {
          latitude: 44.9778 + (Math.random() - 0.5) * 0.01,
          longitude: -93.2650 + (Math.random() - 0.5) * 0.01,
          timestamp: Date.now(),
          accuracy: 10,
        };
        setCurrentLocation(mockLocation);
        onLocationUpdate?.(mockLocation);
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [isTracking, onLocationUpdate]);

  const handleStartTracking = () => {
    setIsTracking(true);
    Alert.alert('Tracking Started', 'GPS tracking is now active (simulated for web)');
  };

  const handleStopTracking = () => {
    setIsTracking(false);
    Alert.alert('Tracking Stopped', 'GPS tracking has been stopped');
  };

  return (
    <View style={styles.container}>
      {/* Web Map Placeholder */}
      <View style={styles.mapContainer}>
        <View style={styles.mapPlaceholder}>
          <MapPin size={48} color="#003F87" />
          <Text style={styles.mapTitle}>Live Tracking Map</Text>
          <Text style={styles.mapSubtitle}>
            Install the mobile app to see the interactive map with real-time GPS tracking
          </Text>
          
          {currentLocation && (
            <View style={styles.locationInfo}>
              <Text style={styles.locationText}>
                Current Location: {currentLocation.latitude.toFixed(4)}, {currentLocation.longitude.toFixed(4)}
              </Text>
              <Text style={styles.timestampText}>
                Last Update: {new Date(currentLocation.timestamp).toLocaleTimeString()}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Control Panel */}
      <View style={styles.controlPanel}>
        <View style={styles.statusRow}>
          <View style={styles.statusItem}>
            <Truck size={20} color={isTracking ? '#4CAF50' : '#757575'} />
            <Text style={[styles.statusText, { color: isTracking ? '#4CAF50' : '#757575' }]}>
              {isTracking ? 'Tracking Active' : 'Tracking Inactive'}
            </Text>
          </View>
          
          <View style={styles.statusItem}>
            <Clock size={20} color="#FF9800" />
            <Text style={styles.statusText}>
              {packages.length} Deliveries
            </Text>
          </View>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, styles.startButton, isTracking && styles.disabledButton]}
            onPress={handleStartTracking}
            disabled={isTracking}
          >
            <Navigation size={16} color="white" />
            <Text style={styles.buttonText}>Start Tracking</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.stopButton, !isTracking && styles.disabledButton]}
            onPress={handleStopTracking}
            disabled={!isTracking}
          >
            <Text style={styles.buttonText}>Stop Tracking</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Package List */}
      <View style={styles.packageList}>
        <Text style={styles.packageListTitle}>Delivery Queue</Text>
        {packages.slice(0, 3).map((pkg, index) => (
          <View key={pkg.id} style={styles.packageItem}>
            <View style={styles.packageInfo}>
              <Text style={styles.packageNumber}>#{pkg.trackingNumber}</Text>
              <Text style={styles.packageAddress}>{pkg.address}</Text>
            </View>
            <View style={[styles.priorityBadge, 
              pkg.priority === 'high' && styles.highPriority,
              pkg.priority === 'medium' && styles.mediumPriority,
              pkg.priority === 'low' && styles.lowPriority
            ]}>
              <Text style={styles.priorityText}>{pkg.priority.toUpperCase()}</Text>
            </View>
          </View>
        ))}
        {packages.length > 3 && (
          <Text style={styles.morePackages}>
            +{packages.length - 3} more deliveries
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  mapContainer: {
    flex: 1,
    minHeight: 300,
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: '#e8f4f8',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    margin: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#003F87',
    borderStyle: 'dashed',
  },
  mapTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#003F87',
    marginTop: 10,
    textAlign: 'center',
  },
  mapSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  locationInfo: {
    marginTop: 20,
    padding: 12,
    backgroundColor: 'white',
    borderRadius: 8,
    elevation: 2,
  },
  locationText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  timestampText: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
  },
  controlPanel: {
    backgroundColor: 'white',
    padding: 16,
    elevation: 4,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  startButton: {
    backgroundColor: '#4CAF50',
  },
  stopButton: {
    backgroundColor: '#f44336',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    marginLeft: 4,
  },
  packageList: {
    backgroundColor: 'white',
    padding: 16,
  },
  packageListTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  packageItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  packageInfo: {
    flex: 1,
  },
  packageNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  packageAddress: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  highPriority: {
    backgroundColor: '#f44336',
  },
  mediumPriority: {
    backgroundColor: '#FF9800',
  },
  lowPriority: {
    backgroundColor: '#4CAF50',
  },
  priorityText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  morePackages: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
    marginTop: 8,
  },
});

export default LiveTrackingMap;
