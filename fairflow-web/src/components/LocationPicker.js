import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import { Button, Card, LoadingSpinner } from './index';
import MapView from './MapView';
import mapsService from '../services/maps';

const LocationPicker = ({ 
  onLocationSelect, 
  initialLocation = null,
  placeholder = "Search for a location...",
  showMap = true,
  showRecentLocations = true,
  style 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(initialLocation);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [recentLocations, setRecentLocations] = useState([
    {
      id: 1,
      name: 'Home',
      address: '123 Main St, New York, NY 10001',
      icon: '🏠',
      location: { lat: 40.7128, lng: -74.0060 }
    },
    {
      id: 2,
      name: 'Work',
      address: '456 Business Ave, New York, NY 10002',
      icon: '🏢',
      location: { lat: 40.7589, lng: -73.9851 }
    },
    {
      id: 3,
      name: 'Central Park',
      address: 'Central Park, New York, NY',
      icon: '🌳',
      location: { lat: 40.7829, lng: -73.9654 }
    }
  ]);

  const searchTimeoutRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    // Debounced search
    if (searchQuery.length > 2) {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      
      searchTimeoutRef.current = setTimeout(() => {
        performSearch(searchQuery);
      }, 500);
    } else {
      setSearchResults([]);
    }

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  const performSearch = async (query) => {
    try {
      setIsSearching(true);
      const results = await mapsService.searchPlaces(query);
      
      const formattedResults = results.map(place => ({
        id: place.placeId,
        name: place.name,
        address: place.address,
        location: place.location,
        rating: place.rating,
        types: place.types
      }));
      
      setSearchResults(formattedResults);
    } catch (error) {
      console.error('Search failed:', error);
      Alert.alert('Search Error', 'Failed to search locations. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleLocationSelect = (location) => {
    setSelectedLocation(location);
    setSearchQuery(location.address || location.name || '');
    setSearchResults([]);
    
    // Center map on selected location
    if (mapRef.current && location.location) {
      mapRef.current.centerOnLocation(location.location, 15);
    }
    
    if (onLocationSelect) {
      onLocationSelect(location);
    }
  };

  const handleMapLocationSelect = (mapLocation) => {
    const location = {
      id: 'map-selected',
      name: 'Selected Location',
      address: mapLocation.address || `${mapLocation.lat.toFixed(6)}, ${mapLocation.lng.toFixed(6)}`,
      location: { lat: mapLocation.lat, lng: mapLocation.lng },
      placeId: mapLocation.placeId
    };
    
    handleLocationSelect(location);
  };

  const getCurrentLocation = async () => {
    try {
      setIsLoadingLocation(true);
      const location = await mapsService.getCurrentLocation();
      
      // Reverse geocode to get address
      const addressInfo = await mapsService.reverseGeocode(location.lat, location.lng);
      
      const currentLocationData = {
        id: 'current-location',
        name: 'Current Location',
        address: addressInfo.formattedAddress,
        location: location,
        icon: '📍'
      };
      
      handleLocationSelect(currentLocationData);
    } catch (error) {
      console.error('Failed to get current location:', error);
      Alert.alert(
        'Location Error', 
        'Failed to get your current location. Please ensure location services are enabled.'
      );
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const clearSelection = () => {
    setSelectedLocation(null);
    setSearchQuery('');
    setSearchResults([]);
    
    if (onLocationSelect) {
      onLocationSelect(null);
    }
  };

  return (
    <View style={[styles.container, style]}>
      {/* Search Input */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder={placeholder}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCorrect={false}
          autoCapitalize="none"
        />
        
        {searchQuery.length > 0 && (
          <TouchableOpacity style={styles.clearButton} onPress={clearSelection}>
            <Text style={styles.clearButtonText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Current Location Button */}
      <TouchableOpacity 
        style={styles.currentLocationButton} 
        onPress={getCurrentLocation}
        disabled={isLoadingLocation}
      >
        {isLoadingLocation ? (
          <LoadingSpinner size="small" />
        ) : (
          <Text style={styles.currentLocationIcon}>📍</Text>
        )}
        <Text style={styles.currentLocationText}>Use Current Location</Text>
      </TouchableOpacity>

      {/* Search Results */}
      {isSearching && (
        <View style={styles.loadingContainer}>
          <LoadingSpinner size="small" />
          <Text style={styles.loadingText}>Searching...</Text>
        </View>
      )}

      {searchResults.length > 0 && (
        <ScrollView style={styles.resultsContainer} showsVerticalScrollIndicator={false}>
          {searchResults.map((result) => (
            <TouchableOpacity
              key={result.id}
              style={styles.resultItem}
              onPress={() => handleLocationSelect(result)}
            >
              <View style={styles.resultContent}>
                <Text style={styles.resultName}>{result.name}</Text>
                <Text style={styles.resultAddress}>{result.address}</Text>
                {result.rating && (
                  <Text style={styles.resultRating}>⭐ {result.rating}</Text>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Recent Locations */}
      {showRecentLocations && searchResults.length === 0 && searchQuery.length === 0 && (
        <View style={styles.recentContainer}>
          <Text style={styles.recentTitle}>Recent Locations</Text>
          {recentLocations.map((location) => (
            <TouchableOpacity
              key={location.id}
              style={styles.recentItem}
              onPress={() => handleLocationSelect(location)}
            >
              <Text style={styles.recentIcon}>{location.icon}</Text>
              <View style={styles.recentContent}>
                <Text style={styles.recentName}>{location.name}</Text>
                <Text style={styles.recentAddress}>{location.address}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Map View */}
      {showMap && (
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            style={styles.map}
            initialLocation={selectedLocation?.location || { lat: 40.7128, lng: -74.0060 }}
            onLocationSelect={handleMapLocationSelect}
            showCurrentLocation={true}
            markers={selectedLocation ? [{
              id: 'selected',
              position: selectedLocation.location,
              title: selectedLocation.name,
              icon: {
                url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M16 2C10.48 2 6 6.48 6 12C6 20 16 30 16 30S26 20 26 12C26 6.48 21.52 2 16 2ZM16 16C13.79 16 12 14.21 12 12S13.79 8 16 8S20 9.79 20 12S18.21 16 16 16Z" fill="#007AFF"/>
                  </svg>
                `),
                scaledSize: { width: 32, height: 32 }
              }
            }] : []}
          />
        </View>
      )}

      {/* Selected Location Display */}
      {selectedLocation && (
        <Card style={styles.selectedLocationCard}>
          <View style={styles.selectedLocationContent}>
            <Text style={styles.selectedLocationIcon}>
              {selectedLocation.icon || '📍'}
            </Text>
            <View style={styles.selectedLocationInfo}>
              <Text style={styles.selectedLocationName}>{selectedLocation.name}</Text>
              <Text style={styles.selectedLocationAddress}>{selectedLocation.address}</Text>
            </View>
            <TouchableOpacity style={styles.removeButton} onPress={clearSelection}>
              <Text style={styles.removeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
        </Card>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  searchInput: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: Spacing.lg,
    fontSize: Typography.fontSize.base,
    backgroundColor: Colors.background,
  },
  clearButton: {
    position: 'absolute',
    right: Spacing.md,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  currentLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    backgroundColor: Colors.primary + '10',
    borderRadius: 8,
    marginBottom: Spacing.md,
  },
  currentLocationIcon: {
    fontSize: 20,
    marginRight: Spacing.md,
  },
  currentLocationText: {
    fontSize: Typography.fontSize.base,
    color: Colors.primary,
    fontWeight: Typography.fontWeight.medium,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    justifyContent: 'center',
  },
  loadingText: {
    marginLeft: Spacing.md,
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  resultsContainer: {
    maxHeight: 200,
    marginBottom: Spacing.md,
  },
  resultItem: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  resultContent: {
    flex: 1,
  },
  resultName: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  resultAddress: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  resultRating: {
    fontSize: Typography.fontSize.xs,
    color: Colors.warning,
    marginTop: Spacing.xs,
  },
  recentContainer: {
    marginBottom: Spacing.md,
  },
  recentTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 8,
    marginBottom: Spacing.sm,
  },
  recentIcon: {
    fontSize: 20,
    marginRight: Spacing.lg,
  },
  recentContent: {
    flex: 1,
  },
  recentName: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  recentAddress: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  mapContainer: {
    height: 300,
    marginVertical: Spacing.md,
    borderRadius: 8,
    overflow: 'hidden',
  },
  map: {
    flex: 1,
  },
  selectedLocationCard: {
    marginTop: Spacing.md,
    backgroundColor: Colors.success + '10',
    borderLeftWidth: 4,
    borderLeftColor: Colors.success,
  },
  selectedLocationContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedLocationIcon: {
    fontSize: 24,
    marginRight: Spacing.lg,
  },
  selectedLocationInfo: {
    flex: 1,
  },
  selectedLocationName: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  selectedLocationAddress: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  removeButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.error + '20',
    borderRadius: 16,
  },
  removeButtonText: {
    fontSize: 16,
    color: Colors.error,
  },
});

export default LocationPicker;
