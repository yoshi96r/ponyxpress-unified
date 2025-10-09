import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { DriverRating } from '../../components';

const RideshareRatingScreen = ({ navigation, route }) => {
  const { rideData } = route.params || {};
  const [isSubmitting, setIsSubmitting] = useState(false);

  const driverInfo = {
    id: rideData?.driverId || 'driver_123',
    name: rideData?.driverName || 'John Smith',
    avatar: rideData?.driverAvatar || 'https://via.placeholder.com/100',
    vehicle: rideData?.vehicle || 'Toyota Camry',
    licensePlate: rideData?.licensePlate || 'ABC-123',
    averageRating: rideData?.driverRating || 4.8,
    totalTrips: rideData?.driverTrips || 1247,
  };

  const handleSubmitRating = async (ratingData) => {
    try {
      setIsSubmitting(true);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      Alert.alert(
        'Thank You!',
        'Your rating has been submitted successfully.',
        [
          {
            text: 'OK',
            onPress: () => {
              // Navigate to ride history or home
              navigation.navigate('OrderHistory');
            }
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to submit rating. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkipRating = () => {
    Alert.alert(
      'Skip Rating',
      'Are you sure you want to skip rating your driver?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Skip',
          onPress: () => navigation.navigate('OrderHistory')
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Rate Your Ride</Text>
        <Text style={styles.subtitle}>
          How was your experience with {driverInfo.name}?
        </Text>
      </View>

      <DriverRating
        driverInfo={driverInfo}
        onSubmitRating={handleSubmitRating}
        onSkipRating={handleSkipRating}
        isSubmitting={isSubmitting}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: Spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
    paddingTop: Spacing.lg,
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
});

export default RideshareRatingScreen;
