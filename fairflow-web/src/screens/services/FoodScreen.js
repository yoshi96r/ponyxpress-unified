import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card, Input } from '../../components';

const FoodScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { id: 'all', name: 'All', icon: '🍽️' },
    { id: 'pizza', name: 'Pizza', icon: '🍕' },
    { id: 'burger', name: 'Burgers', icon: '🍔' },
    { id: 'asian', name: 'Asian', icon: '🍜' },
    { id: 'mexican', name: 'Mexican', icon: '🌮' },
    { id: 'dessert', name: 'Desserts', icon: '🍰' },
  ];

  const restaurants = [
    {
      id: 1,
      name: 'Mario\'s Pizza Palace',
      cuisine: 'Italian',
      rating: 4.8,
      deliveryTime: '25-35 min',
      deliveryFee: '$2.99',
      image: '🍕',
      category: 'pizza',
    },
    {
      id: 2,
      name: 'Burger Junction',
      cuisine: 'American',
      rating: 4.6,
      deliveryTime: '20-30 min',
      deliveryFee: '$1.99',
      image: '🍔',
      category: 'burger',
    },
    {
      id: 3,
      name: 'Dragon Noodle House',
      cuisine: 'Chinese',
      rating: 4.7,
      deliveryTime: '30-40 min',
      deliveryFee: '$3.49',
      image: '🍜',
      category: 'asian',
    },
    {
      id: 4,
      name: 'Taco Fiesta',
      cuisine: 'Mexican',
      rating: 4.5,
      deliveryTime: '15-25 min',
      deliveryFee: '$2.49',
      image: '🌮',
      category: 'mexican',
    },
  ];

  const filteredRestaurants = restaurants.filter(restaurant => {
    const matchesSearch = restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         restaurant.cuisine.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || restaurant.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleRestaurantPress = (restaurant) => {
    navigation.navigate('FoodMenu', { restaurant });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerIcon}>🍕</Text>
          <Text style={styles.title}>Food Delivery</Text>
          <Text style={styles.subtitle}>Delicious meals delivered to your door</Text>
        </View>

        {/* Search */}
        <View style={styles.searchSection}>
          <Input
            placeholder="Search restaurants or cuisines..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            leftIcon={<Text style={styles.searchIcon}>🔍</Text>}
          />
        </View>

        {/* Categories */}
        <View style={styles.categoriesSection}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryCard,
                  selectedCategory === category.id && styles.categoryCardActive
                ]}
                onPress={() => setSelectedCategory(category.id)}
              >
                <Text style={styles.categoryIcon}>{category.icon}</Text>
                <Text style={[
                  styles.categoryName,
                  selectedCategory === category.id && styles.categoryNameActive
                ]}>
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Restaurants */}
        <View style={styles.restaurantsSection}>
          <Text style={styles.sectionTitle}>
            {selectedCategory === 'all' ? 'All Restaurants' : 
             categories.find(c => c.id === selectedCategory)?.name + ' Restaurants'}
          </Text>
          
          {filteredRestaurants.map((restaurant) => (
            <Card
              key={restaurant.id}
              style={styles.restaurantCard}
              onPress={() => handleRestaurantPress(restaurant)}
            >
              <View style={styles.restaurantContent}>
                <View style={styles.restaurantImage}>
                  <Text style={styles.restaurantIcon}>{restaurant.image}</Text>
                </View>
                
                <View style={styles.restaurantInfo}>
                  <Text style={styles.restaurantName}>{restaurant.name}</Text>
                  <Text style={styles.restaurantCuisine}>{restaurant.cuisine}</Text>
                  
                  <View style={styles.restaurantMeta}>
                    <View style={styles.metaItem}>
                      <Text style={styles.metaIcon}>⭐</Text>
                      <Text style={styles.metaText}>{restaurant.rating}</Text>
                    </View>
                    
                    <View style={styles.metaItem}>
                      <Text style={styles.metaIcon}>🕒</Text>
                      <Text style={styles.metaText}>{restaurant.deliveryTime}</Text>
                    </View>
                    
                    <View style={styles.metaItem}>
                      <Text style={styles.metaIcon}>💰</Text>
                      <Text style={styles.metaText}>{restaurant.deliveryFee}</Text>
                    </View>
                  </View>
                </View>
                
                <Text style={styles.restaurantArrow}>→</Text>
              </View>
            </Card>
          ))}
          
          {filteredRestaurants.length === 0 && (
            <View style={styles.noResults}>
              <Text style={styles.noResultsIcon}>🔍</Text>
              <Text style={styles.noResultsTitle}>No restaurants found</Text>
              <Text style={styles.noResultsText}>
                Try adjusting your search or category filter
              </Text>
            </View>
          )}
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
    backgroundColor: Colors.food,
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
    backgroundColor: Colors.food,
    borderColor: Colors.food,
  },
  
  categoryIcon: {
    fontSize: 24,
    marginBottom: Spacing.sm,
  },
  
  categoryName: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  
  categoryNameActive: {
    color: Colors.white,
  },
  
  restaurantsSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.white,
  },
  
  restaurantCard: {
    marginBottom: Spacing.lg,
  },
  
  restaurantContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  restaurantImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
  },
  
  restaurantIcon: {
    fontSize: 32,
  },
  
  restaurantInfo: {
    flex: 1,
  },
  
  restaurantName: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  
  restaurantCuisine: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  
  restaurantMeta: {
    flexDirection: 'row',
  },
  
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: Spacing.lg,
  },
  
  metaIcon: {
    fontSize: 12,
    marginRight: Spacing.xs,
  },
  
  metaText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  
  restaurantArrow: {
    fontSize: 18,
    color: Colors.gray400,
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
});

export default FoodScreen;
