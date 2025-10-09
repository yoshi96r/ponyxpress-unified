import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import Card from './Card';

const ServiceCard = ({
  title,
  description,
  icon,
  color,
  onPress,
  style,
  ...props
}) => {
  return (
    <Card
      style={[styles.container, style]}
      onPress={onPress}
      shadow={true}
      {...props}
    >
      <View style={styles.content}>
        <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
          <Text style={[styles.icon, { color }]}>{icon}</Text>
        </View>
        
        <View style={styles.textContainer}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
        </View>
        
        <View style={styles.arrowContainer}>
          <Text style={styles.arrow}>→</Text>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.sm,
  },
  
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
  },
  
  icon: {
    fontSize: 24,
  },
  
  textContainer: {
    flex: 1,
  },
  
  title: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  
  description: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.sm,
  },
  
  arrowContainer: {
    marginLeft: Spacing.md,
  },
  
  arrow: {
    fontSize: 20,
    color: Colors.gray400,
  },
});

export default ServiceCard;
