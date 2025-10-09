import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { RideOptions, Button } from '../../components';

const RideshareOptionsScreen = ({ navigation, route }) => {
  const { pickupLocation, destination } = route.params || {};
  const [selectedOption, setSelectedOption] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSelectOption = (option) => {
    setSelectedOption(option);
  };

  const handleContinue = async () => {
    if (!selectedOption) return;

    try {
      setIsLoading(true);
      
      // Simulate API call to get ride estimate
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const rideData = {
        rideType: selectedOption.id,
        pickup: pickupLocation,
        destination: destination,
        estimatedFare: selectedOption.estimatedFare,
        estimatedTime: selectedOption.estimatedTime,
      };
      
      navigation.navigate('RideshareBooking', { rideData });
    } catch (error) {
      console.error('Error getting ride estimate:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Choose Your Ride</Text>
        <Text style={styles.subtitle}>
          Select the ride option that best fits your needs
        </Text>
      </View>

      <View style={styles.content}>
        <RideOptions
          onSelectOption={handleSelectOption}
          selectedOption={selectedOption}
          pickupLocation={pickupLocation}
          destination={destination}
        />
      </View>

      <View style={styles.footer}>
        <Button
          title="Continue"
          onPress={handleContinue}
          loading={isLoading}
          disabled={!selectedOption}
          style={styles.continueButton}
        />
        
        <Button
          title="Back"
          onPress={() => navigation.goBack()}
          variant="outline"
          style={styles.backButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    alignItems: 'center',
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
  },
  title: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.base,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  footer: {
    padding: Spacing.lg,
    paddingTop: Spacing.md,
  },
  continueButton: {
    marginBottom: Spacing.md,
  },
  backButton: {
    marginBottom: Spacing.sm,
  },
});

export default RideshareOptionsScreen;
