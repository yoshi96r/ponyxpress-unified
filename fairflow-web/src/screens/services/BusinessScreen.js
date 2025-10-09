import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card, Input } from '../../components';

const BusinessScreen = ({ navigation }) => {
  const [serviceDetails, setServiceDetails] = useState({
    type: 'same_day',
    volume: '',
    description: '',
  });

  const serviceTypes = [
    { id: 'same_day', name: 'Same Day', icon: '⚡', description: 'Urgent delivery within 24 hours' },
    { id: 'next_day', name: 'Next Day', icon: '📅', description: 'Delivery by next business day' },
    { id: 'scheduled', name: 'Scheduled', icon: '🗓️', description: 'Plan delivery for specific date' },
    { id: 'bulk', name: 'Bulk Shipping', icon: '📦', description: 'Large volume shipments' },
    { id: 'freight', name: 'Freight', icon: '🚚', description: 'Heavy cargo and freight' },
  ];

  const handleBookService = () => {
    navigation.navigate('BusinessBooking', { serviceDetails });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.headerIcon}>🚚</Text>
          <Text style={styles.title}>Business Logistics</Text>
          <Text style={styles.subtitle}>Enterprise-grade logistics solutions</Text>
        </View>

        <View style={styles.content}>
          <Text style={styles.sectionTitle}>Service Type</Text>
          {serviceTypes.map((type) => (
            <Card
              key={type.id}
              style={[
                styles.typeCard,
                serviceDetails.type === type.id && styles.typeCardSelected
              ]}
              onPress={() => setServiceDetails({...serviceDetails, type: type.id})}
            >
              <View style={styles.typeContent}>
                <Text style={styles.typeIcon}>{type.icon}</Text>
                <View style={styles.typeInfo}>
                  <Text style={styles.typeName}>{type.name}</Text>
                  <Text style={styles.typeDescription}>{type.description}</Text>
                </View>
              </View>
            </Card>
          ))}

          <Input
            label="Shipment Volume"
            placeholder="Number of packages/pallets"
            value={serviceDetails.volume}
            onChangeText={(value) => setServiceDetails({...serviceDetails, volume: value})}
            keyboardType="numeric"
          />

          <Input
            label="Service Description"
            placeholder="Describe your logistics needs..."
            value={serviceDetails.description}
            onChangeText={(value) => setServiceDetails({...serviceDetails, description: value})}
            multiline
          />

          <Button
            title="Request Quote"
            onPress={handleBookService}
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
    backgroundColor: Colors.business,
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
  typeCard: {
    marginBottom: Spacing.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  typeCardSelected: {
    borderColor: Colors.business,
  },
  typeContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeIcon: {
    fontSize: 32,
    marginRight: Spacing.lg,
  },
  typeInfo: {
    flex: 1,
  },
  typeName: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
  },
  typeDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
});

export default BusinessScreen;
