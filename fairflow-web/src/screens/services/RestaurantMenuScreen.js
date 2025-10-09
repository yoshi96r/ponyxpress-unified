import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { RestaurantMenu, Button } from '../../components';

const RestaurantMenuScreen = ({ navigation, route }) => {
  const { restaurant } = route.params || {};
  const [cart, setCart] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const defaultRestaurant = {
    id: restaurant?.id || 'rest_123',
    name: restaurant?.name || 'Bella Italia',
    image: restaurant?.image || 'https://via.placeholder.com/300x200',
    rating: restaurant?.rating || 4.5,
    deliveryTime: restaurant?.deliveryTime || '25-35 min',
    deliveryFee: restaurant?.deliveryFee || 2.99,
    minimumOrder: restaurant?.minimumOrder || 15.00,
  };

  const handleAddToCart = (item) => {
    const existingItemIndex = cart.findIndex(
      cartItem => cartItem.id === item.id && 
      JSON.stringify(cartItem.customizations) === JSON.stringify(item.customizations)
    );

    if (existingItemIndex >= 0) {
      const updatedCart = [...cart];
      updatedCart[existingItemIndex].quantity += item.quantity;
      setCart(updatedCart);
    } else {
      setCart([...cart, item]);
    }

    Alert.alert('Added to Cart', `${item.name} has been added to your cart.`);
  };

  const handleCustomizeItem = (item) => {
    navigation.navigate('MenuItemCustomization', {
      item,
      restaurant: defaultRestaurant,
      onAddToCart: handleAddToCart,
    });
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (item.totalPrice || item.price * item.quantity), 0);
  };

  const getCartItemCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  };

  const handleViewCart = () => {
    if (cart.length === 0) {
      Alert.alert('Empty Cart', 'Your cart is empty. Add some items first!');
      return;
    }

    navigation.navigate('FoodCart', {
      cart,
      restaurant: defaultRestaurant,
    });
  };

  const handleGoToCheckout = () => {
    const total = getCartTotal();
    if (total < defaultRestaurant.minimumOrder) {
      Alert.alert(
        'Minimum Order',
        `Minimum order amount is $${defaultRestaurant.minimumOrder.toFixed(2)}. Add $${(defaultRestaurant.minimumOrder - total).toFixed(2)} more to continue.`
      );
      return;
    }

    navigation.navigate('FoodCheckout', {
      cart,
      restaurant: defaultRestaurant,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.restaurantName}>{defaultRestaurant.name}</Text>
        <View style={styles.restaurantInfo}>
          <Text style={styles.infoText}>⭐ {defaultRestaurant.rating}</Text>
          <Text style={styles.infoText}>🕒 {defaultRestaurant.deliveryTime}</Text>
          <Text style={styles.infoText}>🚚 ${defaultRestaurant.deliveryFee}</Text>
        </View>
        <Text style={styles.minimumOrder}>
          Minimum order: ${defaultRestaurant.minimumOrder.toFixed(2)}
        </Text>
      </View>

      <View style={styles.content}>
        <RestaurantMenu
          restaurant={defaultRestaurant}
          onAddToCart={handleAddToCart}
          onCustomizeItem={handleCustomizeItem}
          cart={cart}
        />
      </View>

      {cart.length > 0 && (
        <View style={styles.cartFooter}>
          <View style={styles.cartSummary}>
            <Text style={styles.cartText}>
              {getCartItemCount()} items • ${getCartTotal().toFixed(2)}
            </Text>
            <Text style={styles.cartSubtext}>
              {getCartTotal() < defaultRestaurant.minimumOrder && 
                `$${(defaultRestaurant.minimumOrder - getCartTotal()).toFixed(2)} more for minimum`
              }
            </Text>
          </View>
          
          <View style={styles.cartActions}>
            <Button
              title="View Cart"
              onPress={handleViewCart}
              variant="outline"
              style={styles.viewCartButton}
            />
            <Button
              title="Checkout"
              onPress={handleGoToCheckout}
              disabled={getCartTotal() < defaultRestaurant.minimumOrder}
              style={styles.checkoutButton}
            />
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  restaurantName: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  restaurantInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  infoText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  minimumOrder: {
    fontSize: Typography.fontSize.sm,
    color: Colors.warning,
    fontWeight: Typography.fontWeight.medium,
  },
  content: {
    flex: 1,
  },
  cartFooter: {
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    elevation: 8,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cartSummary: {
    marginBottom: Spacing.md,
  },
  cartText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  cartSubtext: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  cartActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  viewCartButton: {
    flex: 1,
  },
  checkoutButton: {
    flex: 2,
  },
});

export default RestaurantMenuScreen;
