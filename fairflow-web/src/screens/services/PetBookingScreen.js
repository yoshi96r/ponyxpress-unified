import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card } from '../../components';

const PetBookingScreen = ({ navigation, route }) => {
  const { petDetails } = route.params || {};
  const [loading, setLoading] = useState(false);

  const handleConfirmBooking = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    navigation.navigate('OrderConfirmation', {
      orderType: 'pet',
      orderData: petDetails,
    });
    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <Text style={styles.title}>Confirm Pet Transport</Text>
          
          <Card>
            <Text style={styles.cardTitle}>Pet Details</Text>
            <Text>Type: {petDetails?.type}</Text>
            <Text>Name: {petDetails?.name}</Text>
            <Text>Weight: {petDetails?.weight} lbs</Text>
            {petDetails?.specialNeeds && (
              <Text>Special Needs: {petDetails.specialNeeds}</Text>
            )}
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

export default PetBookingScreen;
