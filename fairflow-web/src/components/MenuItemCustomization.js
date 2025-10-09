import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import { Button, Card } from './index';

const MenuItemCustomization = ({ 
  item,
  onAddToCart,
  onCancel,
  style 
}) => {
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Mock customization options - in real app, this would come from item data
  const customizationOptions = {
    sizes: [
      { id: 'small', name: 'Small', priceModifier: 0 },
      { id: 'medium', name: 'Medium', priceModifier: 2.00 },
      { id: 'large', name: 'Large', priceModifier: 4.00 },
    ],
    toppings: [
      { id: 'cheese', name: 'Extra Cheese', price: 1.50, category: 'dairy' },
      { id: 'bacon', name: 'Bacon', price: 2.00, category: 'meat' },
      { id: 'mushrooms', name: 'Mushrooms', price: 1.00, category: 'vegetable' },
      { id: 'pepperoni', name: 'Pepperoni', price: 1.75, category: 'meat' },
      { id: 'olives', name: 'Black Olives', price: 1.00, category: 'vegetable' },
      { id: 'peppers', name: 'Bell Peppers', price: 1.00, category: 'vegetable' },
      { id: 'onions', name: 'Red Onions', price: 0.75, category: 'vegetable' },
      { id: 'tomatoes', name: 'Fresh Tomatoes', price: 1.25, category: 'vegetable' },
    ],
    spiceLevel: [
      { id: 'mild', name: 'Mild', icon: '🌶️' },
      { id: 'medium', name: 'Medium', icon: '🌶️🌶️' },
      { id: 'hot', name: 'Hot', icon: '🌶️🌶️🌶️' },
      { id: 'extra-hot', name: 'Extra Hot', icon: '🌶️🌶️🌶️🌶️' },
    ],
  };

  const calculateTotalPrice = () => {
    let total = item.price;
    
    // Add size modifier
    if (selectedSize) {
      const size = customizationOptions.sizes.find(s => s.id === selectedSize);
      total += size?.priceModifier || 0;
    }
    
    // Add toppings
    selectedToppings.forEach(toppingId => {
      const topping = customizationOptions.toppings.find(t => t.id === toppingId);
      total += topping?.price || 0;
    });
    
    return total * quantity;
  };

  const formatPrice = (price) => {
    return `$${price.toFixed(2)}`;
  };

  const handleSizeSelect = (sizeId) => {
    setSelectedSize(sizeId);
  };

  const handleToppingToggle = (toppingId) => {
    setSelectedToppings(prev => {
      if (prev.includes(toppingId)) {
        return prev.filter(id => id !== toppingId);
      } else {
        return [...prev, toppingId];
      }
    });
  };

  const handleQuantityChange = (delta) => {
    const newQuantity = quantity + delta;
    if (newQuantity >= 1 && newQuantity <= 10) {
      setQuantity(newQuantity);
    }
  };

  const handleAddToCart = () => {
    if (customizationOptions.sizes.length > 0 && !selectedSize) {
      Alert.alert('Size Required', 'Please select a size for this item.');
      return;
    }

    const customizedItem = {
      ...item,
      customizations: {
        size: selectedSize,
        toppings: selectedToppings,
        specialInstructions: specialInstructions.trim(),
      },
      totalPrice: calculateTotalPrice(),
      quantity,
    };

    onAddToCart(customizedItem);
  };

  const groupToppingsByCategory = () => {
    const grouped = {};
    customizationOptions.toppings.forEach(topping => {
      if (!grouped[topping.category]) {
        grouped[topping.category] = [];
      }
      grouped[topping.category].push(topping);
    });
    return grouped;
  };

  const toppingsByCategory = groupToppingsByCategory();

  return (
    <View style={[styles.container, style]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Customize Your Order</Text>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onCancel}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Item Info */}
        <Card style={styles.itemCard}>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.itemDescription}>{item.description}</Text>
          <Text style={styles.basePrice}>Base price: {formatPrice(item.price)}</Text>
        </Card>

        {/* Size Selection */}
        {customizationOptions.sizes.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Size *</Text>
            <View style={styles.optionsGrid}>
              {customizationOptions.sizes.map((size) => (
                <TouchableOpacity
                  key={size.id}
                  style={[
                    styles.sizeOption,
                    selectedSize === size.id && styles.sizeOptionSelected
                  ]}
                  onPress={() => handleSizeSelect(size.id)}
                >
                  <Text style={[
                    styles.sizeOptionName,
                    selectedSize === size.id && styles.sizeOptionNameSelected
                  ]}>
                    {size.name}
                  </Text>
                  {size.priceModifier > 0 && (
                    <Text style={[
                      styles.sizeOptionPrice,
                      selectedSize === size.id && styles.sizeOptionPriceSelected
                    ]}>
                      +{formatPrice(size.priceModifier)}
                    </Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Toppings */}
        {Object.keys(toppingsByCategory).map((category) => (
          <View key={category} style={styles.section}>
            <Text style={styles.sectionTitle}>
              {category.charAt(0).toUpperCase() + category.slice(1)} Toppings
            </Text>
            <View style={styles.toppingsGrid}>
              {toppingsByCategory[category].map((topping) => {
                const isSelected = selectedToppings.includes(topping.id);
                
                return (
                  <TouchableOpacity
                    key={topping.id}
                    style={[
                      styles.toppingOption,
                      isSelected && styles.toppingOptionSelected
                    ]}
                    onPress={() => handleToppingToggle(topping.id)}
                  >
                    <View style={styles.toppingInfo}>
                      <Text style={[
                        styles.toppingName,
                        isSelected && styles.toppingNameSelected
                      ]}>
                        {topping.name}
                      </Text>
                      <Text style={[
                        styles.toppingPrice,
                        isSelected && styles.toppingPriceSelected
                      ]}>
                        +{formatPrice(topping.price)}
                      </Text>
                    </View>
                    {isSelected && (
                      <Text style={styles.checkmark}>✓</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}

        {/* Special Instructions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Special Instructions</Text>
          <TextInput
            style={styles.instructionsInput}
            placeholder="Any special requests or dietary restrictions..."
            placeholderTextColor={Colors.textTertiary}
            value={specialInstructions}
            onChangeText={setSpecialInstructions}
            multiline
            numberOfLines={3}
            maxLength={200}
            textAlignVertical="top"
          />
          <Text style={styles.characterCount}>
            {specialInstructions.length}/200
          </Text>
        </View>

        {/* Quantity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quantity</Text>
          <View style={styles.quantityControls}>
            <TouchableOpacity
              style={[
                styles.quantityButton,
                quantity <= 1 && styles.quantityButtonDisabled
              ]}
              onPress={() => handleQuantityChange(-1)}
              disabled={quantity <= 1}
            >
              <Text style={styles.quantityButtonText}>-</Text>
            </TouchableOpacity>
            
            <Text style={styles.quantityText}>{quantity}</Text>
            
            <TouchableOpacity
              style={[
                styles.quantityButton,
                quantity >= 10 && styles.quantityButtonDisabled
              ]}
              onPress={() => handleQuantityChange(1)}
              disabled={quantity >= 10}
            >
              <Text style={styles.quantityButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Order Summary */}
        <Card style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Order Summary</Text>
          
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Base item ({quantity}x)</Text>
            <Text style={styles.summaryValue}>
              {formatPrice(item.price * quantity)}
            </Text>
          </View>
          
          {selectedSize && (
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>
                Size: {customizationOptions.sizes.find(s => s.id === selectedSize)?.name}
              </Text>
              <Text style={styles.summaryValue}>
                +{formatPrice(customizationOptions.sizes.find(s => s.id === selectedSize)?.priceModifier * quantity)}
              </Text>
            </View>
          )}
          
          {selectedToppings.map(toppingId => {
            const topping = customizationOptions.toppings.find(t => t.id === toppingId);
            return (
              <View key={toppingId} style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>{topping.name}</Text>
                <Text style={styles.summaryValue}>
                  +{formatPrice(topping.price * quantity)}
                </Text>
              </View>
            );
          })}
          
          <View style={[styles.summaryItem, styles.totalItem]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>
              {formatPrice(calculateTotalPrice())}
            </Text>
          </View>
        </Card>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <Button
          title={`Add to Cart - ${formatPrice(calculateTotalPrice())}`}
          onPress={handleAddToCart}
          style={styles.addButton}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  itemCard: {
    margin: Spacing.lg,
    padding: Spacing.lg,
  },
  itemName: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  itemDescription: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.base,
  },
  basePrice: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.primary,
  },
  section: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  optionsGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  sizeOption: {
    flex: 1,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: Spacing.md,
    alignItems: 'center',
  },
  sizeOptionSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  sizeOptionName: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  sizeOptionNameSelected: {
    color: Colors.white,
  },
  sizeOptionPrice: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  sizeOptionPriceSelected: {
    color: Colors.white,
  },
  toppingsGrid: {
    gap: Spacing.sm,
  },
  toppingOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: Spacing.md,
  },
  toppingOptionSelected: {
    backgroundColor: Colors.primary + '20',
    borderColor: Colors.primary,
  },
  toppingInfo: {
    flex: 1,
  },
  toppingName: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  toppingNameSelected: {
    color: Colors.primary,
  },
  toppingPrice: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  toppingPriceSelected: {
    color: Colors.primary,
  },
  checkmark: {
    fontSize: 18,
    color: Colors.primary,
    fontWeight: Typography.fontWeight.bold,
  },
  instructionsInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: Spacing.md,
    fontSize: Typography.fontSize.base,
    color: Colors.textPrimary,
    backgroundColor: Colors.background,
    minHeight: 80,
  },
  characterCount: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textTertiary,
    textAlign: 'right',
    marginTop: Spacing.xs,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 8,
    padding: Spacing.sm,
  },
  quantityButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonDisabled: {
    backgroundColor: Colors.border,
  },
  quantityButtonText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
  },
  quantityText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginHorizontal: Spacing.lg,
    minWidth: 30,
    textAlign: 'center',
  },
  summaryCard: {
    margin: Spacing.lg,
    padding: Spacing.lg,
  },
  summaryTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  summaryLabel: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    flex: 1,
  },
  summaryValue: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
  totalItem: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.md,
    marginTop: Spacing.md,
  },
  totalLabel: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
  },
  totalValue: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  actions: {
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.background,
  },
  addButton: {
    width: '100%',
  },
});

export default MenuItemCustomization;
