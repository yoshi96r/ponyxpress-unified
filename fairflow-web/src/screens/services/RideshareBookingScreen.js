import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card, Input } from '../../components';

const RideshareBookingScreen = ({ navigation, route }) => {
  const { vehicleType, pickupLocation, dropoffLocation } = route.params || {};
  const [passengerCount, setPassengerCount] = useState('1');
  const [specialRequests, setSpecialRequests] = useState('');
  const [loading, setLoading] = useState(false);

  const handleConfirmBooking = async () => {
    setLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      navigation.navigate('OrderConfirmation', {
        orderType: 'rideshare',
        orderData: {
          vehicleType,
          pickupLocation,
          dropoffLocation,
          passengerCount,
          specialRequests,
          estimatedPrice: '$12.50',
          estimatedArrival: '5 min',
        },
      });
    } catch (error) {
      Alert.alert('Booking Failed', 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.title}>Confirm Your Ride</Text>
          
          <Card style={styles.tripCard}>
            <Text style={styles.cardTitle}>Trip Details</Text>
            <View style={styles.tripDetail}>
              <Text style={styles.label}>From:</Text>
              <Text style={styles.value}>{pickupLocation}</Text>
            </View>
            <View style={styles.tripDetail}>
              <Text style={styles.label}>To:</Text>
              <Text style={styles.value}>{dropoffLocation}</Text>
            </View>
            <View style={styles.tripDetail}>
              <Text style={styles.label}>Vehicle:</Text>
              <Text style={styles.value}>{vehicleType}</Text>
            </View>
          </Card>

          <Input
            label="Number of Passengers"
            placeholder="1"
            value={passengerCount}
            onChangeText={setPassengerCount}
            keyboardType="numeric"
          />

          <Input
            label="Special Requests (Optional)"
            placeholder="Any special requirements..."
            value={specialRequests}
            onChangeText={setSpecialRequests}
            multiline
            numberOfLines={3}
          />

          <Button
            title="Confirm Booking"
            onPress={handleConfirmBooking}
            loading={loading}
            size="large"
            fullWidth
          />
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
  content: {
    padding: Spacing.xl,
  },
  title: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xl,
    textAlign: 'center',
  },
  tripCard: {
    marginBottom: Spacing.xl,
  },
  cardTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  tripDetail: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
  },
  label: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    width: 80,
  },
  value: {
    fontSize: Typography.fontSize.base,
    color: Colors.textPrimary,
    flex: 1,
    fontWeight: Typography.fontWeight.medium,
  },
});

export default RideshareBookingScreen;
