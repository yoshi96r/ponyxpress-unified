import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card } from '../../components';

const BusinessBookingScreen = ({ navigation, route }) => {
  const { serviceDetails } = route.params || {};
  const [loading, setLoading] = useState(false);

  const handleConfirmBooking = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    navigation.navigate('OrderConfirmation', {
      orderType: 'business',
      orderData: serviceDetails,
    });
    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <Text style={styles.title}>Confirm Business Service</Text>
          
          <Card>
            <Text style={styles.cardTitle}>Service Details</Text>
            <Text>Type: {serviceDetails?.type}</Text>
            <Text>Volume: {serviceDetails?.volume}</Text>
            <Text>Description: {serviceDetails?.description}</Text>
          </Card>

          <Button
            title="Request Quote"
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

export default BusinessBookingScreen;
