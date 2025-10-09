import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, Spacing } from '../constants';

const Card = ({
  children,
  style,
  onPress,
  variant = 'default',
  padding = 'medium',
  shadow = true,
  ...props
}) => {
  const getCardStyle = () => {
    const baseStyle = [styles.card];
    
    // Padding variants
    switch (padding) {
      case 'small':
        baseStyle.push(styles.cardPaddingSmall);
        break;
      case 'large':
        baseStyle.push(styles.cardPaddingLarge);
        break;
      default:
        baseStyle.push(styles.cardPaddingMedium);
    }
    
    // Variant styles
    switch (variant) {
      case 'outlined':
        baseStyle.push(styles.cardOutlined);
        break;
      case 'elevated':
        baseStyle.push(styles.cardElevated);
        break;
      default:
        baseStyle.push(styles.cardDefault);
    }
    
    // Shadow
    if (shadow) {
      baseStyle.push(styles.cardShadow);
    }
    
    return baseStyle;
  };
  
  const CardComponent = onPress ? TouchableOpacity : View;
  
  return (
    <CardComponent
      style={[...getCardStyle(), style]}
      onPress={onPress}
      activeOpacity={onPress ? 0.8 : 1}
      {...props}
    >
      {children}
    </CardComponent>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    backgroundColor: Colors.white,
  },
  
  // Padding variants
  cardPaddingSmall: {
    padding: Spacing.md,
  },
  cardPaddingMedium: {
    padding: Spacing.lg,
  },
  cardPaddingLarge: {
    padding: Spacing.xl,
  },
  
  // Variant styles
  cardDefault: {
    backgroundColor: Colors.white,
  },
  cardOutlined: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardElevated: {
    backgroundColor: Colors.white,
    elevation: 4,
  },
  
  // Shadow
  cardShadow: {
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
});

export default Card;
