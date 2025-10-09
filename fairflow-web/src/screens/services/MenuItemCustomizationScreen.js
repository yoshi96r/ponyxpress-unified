import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { MenuItemCustomization } from '../../components';

const MenuItemCustomizationScreen = ({ navigation, route }) => {
  const { item, restaurant, onAddToCart } = route.params || {};
  const [isAdding, setIsAdding] = useState(false);

  const defaultItem = {
    id: item?.id || 'item_123',
    name: item?.name || 'Margherita Pizza',
    description: item?.description || 'Fresh mozzarella, tomato sauce, and basil',
    price: item?.price || 14.99,
    image: item?.image || 'https://via.placeholder.com/300x200',
    dietary: item?.dietary || ['vegetarian'],
    popular: item?.popular || false,
  };

  const handleAddToCart = async (customizedItem) => {
    try {
      setIsAdding(true);
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Call the parent's onAddToCart function
      if (onAddToCart) {
        onAddToCart(customizedItem);
      }
      
      // Navigate back to menu
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to add item to cart. Please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Customize Your Order</Text>
        <Text style={styles.subtitle}>
          Make it exactly how you like it
        </Text>
      </View>

      <View style={styles.content}>
        <MenuItemCustomization
          item={defaultItem}
          restaurant={restaurant}
          onAddToCart={handleAddToCart}
          onCancel={handleCancel}
          isAdding={isAdding}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
});

export default MenuItemCustomizationScreen;
