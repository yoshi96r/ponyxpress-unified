import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card } from '../../components';

const FoodMenuScreen = ({ navigation, route }) => {
  const { restaurant } = route.params || {};
  const [cart, setCart] = useState([]);

  const menuItems = [
    {
      id: 1,
      name: 'Margherita Pizza',
      description: 'Fresh tomatoes, mozzarella, basil',
      price: 14.99,
      image: '🍕',
      category: 'Pizza',
    },
    {
      id: 2,
      name: 'Pepperoni Pizza',
      description: 'Pepperoni, mozzarella, tomato sauce',
      price: 16.99,
      image: '🍕',
      category: 'Pizza',
    },
    {
      id: 3,
      name: 'Caesar Salad',
      description: 'Romaine lettuce, parmesan, croutons',
      price: 9.99,
      image: '🥗',
      category: 'Salads',
    },
  ];

  const addToCart = (item) => {
    setCart([...cart, item]);
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + item.price, 0).toFixed(2);
  };

  const handleCheckout = () => {
    navigation.navigate('Payment', {
      orderType: 'food',
      restaurant,
      cart,
      total: getTotalPrice(),
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.restaurantIcon}>{restaurant?.image}</Text>
          <Text style={styles.restaurantName}>{restaurant?.name}</Text>
          <Text style={styles.restaurantCuisine}>{restaurant?.cuisine}</Text>
        </View>

        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Menu</Text>
          
          {menuItems.map((item) => (
            <Card key={item.id} style={styles.menuItem}>
              <View style={styles.itemContent}>
                <Text style={styles.itemIcon}>{item.image}</Text>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemDescription}>{item.description}</Text>
                  <Text style={styles.itemPrice}>${item.price}</Text>
                </View>
                <Button
                  title="Add"
                  onPress={() => addToCart(item)}
                  size="small"
                />
              </View>
            </Card>
          ))}
        </View>

        {cart.length > 0 && (
          <View style={styles.cartSection}>
            <Text style={styles.cartTitle}>Cart ({cart.length} items)</Text>
            <Text style={styles.cartTotal}>Total: ${getTotalPrice()}</Text>
            <Button
              title="Proceed to Checkout"
              onPress={handleCheckout}
              size="large"
              fullWidth
            />
          </View>
        )}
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
  restaurantIcon: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  restaurantName: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
    marginBottom: Spacing.sm,
  },
  restaurantCuisine: {
    fontSize: Typography.fontSize.base,
    color: Colors.white,
    opacity: 0.9,
  },
  menuSection: {
    padding: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  menuItem: {
    marginBottom: Spacing.md,
  },
  itemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemIcon: {
    fontSize: 32,
    marginRight: Spacing.lg,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  itemDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  itemPrice: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.food,
  },
  cartSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.backgroundSecondary,
  },
  cartTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  cartTotal: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.food,
    marginBottom: Spacing.lg,
  },
});

export default FoodMenuScreen;
