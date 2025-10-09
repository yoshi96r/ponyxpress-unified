import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { Colors, Typography, Spacing, ServiceTypes } from '../constants';
import { ServiceCard, Input } from '../components';

const ServicesScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const services = [
    {
      id: ServiceTypes.RIDESHARE,
      title: 'Rideshare',
      description: 'Quick and reliable rides to your destination',
      icon: '🚗',
      color: Colors.rideshare,
      screen: 'Rideshare',
      category: 'transport',
      features: ['Real-time tracking', 'Multiple vehicle types', 'Instant booking'],
    },
    {
      id: ServiceTypes.FOOD,
      title: 'Food Delivery',
      description: 'Delicious meals delivered to your door',
      icon: '🍕',
      color: Colors.food,
      screen: 'Food',
      category: 'delivery',
      features: ['Wide restaurant selection', 'Hot delivery', 'Order tracking'],
    },
    {
      id: ServiceTypes.COURIER,
      title: 'Courier Service',
      description: 'Fast and secure package delivery',
      icon: '📦',
      color: Colors.courier,
      screen: 'Courier',
      category: 'delivery',
      features: ['Same-day delivery', 'Package insurance', 'Proof of delivery'],
    },
    {
      id: ServiceTypes.PET,
      title: 'Pet Transport',
      description: 'Safe and comfortable pet transportation',
      icon: '🐕',
      color: Colors.pet,
      screen: 'Pet',
      category: 'transport',
      features: ['Pet-friendly vehicles', 'Trained drivers', 'Special care'],
    },
    {
      id: ServiceTypes.BUSINESS,
      title: 'Business Logistics',
      description: 'Enterprise-grade logistics solutions',
      icon: '🚚',
      color: Colors.business,
      screen: 'Business',
      category: 'business',
      features: ['Bulk shipping', 'Fleet management', 'Route optimization'],
    },
  ];

  const categories = [
    { id: 'all', title: 'All Services', icon: '🏠' },
    { id: 'transport', title: 'Transport', icon: '🚗' },
    { id: 'delivery', title: 'Delivery', icon: '📦' },
    { id: 'business', title: 'Business', icon: '🏢' },
  ];

  const filteredServices = services.filter(service => {
    const matchesSearch = service.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         service.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || service.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleServicePress = (service) => {
    navigation.navigate(service.screen);
  };

  const handleCategoryPress = (categoryId) => {
    setSelectedCategory(categoryId);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Our Services</Text>
          <Text style={styles.subtitle}>
            Choose from our comprehensive range of logistics services
          </Text>
        </View>

        {/* Search */}
        <View style={styles.searchSection}>
          <Input
            placeholder="Search services..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            leftIcon={<Text style={styles.searchIcon}>🔍</Text>}
          />
        </View>

        {/* Categories */}
        <View style={styles.categoriesSection}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.categoriesScroll}
          >
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryCard,
                  selectedCategory === category.id && styles.categoryCardActive
                ]}
                onPress={() => handleCategoryPress(category.id)}
              >
                <Text style={styles.categoryIcon}>{category.icon}</Text>
                <Text style={[
                  styles.categoryTitle,
                  selectedCategory === category.id && styles.categoryTitleActive
                ]}>
                  {category.title}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Services */}
        <View style={styles.servicesSection}>
          <Text style={styles.sectionTitle}>
            {selectedCategory === 'all' ? 'All Services' : 
             categories.find(c => c.id === selectedCategory)?.title + ' Services'}
          </Text>
          
          {filteredServices.length > 0 ? (
            filteredServices.map((service) => (
              <ServiceCard
                key={service.id}
                title={service.title}
                description={service.description}
                icon={service.icon}
                color={service.color}
                onPress={() => handleServicePress(service)}
              />
            ))
          ) : (
            <View style={styles.noResults}>
              <Text style={styles.noResultsIcon}>🔍</Text>
              <Text style={styles.noResultsTitle}>No services found</Text>
              <Text style={styles.noResultsText}>
                Try adjusting your search or category filter
              </Text>
            </View>
          )}
        </View>

        {/* Service Features */}
        <View style={styles.featuresSection}>
          <Text style={styles.sectionTitle}>Service Features</Text>
          
          <View style={styles.featuresList}>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>⚡</Text>
              <Text style={styles.featureText}>Real-time tracking for all services</Text>
            </View>
            
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>🔒</Text>
              <Text style={styles.featureText}>Secure and insured deliveries</Text>
            </View>
            
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>💳</Text>
              <Text style={styles.featureText}>Multiple payment options</Text>
            </View>
            
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>📞</Text>
              <Text style={styles.featureText}>24/7 customer support</Text>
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
    backgroundColor: Colors.primary,
    alignItems: 'center',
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
  
  searchSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.white,
  },
  
  searchIcon: {
    fontSize: 16,
  },
  
  categoriesSection: {
    paddingVertical: Spacing.lg,
    backgroundColor: Colors.backgroundSecondary,
  },
  
  sectionTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.xl,
  },
  
  categoriesScroll: {
    paddingLeft: Spacing.xl,
  },
  
  categoryCard: {
    alignItems: 'center',
    padding: Spacing.lg,
    marginRight: Spacing.md,
    backgroundColor: Colors.white,
    borderRadius: 12,
    minWidth: 80,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  
  categoryCardActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  
  categoryIcon: {
    fontSize: 24,
    marginBottom: Spacing.sm,
  },
  
  categoryTitle: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  
  categoryTitleActive: {
    color: Colors.white,
  },
  
  servicesSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.white,
  },
  
  noResults: {
    alignItems: 'center',
    padding: Spacing['4xl'],
  },
  
  noResultsIcon: {
    fontSize: 48,
    marginBottom: Spacing.lg,
  },
  
  noResultsTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  
  noResultsText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  
  featuresSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.backgroundSecondary,
  },
  
  featuresList: {
    marginTop: Spacing.md,
  },
  
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  
  featureIcon: {
    fontSize: 20,
    marginRight: Spacing.lg,
  },
  
  featureText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textPrimary,
    flex: 1,
  },
});

export default ServicesScreen;
