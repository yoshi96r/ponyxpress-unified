import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card, Input } from '../../components';
import apiClient from '../../services/apiClient';
import websocketService from '../../services/websocketService';

const CourierBookingScreen = ({ navigation, route }) => {
  const { packageDetails } = route.params || {};
  const [loading, setLoading] = useState(false);

  const handleConfirmBooking = async () => {
    setLoading(true);

    try {
      // Create package using real API
      const packageData = {
        description: packageDetails?.description || 'Package delivery',
        weight: packageDetails?.weight || 1.0,
        dimensions: {
          length: packageDetails?.length || 10,
          width: packageDetails?.width || 10,
          height: packageDetails?.height || 10
        },
        origin_address: packageDetails?.pickupAddress || 'Pickup location',
        destination_address: packageDetails?.deliveryAddress || 'Delivery location',
        service_type: 'standard',
        special_instructions: packageDetails?.instructions || '',
        declared_value: packageDetails?.value || 0
      };

      const response = await apiClient.createPackage(packageData);

      // Subscribe to package tracking updates
      if (response.package?.tracking_number) {
        websocketService.subscribeToPackage(response.package.tracking_number);
      }

      navigation.navigate('OrderConfirmation', {
        orderType: 'courier',
        orderData: {
          ...packageDetails,
          trackingNumber: response.package?.tracking_number,
          packageId: response.package?.id
        },
      });
    } catch (error) {
      console.error('Package creation failed:', error);
      Alert.alert(
        'Booking Failed',
        error.message || 'Failed to create package. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <Text style={styles.title}>Confirm Courier Booking</Text>
          
          <Card>
            <Text style={styles.cardTitle}>Package Details</Text>
            <Text>Size: {packageDetails?.size}</Text>
            <Text>Description: {packageDetails?.description}</Text>
          </Card>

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
  cardTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
});

export default CourierBookingScreen;
