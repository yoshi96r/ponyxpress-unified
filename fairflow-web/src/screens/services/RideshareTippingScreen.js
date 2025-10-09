import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { TippingInterface } from '../../components';

const RideshareTippingScreen = ({ navigation, route }) => {
  const { rideData } = route.params || {};
  const [isProcessing, setIsProcessing] = useState(false);

  const rideDetails = {
    id: rideData?.id || 'ride_123',
    fare: rideData?.fare || 15.50,
    driverName: rideData?.driverName || 'John Smith',
    pickup: rideData?.pickup || '123 Main St',
    destination: rideData?.destination || '456 Oak Ave',
    distance: rideData?.distance || '3.2 miles',
    duration: rideData?.duration || '12 minutes',
  };

  const handleAddTip = async (tipData) => {
    try {
      setIsProcessing(true);
      
      // Simulate API call to process tip
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      Alert.alert(
        'Tip Added!',
        `Thank you for tipping $${tipData.tipAmount.toFixed(2)}. Your driver will receive 100% of the tip.`,
        [
          {
            text: 'Continue',
            onPress: () => {
              // Navigate to rating screen or ride history
              navigation.navigate('RideshareRating', { rideData: rideDetails });
            }
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to process tip. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSkipTip = () => {
    Alert.alert(
      'Skip Tip',
      'Are you sure you want to skip adding a tip?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Skip',
          onPress: () => navigation.navigate('RideshareRating', { rideData: rideDetails })
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Add Tip</Text>
        <Text style={styles.subtitle}>
          Show your appreciation for {rideDetails.driverName}'s service
        </Text>
      </View>

      <TippingInterface
        rideFare={rideDetails.fare}
        rideDetails={rideDetails}
        onAddTip={handleAddTip}
        onSkipTip={handleSkipTip}
        isProcessing={isProcessing}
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

export default RideshareTippingScreen;
