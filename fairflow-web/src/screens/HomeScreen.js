import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { Colors, Typography, Spacing, ServiceTypes } from '../constants';
import { Button, ServiceCard } from '../components';

const HomeScreen = ({ navigation }) => {
  const services = [
    {
      id: ServiceTypes.RIDESHARE,
      title: 'Rideshare',
      description: 'Quick and reliable rides to your destination',
      icon: '🚗',
      color: Colors.rideshare,
      screen: 'Rideshare',
    },
    {
      id: ServiceTypes.FOOD,
      title: 'Food Delivery',
      description: 'Delicious meals delivered to your door',
      icon: '🍕',
      color: Colors.food,
      screen: 'Food',
    },
    {
      id: ServiceTypes.COURIER,
      title: 'Courier Service',
      description: 'Fast and secure package delivery',
      icon: '📦',
      color: Colors.courier,
      screen: 'Courier',
    },
    {
      id: ServiceTypes.PET,
      title: 'Pet Transport',
      description: 'Safe and comfortable pet transportation',
      icon: '🐕',
      color: Colors.pet,
      screen: 'Pet',
    },
    {
      id: ServiceTypes.BUSINESS,
      title: 'Business Logistics',
      description: 'Enterprise-grade logistics solutions',
      icon: '🚚',
      color: Colors.business,
      screen: 'Business',
    },
  ];

  const handleServicePress = (service) => {
    navigation.navigate(service.screen);
  };

  const handleViewAllServices = () => {
    navigation.navigate('Services');
  };

  const handleProfilePress = () => {
    navigation.navigate('Profile');
  };

  const handleOrderHistoryPress = () => {
    navigation.navigate('OrderHistory');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View style={styles.header}>
          <Text style={styles.welcomeText}>Welcome to</Text>
          <Text style={styles.title}>FairFlow</Text>
          <Text style={styles.subtitle}>Your all-in-one logistics platform</Text>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Button
            title="View All Services"
            onPress={handleViewAllServices}
            variant="primary"
            size="large"
            fullWidth
          />
          <View style={styles.actionRow}>
            <Button
              title="Order History"
              onPress={handleOrderHistoryPress}
              variant="outline"
              style={styles.halfButton}
            />
            <Button
              title="Profile"
              onPress={handleProfilePress}
              variant="outline"
              style={styles.halfButton}
            />
          </View>
        </View>

        {/* Services Section */}
        <View style={styles.servicesSection}>
          <Text style={styles.sectionTitle}>Our Services</Text>
          <Text style={styles.sectionSubtitle}>
            Choose from our range of logistics services
          </Text>
          
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              title={service.title}
              description={service.description}
              icon={service.icon}
              color={service.color}
              onPress={() => handleServicePress(service)}
            />
          ))}
        </View>

        {/* Features Section */}
        <View style={styles.featuresSection}>
          <Text style={styles.sectionTitle}>Why Choose FairFlow?</Text>
          
          <View style={styles.featureGrid}>
            <View style={styles.feature}>
              <Text style={styles.featureIcon}>⚡</Text>
              <Text style={styles.featureTitle}>Fast Service</Text>
              <Text style={styles.featureDescription}>
                Quick response times and efficient delivery
              </Text>
            </View>
            
            <View style={styles.feature}>
              <Text style={styles.featureIcon}>🔒</Text>
              <Text style={styles.featureTitle}>Secure</Text>
              <Text style={styles.featureDescription}>
                Your packages and data are always protected
              </Text>
            </View>
            
            <View style={styles.feature}>
              <Text style={styles.featureIcon}>💰</Text>
              <Text style={styles.featureTitle}>Affordable</Text>
              <Text style={styles.featureDescription}>
                Competitive pricing for all services
              </Text>
            </View>
            
            <View style={styles.feature}>
              <Text style={styles.featureIcon}>📱</Text>
              <Text style={styles.featureTitle}>Easy to Use</Text>
              <Text style={styles.featureDescription}>
                Simple booking process and real-time tracking
              </Text>
            </View>
          </View>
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
    padding: Spacing.xl,
    alignItems: 'center',
    backgroundColor: Colors.primary,
  },
  
  welcomeText: {
    fontSize: Typography.fontSize.lg,
    color: Colors.white,
    opacity: 0.9,
  },
  
  title: {
    fontSize: Typography.fontSize['4xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
    marginVertical: Spacing.sm,
  },
  
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.white,
    opacity: 0.9,
    textAlign: 'center',
  },
  
  quickActions: {
    padding: Spacing.xl,
    backgroundColor: Colors.white,
  },
  
  actionRow: {
    flexDirection: 'row',
    marginTop: Spacing.md,
    justifyContent: 'space-between',
  },
  
  halfButton: {
    flex: 1,
    marginHorizontal: Spacing.xs,
  },
  
  servicesSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.backgroundSecondary,
  },
  
  sectionTitle: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  
  sectionSubtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
  },
  
  featuresSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.white,
  },
  
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: Spacing.lg,
  },
  
  feature: {
    width: '48%',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  
  featureIcon: {
    fontSize: 32,
    marginBottom: Spacing.md,
  },
  
  featureTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  
  featureDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.sm,
  },
});

export default HomeScreen;
