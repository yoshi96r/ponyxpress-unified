import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card, Input } from '../../components';

const PetScreen = ({ navigation }) => {
  const [petDetails, setPetDetails] = useState({
    type: 'dog',
    name: '',
    weight: '',
    specialNeeds: '',
  });

  const petTypes = [
    { id: 'dog', name: 'Dog', icon: '🐕', description: 'Friendly canine transport' },
    { id: 'cat', name: 'Cat', icon: '🐱', description: 'Comfortable feline travel' },
    { id: 'bird', name: 'Bird', icon: '🐦', description: 'Safe avian transportation' },
    { id: 'other', name: 'Other', icon: '🐾', description: 'Other small pets' },
  ];

  const handleBookTransport = () => {
    navigation.navigate('PetBooking', { petDetails });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.headerIcon}>🐕</Text>
          <Text style={styles.title}>Pet Transport</Text>
          <Text style={styles.subtitle}>Safe and comfortable pet transportation</Text>
        </View>

        <View style={styles.content}>
          <Text style={styles.sectionTitle}>Pet Type</Text>
          {petTypes.map((type) => (
            <Card
              key={type.id}
              style={[
                styles.typeCard,
                petDetails.type === type.id && styles.typeCardSelected
              ]}
              onPress={() => setPetDetails({...petDetails, type: type.id})}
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
            label="Pet Name"
            placeholder="Your pet's name"
            value={petDetails.name}
            onChangeText={(value) => setPetDetails({...petDetails, name: value})}
          />

          <Input
            label="Pet Weight (lbs)"
            placeholder="Approximate weight"
            value={petDetails.weight}
            onChangeText={(value) => setPetDetails({...petDetails, weight: value})}
            keyboardType="numeric"
          />

          <Input
            label="Special Needs (Optional)"
            placeholder="Any special requirements..."
            value={petDetails.specialNeeds}
            onChangeText={(value) => setPetDetails({...petDetails, specialNeeds: value})}
            multiline
          />

          <Button
            title="Book Pet Transport"
            onPress={handleBookTransport}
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
    backgroundColor: Colors.pet,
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
    borderColor: Colors.pet,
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

export default PetScreen;
