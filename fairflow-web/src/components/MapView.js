import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import mapsService from '../services/maps';

const MapView = ({ 
  style,
  initialLocation = { lat: 40.7128, lng: -74.0060 }, // NYC default
  zoom = 13,
  onLocationSelect,
  showCurrentLocation = true,
  markers = [],
  routes = [],
  interactive = true
}) => {
  const mapContainerRef = useRef(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);

  useEffect(() => {
    initializeMap();
    
    if (showCurrentLocation) {
      getCurrentLocation();
    }

    return () => {
      // Cleanup map when component unmounts
      mapsService.destroy();
    };
  }, []);

  useEffect(() => {
    if (isMapLoaded && markers.length > 0) {
      updateMarkers();
    }
  }, [markers, isMapLoaded]);

  useEffect(() => {
    if (isMapLoaded && routes.length > 0) {
      updateRoutes();
    }
  }, [routes, isMapLoaded]);

  const initializeMap = async () => {
    try {
      // Create a unique container ID
      const containerId = `map-container-${Date.now()}`;
      
      // Set the container ID
      if (mapContainerRef.current) {
        mapContainerRef.current.id = containerId;
      }

      await mapsService.initializeMap(containerId, {
        center: initialLocation,
        zoom: zoom,
        clickableIcons: interactive,
        disableDefaultUI: !interactive,
        gestureHandling: interactive ? 'auto' : 'none'
      });

      // Add click listener for location selection
      if (interactive && onLocationSelect) {
        mapsService.map.addListener('click', (event) => {
          const location = {
            lat: event.latLng.lat(),
            lng: event.latLng.lng()
          };
          
          // Reverse geocode to get address
          mapsService.reverseGeocode(location.lat, location.lng)
            .then(result => {
              onLocationSelect({
                ...location,
                address: result.formattedAddress,
                placeId: result.placeId
              });
            })
            .catch(error => {
              console.error('Reverse geocoding failed:', error);
              onLocationSelect(location);
            });
        });
      }

      setIsMapLoaded(true);
    } catch (error) {
      console.error('Failed to initialize map:', error);
      Alert.alert('Map Error', 'Failed to load map. Please check your internet connection.');
    }
  };

  const getCurrentLocation = async () => {
    try {
      const location = await mapsService.getCurrentLocation();
      setCurrentLocation(location);
      
      if (isMapLoaded) {
        // Add current location marker
        mapsService.addMarker('current-location', location, {
          title: 'Your Location',
          icon: {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="8" fill="#007AFF" stroke="#FFFFFF" stroke-width="2"/>
                <circle cx="12" cy="12" r="3" fill="#FFFFFF"/>
              </svg>
            `),
            scaledSize: { width: 24, height: 24 }
          }
        });
        
        // Center map on current location
        mapsService.centerMap(location, 15);
      }
    } catch (error) {
      console.error('Failed to get current location:', error);
    }
  };

  const updateMarkers = () => {
    // Clear existing markers (except current location)
    mapsService.markers.forEach((marker, id) => {
      if (id !== 'current-location') {
        mapsService.removeMarker(id);
      }
    });

    // Add new markers
    markers.forEach((marker, index) => {
      const markerId = marker.id || `marker-${index}`;
      mapsService.addMarker(markerId, marker.position, {
        title: marker.title,
        icon: marker.icon,
        onClick: marker.onClick
      });
    });
  };

  const updateRoutes = () => {
    // Clear existing routes
    mapsService.clearRoute();

    // Display new routes
    if (routes.length > 0) {
      const route = routes[0]; // For now, display first route
      if (route.origin && route.destination) {
        mapsService.displayRoute(route.origin, route.destination, route.waypoints);
      }
    }
  };

  // Public methods for parent components
  const centerOnLocation = (location, zoom) => {
    if (isMapLoaded) {
      mapsService.centerMap(location, zoom);
    }
  };

  const addMarker = (id, position, options) => {
    if (isMapLoaded) {
      return mapsService.addMarker(id, position, options);
    }
  };

  const removeMarker = (id) => {
    if (isMapLoaded) {
      mapsService.removeMarker(id);
    }
  };

  // Expose methods to parent
  React.useImperativeHandle(React.forwardRef(() => null), () => ({
    centerOnLocation,
    addMarker,
    removeMarker,
    getCurrentLocation: () => currentLocation,
    getMap: () => mapsService.map
  }));

  return (
    <View style={[styles.container, style]}>
      <div
        ref={mapContainerRef}
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 8,
          overflow: 'hidden'
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 300,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    overflow: 'hidden'
  }
});

export default MapView;
