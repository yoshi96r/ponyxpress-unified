import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { ScheduledRide } from '../../components';

const ScheduledRideScreen = ({ navigation, route }) => {
  const { rideDetails } = route.params || {};
  const [isBooking, setIsBooking] = useState(false);

  const defaultRideDetails = {
    pickup: rideDetails?.pickup || '123 Main St, San Francisco, CA',
    destination: rideDetails?.destination || '456 Oak Ave, San Francisco, CA',
    rideType: rideDetails?.rideType || 'solo',
    estimatedFare: rideDetails?.estimatedFare || 15.50,
    estimatedDuration: rideDetails?.estimatedDuration || 12,
    distance: rideDetails?.distance || '3.2 miles',
  };

  const handleScheduleRide = async (scheduledRideData) => {
    try {
      setIsBooking(true);
      
      // Simulate API call to schedule ride
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const bookingData = {
        ...scheduledRideData,
        bookingId: `booking_${Date.now()}`,
        status: 'scheduled',
        createdAt: new Date().toISOString(),
      };
      
      Alert.alert(
        'Ride Scheduled!',
        `Your ride has been scheduled for ${new Date(scheduledRideData.scheduledDateTime).toLocaleString()}. You'll receive a confirmation and reminder notifications.`,
        [
          {
            text: 'View Details',
            onPress: () => navigation.navigate('OrderDetails', { 
              orderId: bookingData.bookingId,
              orderType: 'rideshare'
            })
          },
          {
            text: 'OK',
            onPress: () => navigation.navigate('Home')
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to schedule ride. Please try again.');
    } finally {
      setIsBooking(false);
    }
  };

  const handleBookNow = () => {
    navigation.navigate('RideshareBooking', { 
      rideData: defaultRideDetails,
      immediate: true 
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Schedule Your Ride</Text>
        <Text style={styles.subtitle}>
          Book your ride in advance for guaranteed availability
        </Text>
      </View>

      <View style={styles.content}>
        <ScheduledRide
          rideDetails={defaultRideDetails}
          onScheduleRide={handleScheduleRide}
          onBookNow={handleBookNow}
          isBooking={isBooking}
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
});

export default ScheduledRideScreen;
