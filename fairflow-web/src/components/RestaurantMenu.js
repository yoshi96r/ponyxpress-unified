import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import { Card, LoadingSpinner } from './index';

const RestaurantMenu = ({ 
  restaurant,
  onItemSelect,
  onAddToCart,
  cartItems = [],
  style 
}) => {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [menuData, setMenuData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Mock menu data - in real app, this would come from API
  const mockMenuData = {
    categories: [
      {
        id: 'appetizers',
        name: 'Appetizers',
        description: 'Start your meal right',
        items: [
          {
            id: 'app1',
            name: 'Buffalo Wings',
            description: 'Crispy wings tossed in buffalo sauce',
            price: 12.99,
            image: 'https://via.placeholder.com/150x100',
            dietary: ['gluten-free'],
            popular: true,
          },
          {
            id: 'app2',
            name: 'Mozzarella Sticks',
            description: 'Golden fried mozzarella with marinara',
            price: 8.99,
            image: 'https://via.placeholder.com/150x100',
            dietary: ['vegetarian'],
          },
        ],
      },
      {
        id: 'mains',
        name: 'Main Courses',
        description: 'Hearty and satisfying',
        items: [
          {
            id: 'main1',
            name: 'Grilled Salmon',
            description: 'Fresh Atlantic salmon with seasonal vegetables',
            price: 24.99,
            image: 'https://via.placeholder.com/150x100',
            dietary: ['gluten-free', 'healthy'],
            popular: true,
          },
          {
            id: 'main2',
            name: 'Chicken Parmesan',
            description: 'Breaded chicken breast with marinara and mozzarella',
            price: 19.99,
            image: 'https://via.placeholder.com/150x100',
            dietary: [],
          },
          {
            id: 'main3',
            name: 'Veggie Burger',
            description: 'House-made patty with avocado and sprouts',
            price: 16.99,
            image: 'https://via.placeholder.com/150x100',
            dietary: ['vegetarian', 'vegan'],
          },
        ],
      },
      {
        id: 'desserts',
        name: 'Desserts',
        description: 'Sweet endings',
        items: [
          {
            id: 'dess1',
            name: 'Chocolate Cake',
            description: 'Rich chocolate cake with vanilla ice cream',
            price: 7.99,
            image: 'https://via.placeholder.com/150x100',
            dietary: ['vegetarian'],
          },
        ],
      },
    ],
  };

  useEffect(() => {
    loadMenu();
  }, [restaurant]);

  const loadMenu = async () => {
    try {
      setIsLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setMenuData(mockMenuData);
      setSelectedCategory(mockMenuData.categories[0]?.id);
    } catch (error) {
      console.error('Load menu error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getItemQuantityInCart = (itemId) => {
    const cartItem = cartItems.find(item => item.id === itemId);
    return cartItem ? cartItem.quantity : 0;
  };

  const formatPrice = (price) => {
    return `$${price.toFixed(2)}`;
  };

  const getDietaryBadgeColor = (dietary) => {
    switch (dietary) {
      case 'vegetarian': return Colors.success;
      case 'vegan': return '#8BC34A';
      case 'gluten-free': return '#FF9800';
      case 'healthy': return '#2196F3';
      default: return Colors.textSecondary;
    }
  };

  const CategoryTabs = () => {
    if (!menuData) return null;

    return (
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.categoryTabs}
      >
        {menuData.categories.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.categoryTab,
              selectedCategory === category.id && styles.categoryTabSelected
            ]}
            onPress={() => setSelectedCategory(category.id)}
          >
            <Text style={[
              styles.categoryTabText,
              selectedCategory === category.id && styles.categoryTabTextSelected
            ]}>
              {category.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  const MenuItem = ({ item }) => {
    const quantity = getItemQuantityInCart(item.id);

    return (
      <Card style={styles.menuItem}>
        <TouchableOpacity
          style={styles.menuItemContent}
          onPress={() => onItemSelect && onItemSelect(item)}
          activeOpacity={0.7}
        >
          <View style={styles.menuItemInfo}>
            <View style={styles.menuItemHeader}>
              <Text style={styles.menuItemName}>{item.name}</Text>
              {item.popular && (
                <View style={styles.popularBadge}>
                  <Text style={styles.popularBadgeText}>Popular</Text>
                </View>
              )}
            </View>
            
            <Text style={styles.menuItemDescription}>
              {item.description}
            </Text>
            
            <View style={styles.menuItemFooter}>
              <Text style={styles.menuItemPrice}>
                {formatPrice(item.price)}
              </Text>
              
              {item.dietary && item.dietary.length > 0 && (
                <View style={styles.dietaryBadges}>
                  {item.dietary.map((dietary) => (
                    <View 
                      key={dietary}
                      style={[
                        styles.dietaryBadge,
                        { backgroundColor: getDietaryBadgeColor(dietary) + '20' }
                      ]}
                    >
                      <Text style={[
                        styles.dietaryBadgeText,
                        { color: getDietaryBadgeColor(dietary) }
                      ]}>
                        {dietary}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>
          
          {item.image && (
            <Image 
              source={{ uri: item.image }}
              style={styles.menuItemImage}
              resizeMode="cover"
            />
          )}
        </TouchableOpacity>
        
        <View style={styles.menuItemActions}>
          {quantity > 0 ? (
            <View style={styles.quantityControls}>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => onAddToCart && onAddToCart(item, -1)}
              >
                <Text style={styles.quantityButtonText}>-</Text>
              </TouchableOpacity>
              
              <Text style={styles.quantityText}>{quantity}</Text>
              
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => onAddToCart && onAddToCart(item, 1)}
              >
                <Text style={styles.quantityButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => onAddToCart && onAddToCart(item, 1)}
            >
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
          )}
        </View>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer, style]}>
        <LoadingSpinner size="large" />
        <Text style={styles.loadingText}>Loading menu...</Text>
      </View>
    );
  }

  if (!menuData) {
    return (
      <View style={[styles.container, styles.errorContainer, style]}>
        <Text style={styles.errorText}>Failed to load menu</Text>
      </View>
    );
  }

  const selectedCategoryData = menuData.categories.find(
    cat => cat.id === selectedCategory
  );

  return (
    <View style={[styles.container, style]}>
      {/* Restaurant Header */}
      <View style={styles.restaurantHeader}>
        <Text style={styles.restaurantName}>{restaurant?.name}</Text>
        <Text style={styles.restaurantInfo}>
          {restaurant?.cuisine} • {restaurant?.rating}⭐ • {restaurant?.deliveryTime}
        </Text>
      </View>

      {/* Category Tabs */}
      <CategoryTabs />

      {/* Menu Items */}
      <ScrollView 
        style={styles.menuList}
        showsVerticalScrollIndicator={false}
      >
        {selectedCategoryData && (
          <View style={styles.categorySection}>
            <Text style={styles.categoryTitle}>
              {selectedCategoryData.name}
            </Text>
            <Text style={styles.categoryDescription}>
              {selectedCategoryData.description}
            </Text>
            
            {selectedCategoryData.items.map((item) => (
              <MenuItem key={item.id} item={item} />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  loadingText: {
    marginTop: Spacing.lg,
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
  },
  errorContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  errorText: {
    fontSize: Typography.fontSize.base,
    color: Colors.error,
  },
  restaurantHeader: {
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  restaurantName: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  restaurantInfo: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
  },
  categoryTabs: {
    backgroundColor: Colors.backgroundSecondary,
    paddingVertical: Spacing.md,
  },
  categoryTab: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    marginHorizontal: Spacing.xs,
    borderRadius: 20,
    backgroundColor: Colors.background,
  },
  categoryTabSelected: {
    backgroundColor: Colors.primary,
  },
  categoryTabText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
  categoryTabTextSelected: {
    color: Colors.white,
  },
  menuList: {
    flex: 1,
  },
  categorySection: {
    padding: Spacing.lg,
  },
  categoryTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  categoryDescription: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  menuItem: {
    marginBottom: Spacing.md,
    padding: Spacing.lg,
  },
  menuItemContent: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
  },
  menuItemInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  menuItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  menuItemName: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    flex: 1,
  },
  popularBadge: {
    backgroundColor: Colors.warning + '20',
    borderRadius: 12,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  popularBadgeText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.warning,
  },
  menuItemDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.sm,
  },
  menuItemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuItemPrice: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  dietaryBadges: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  dietaryBadge: {
    borderRadius: 8,
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
  },
  dietaryBadgeText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.medium,
  },
  menuItemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  menuItemActions: {
    alignItems: 'flex-end',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 20,
    paddingHorizontal: Spacing.sm,
  },
  quantityButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
  },
  quantityText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.white,
    marginHorizontal: Spacing.md,
    minWidth: 20,
    textAlign: 'center',
  },
  addButton: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  addButtonText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.white,
  },
});

export default RestaurantMenu;
