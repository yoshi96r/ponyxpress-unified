import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card, Input } from '../../components';

const CourierScreen = ({ navigation }) => {
  const [packageDetails, setPackageDetails] = useState({
    size: 'medium',
    weight: '',
    description: '',
    pickupLocation: '',
    dropoffLocation: '',
  });

  const packageSizes = [
    { id: 'small', name: 'Small', description: 'Up to 5 lbs', icon: '📦', price: '$8-12' },
    { id: 'medium', name: 'Medium', description: 'Up to 20 lbs', icon: '📦', price: '$12-18' },
    { id: 'large', name: 'Large', description: 'Up to 50 lbs', icon: '📦', price: '$18-25' },
    { id: 'xl', name: 'Extra Large', description: 'Up to 100 lbs', icon: '📦', price: '$25-35' },
  ];

  const handleBookCourier = () => {
    navigation.navigate('CourierBooking', { packageDetails });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.headerIcon}>📦</Text>
          <Text style={styles.title}>Courier Service</Text>
          <Text style={styles.subtitle}>Fast and secure package delivery</Text>
        </View>

        <View style={styles.content}>
          <Text style={styles.sectionTitle}>Package Size</Text>
          {packageSizes.map((size) => (
            <Card
              key={size.id}
              style={[
                styles.sizeCard,
                packageDetails.size === size.id && styles.sizeCardSelected
              ]}
              onPress={() => setPackageDetails({...packageDetails, size: size.id})}
            >
              <View style={styles.sizeContent}>
                <Text style={styles.sizeIcon}>{size.icon}</Text>
                <View style={styles.sizeInfo}>
                  <Text style={styles.sizeName}>{size.name}</Text>
                  <Text style={styles.sizeDescription}>{size.description}</Text>
                </View>
                <Text style={styles.sizePrice}>{size.price}</Text>
              </View>
            </Card>
          ))}

          <Input
            label="Package Description"
            placeholder="What are you sending?"
            value={packageDetails.description}
            onChangeText={(value) => setPackageDetails({...packageDetails, description: value})}
            multiline
          />

          <Button
            title="Book Courier"
            onPress={handleBookCourier}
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
  header: {
    alignItems: 'center',
    padding: Spacing.xl,
    backgroundColor: Colors.courier,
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
  content: {
    padding: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  sizeCard: {
    marginBottom: Spacing.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  sizeCardSelected: {
    borderColor: Colors.courier,
  },
  sizeContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sizeIcon: {
    fontSize: 32,
    marginRight: Spacing.lg,
  },
  sizeInfo: {
    flex: 1,
  },
  sizeName: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
  },
  sizeDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  sizePrice: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.courier,
  },
});

export default CourierScreen;
