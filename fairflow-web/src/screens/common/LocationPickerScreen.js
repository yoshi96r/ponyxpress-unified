import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Input, Card } from '../../components';

const LocationPickerScreen = ({ navigation, route }) => {
  const { type, returnScreen, onLocationSelect } = route.params || {};
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState(null);

  const recentLocations = [
    { id: 1, name: 'Home', address: '123 Main St, New York, NY 10001', icon: '🏠' },
    { id: 2, name: 'Work', address: '456 Business Ave, New York, NY 10002', icon: '🏢' },
    { id: 3, name: 'Airport', address: 'JFK International Airport, Queens, NY', icon: '✈️' },
  ];

  const suggestedLocations = [
    { id: 4, name: 'Central Park', address: 'Central Park, New York, NY', icon: '🌳' },
    { id: 5, name: 'Times Square', address: 'Times Square, New York, NY', icon: '🎭' },
    { id: 6, name: 'Brooklyn Bridge', address: 'Brooklyn Bridge, New York, NY', icon: '🌉' },
  ];

  const handleLocationSelect = (location) => {
    setSelectedLocation(location);
  };

  const handleConfirmLocation = () => {
    if (selectedLocation) {
      // In a real app, you would call the callback function
      // onLocationSelect(selectedLocation.address);
      navigation.navigate(returnScreen, {
        selectedLocation: selectedLocation.address,
        locationType: type,
      });
    }
  };

  const handleUseCurrentLocation = () => {
    // Simulate getting current location
    const currentLocation = {
      id: 'current',
      name: 'Current Location',
      address: '789 Current St, New York, NY 10003',
      icon: '📍',
    };
    setSelectedLocation(currentLocation);
  };

  const filteredLocations = [...recentLocations, ...suggestedLocations].filter(location =>
    location.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    location.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>
            Select {type === 'pickup' ? 'Pickup' : 'Dropoff'} Location
          </Text>
          <Text style={styles.subtitle}>
            Choose your {type === 'pickup' ? 'pickup' : 'destination'} address
          </Text>
        </View>

        {/* Search */}
        <View style={styles.searchSection}>
          <Input
            placeholder="Search for an address..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            leftIcon={<Text style={styles.searchIcon}>🔍</Text>}
          />
        </View>

        {/* Current Location */}
        <View style={styles.currentLocationSection}>
          <Button
            title="📍 Use Current Location"
            onPress={handleUseCurrentLocation}
            variant="outline"
            fullWidth
          />
        </View>

        {/* Recent Locations */}
        {recentLocations.length > 0 && (
          <View style={styles.locationsSection}>
            <Text style={styles.sectionTitle}>Recent Locations</Text>
            {recentLocations
              .filter(location =>
                location.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                location.address.toLowerCase().includes(searchQuery.toLowerCase())
              )
              .map((location) => (
                <Card
                  key={location.id}
                  style={[
                    styles.locationCard,
                    selectedLocation?.id === location.id && styles.locationCardSelected
                  ]}
                  onPress={() => handleLocationSelect(location)}
                >
                  <View style={styles.locationContent}>
                    <Text style={styles.locationIcon}>{location.icon}</Text>
                    <View style={styles.locationInfo}>
                      <Text style={styles.locationName}>{location.name}</Text>
                      <Text style={styles.locationAddress}>{location.address}</Text>
                    </View>
                    {selectedLocation?.id === location.id && (
                      <Text style={styles.selectedIndicator}>✓</Text>
                    )}
                  </View>
                </Card>
              ))}
          </View>
        )}

        {/* Suggested Locations */}
        <View style={styles.locationsSection}>
          <Text style={styles.sectionTitle}>Suggested Locations</Text>
          {suggestedLocations
            .filter(location =>
              location.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              location.address.toLowerCase().includes(searchQuery.toLowerCase())
            )
            .map((location) => (
              <Card
                key={location.id}
                style={[
                  styles.locationCard,
                  selectedLocation?.id === location.id && styles.locationCardSelected
                ]}
                onPress={() => handleLocationSelect(location)}
              >
                <View style={styles.locationContent}>
                  <Text style={styles.locationIcon}>{location.icon}</Text>
                  <View style={styles.locationInfo}>
                    <Text style={styles.locationName}>{location.name}</Text>
                    <Text style={styles.locationAddress}>{location.address}</Text>
                  </View>
                  {selectedLocation?.id === location.id && (
                    <Text style={styles.selectedIndicator}>✓</Text>
                  )}
                </View>
              </Card>
            ))}
        </View>

        {/* Map Placeholder */}
        <View style={styles.mapSection}>
          <Card style={styles.mapCard}>
            <View style={styles.mapPlaceholder}>
              <Text style={styles.mapIcon}>🗺️</Text>
              <Text style={styles.mapText}>Interactive Map</Text>
              <Text style={styles.mapSubtext}>
                Tap to select location on map
              </Text>
            </View>
          </Card>
        </View>

        {/* Confirm Button */}
        {selectedLocation && (
          <View style={styles.confirmSection}>
            <Card style={styles.selectedCard}>
              <Text style={styles.selectedTitle}>Selected Location:</Text>
              <Text style={styles.selectedName}>{selectedLocation.name}</Text>
              <Text style={styles.selectedAddress}>{selectedLocation.address}</Text>
            </Card>
            
            <Button
              title="Confirm Location"
              onPress={handleConfirmLocation}
              size="large"
              fullWidth
            />
          </View>
        )}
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
    padding: Spacing.xl,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  
  title: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.white,
    opacity: 0.9,
    textAlign: 'center',
  },
  
  searchSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.white,
  },
  
  searchIcon: {
    fontSize: 16,
  },
  
  currentLocationSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  
  locationsSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.backgroundSecondary,
  },
  
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  
  locationCard: {
    marginBottom: Spacing.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  
  locationCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  
  locationContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  locationIcon: {
    fontSize: 24,
    marginRight: Spacing.lg,
  },
  
  locationInfo: {
    flex: 1,
  },
  
  locationName: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  
  locationAddress: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  
  selectedIndicator: {
    fontSize: 20,
    color: Colors.primary,
  },
  
  mapSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.white,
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
    textAlign: 'center',
  },
  
  confirmSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.white,
  },
  
  selectedCard: {
    backgroundColor: Colors.primary + '10',
    marginBottom: Spacing.lg,
  },
  
  selectedTitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  
  selectedName: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  
  selectedAddress: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
  },
});

export default LocationPickerScreen;
