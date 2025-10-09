import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { Colors, Typography, Spacing, VehicleTypes } from '../../constants';
import { Button, Card, Input } from '../../components';

const RideshareScreen = ({ navigation }) => {
  const [selectedVehicle, setSelectedVehicle] = useState(VehicleTypes.ECONOMY);
  const [pickupLocation, setPickupLocation] = useState('');
  const [dropoffLocation, setDropoffLocation] = useState('');

  const vehicleOptions = [
    {
      type: VehicleTypes.ECONOMY,
      name: 'Economy',
      description: 'Affordable rides for everyday trips',
      icon: '🚗',
      price: '$8-12',
      eta: '3-5 min',
      capacity: '4 seats',
    },
    {
      type: VehicleTypes.COMFORT,
      name: 'Comfort',
      description: 'Extra legroom and newer vehicles',
      icon: '🚙',
      price: '$12-18',
      eta: '5-8 min',
      capacity: '4 seats',
    },
    {
      type: VehicleTypes.PREMIUM,
      name: 'Premium',
      description: 'High-end vehicles with professional drivers',
      icon: '🚘',
      price: '$20-30',
      eta: '8-12 min',
      capacity: '4 seats',
    },
    {
      type: VehicleTypes.SUV,
      name: 'SUV',
      description: 'Spacious SUVs for groups',
      icon: '🚐',
      price: '$18-25',
      eta: '6-10 min',
      capacity: '6 seats',
    },
    {
      type: VehicleTypes.XL,
      name: 'XL',
      description: 'Large vehicles for big groups',
      icon: '🚌',
      price: '$25-35',
      eta: '10-15 min',
      capacity: '8 seats',
    },
  ];

  const handleVehicleSelect = (vehicleType) => {
    setSelectedVehicle(vehicleType);
  };

  const handlePickupLocationPress = () => {
    navigation.navigate('LocationPicker', {
      type: 'pickup',
      returnScreen: 'Rideshare',
      onLocationSelect: (location) => setPickupLocation(location),
    });
  };

  const handleDropoffLocationPress = () => {
    navigation.navigate('LocationPicker', {
      type: 'dropoff',
      returnScreen: 'Rideshare',
      onLocationSelect: (location) => setDropoffLocation(location),
    });
  };

  const handleBookRide = () => {
    if (!pickupLocation || !dropoffLocation) {
      alert('Please select both pickup and dropoff locations');
      return;
    }
    
    navigation.navigate('RideshareBooking', {
      vehicleType: selectedVehicle,
      pickupLocation,
      dropoffLocation,
    });
  };

  const selectedVehicleData = vehicleOptions.find(v => v.type === selectedVehicle);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerIcon}>🚗</Text>
          <Text style={styles.title}>Book a Ride</Text>
          <Text style={styles.subtitle}>Choose your destination and vehicle type</Text>
        </View>

        {/* Location Selection */}
        <View style={styles.locationSection}>
          <Text style={styles.sectionTitle}>Where to?</Text>
          
          <TouchableOpacity style={styles.locationInput} onPress={handlePickupLocationPress}>
            <Text style={styles.locationIcon}>📍</Text>
            <View style={styles.locationText}>
              <Text style={styles.locationLabel}>Pickup Location</Text>
              <Text style={styles.locationValue}>
                {pickupLocation || 'Select pickup location'}
              </Text>
            </View>
            <Text style={styles.locationArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.locationInput} onPress={handleDropoffLocationPress}>
            <Text style={styles.locationIcon}>🎯</Text>
            <View style={styles.locationText}>
              <Text style={styles.locationLabel}>Dropoff Location</Text>
              <Text style={styles.locationValue}>
                {dropoffLocation || 'Select dropoff location'}
              </Text>
            </View>
            <Text style={styles.locationArrow}>→</Text>
          </TouchableOpacity>
        </View>

        {/* Vehicle Selection */}
        <View style={styles.vehicleSection}>
          <Text style={styles.sectionTitle}>Choose Vehicle Type</Text>
          
          {vehicleOptions.map((vehicle) => (
            <Card
              key={vehicle.type}
              style={[
                styles.vehicleCard,
                selectedVehicle === vehicle.type && styles.vehicleCardSelected
              ]}
              onPress={() => handleVehicleSelect(vehicle.type)}
            >
              <View style={styles.vehicleContent}>
                <View style={styles.vehicleLeft}>
                  <Text style={styles.vehicleIcon}>{vehicle.icon}</Text>
                  <View style={styles.vehicleInfo}>
                    <Text style={styles.vehicleName}>{vehicle.name}</Text>
                    <Text style={styles.vehicleDescription}>{vehicle.description}</Text>
                    <Text style={styles.vehicleCapacity}>{vehicle.capacity}</Text>
                  </View>
                </View>
                
                <View style={styles.vehicleRight}>
                  <Text style={styles.vehiclePrice}>{vehicle.price}</Text>
                  <Text style={styles.vehicleEta}>{vehicle.eta}</Text>
                  {selectedVehicle === vehicle.type && (
                    <Text style={styles.selectedIndicator}>✓</Text>
                  )}
                </View>
              </View>
            </Card>
          ))}
        </View>

        {/* Selected Vehicle Summary */}
        {selectedVehicleData && (
          <View style={styles.summarySection}>
            <Text style={styles.sectionTitle}>Trip Summary</Text>
            <Card style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Vehicle:</Text>
                <Text style={styles.summaryValue}>
                  {selectedVehicleData.icon} {selectedVehicleData.name}
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Estimated Price:</Text>
                <Text style={styles.summaryValue}>{selectedVehicleData.price}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Estimated Arrival:</Text>
                <Text style={styles.summaryValue}>{selectedVehicleData.eta}</Text>
              </View>
            </Card>
          </View>
        )}

        {/* Book Button */}
        <View style={styles.bookSection}>
          <Button
            title="Book Ride"
            onPress={handleBookRide}
            size="large"
            fullWidth
            disabled={!pickupLocation || !dropoffLocation}
          />
        </View>

        {/* Features */}
        <View style={styles.featuresSection}>
          <Text style={styles.sectionTitle}>Why Choose FairFlow Rideshare?</Text>
          
          <View style={styles.featuresList}>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>⚡</Text>
              <Text style={styles.featureText}>Real-time tracking and ETA updates</Text>
            </View>
            
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>🔒</Text>
              <Text style={styles.featureText}>Verified drivers and safe rides</Text>
            </View>
            
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>💳</Text>
              <Text style={styles.featureText}>Cashless payments and receipts</Text>
            </View>
            
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>⭐</Text>
              <Text style={styles.featureText}>Rate your driver and trip experience</Text>
            </View>
          </View>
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
    backgroundColor: Colors.rideshare,
  },
  
  headerIcon: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  
  title: {
    fontSize: Typography.fontSize['3xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
    marginBottom: Spacing.sm,
  },
  
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.white,
    opacity: 0.9,
    textAlign: 'center',
  },
  
  locationSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.white,
  },
  
  sectionTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  
  locationInput: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  
  locationIcon: {
    fontSize: 20,
    marginRight: Spacing.lg,
  },
  
  locationText: {
    flex: 1,
  },
  
  locationLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  
  locationValue: {
    fontSize: Typography.fontSize.base,
    color: Colors.textPrimary,
    fontWeight: Typography.fontWeight.medium,
  },
  
  locationArrow: {
    fontSize: 18,
    color: Colors.gray400,
  },
  
  vehicleSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.backgroundSecondary,
  },
  
  vehicleCard: {
    marginBottom: Spacing.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  
  vehicleCardSelected: {
    borderColor: Colors.rideshare,
    backgroundColor: Colors.rideshare + '10',
  },
  
  vehicleContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  vehicleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  vehicleIcon: {
    fontSize: 32,
    marginRight: Spacing.lg,
  },
  
  vehicleInfo: {
    flex: 1,
  },
  
  vehicleName: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  
  vehicleDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  
  vehicleCapacity: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  
  vehicleRight: {
    alignItems: 'flex-end',
  },
  
  vehiclePrice: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.rideshare,
    marginBottom: Spacing.xs,
  },
  
  vehicleEta: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  
  selectedIndicator: {
    fontSize: 20,
    color: Colors.rideshare,
    marginTop: Spacing.xs,
  },
  
  summarySection: {
    padding: Spacing.xl,
    backgroundColor: Colors.white,
  },
  
  summaryCard: {
    backgroundColor: Colors.backgroundSecondary,
  },
  
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  
  summaryLabel: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
  },
  
  summaryValue: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
  
  bookSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.white,
  },
  
  featuresSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.backgroundSecondary,
  },
  
  featuresList: {
    marginTop: Spacing.md,
  },
  
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  
  featureIcon: {
    fontSize: 20,
    marginRight: Spacing.lg,
  },
  
  featureText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textPrimary,
    flex: 1,
  },
});

export default RideshareScreen;
