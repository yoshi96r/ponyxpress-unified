import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import { Card } from './index';

const RideOptions = ({ 
  onOptionSelect,
  selectedOption,
  estimatedFares,
  style 
}) => {
  const [selectedRideType, setSelectedRideType] = useState(selectedOption || 'solo');

  const rideOptions = [
    {
      id: 'solo',
      name: 'Solo Ride',
      description: 'Private ride, just for you',
      icon: '🚗',
      features: ['Private vehicle', 'Direct route', 'No stops'],
      estimatedTime: '5-8 min',
      savings: null,
    },
    {
      id: 'shared',
      name: 'Shared Ride',
      description: 'Share with other passengers',
      icon: '👥',
      features: ['Shared vehicle', 'Multiple stops', 'Eco-friendly'],
      estimatedTime: '8-15 min',
      savings: '20-40%',
    },
    {
      id: 'premium',
      name: 'Premium',
      description: 'Luxury vehicle with premium service',
      icon: '✨',
      features: ['Luxury vehicle', 'Premium amenities', 'Professional driver'],
      estimatedTime: '5-8 min',
      savings: null,
    },
    {
      id: 'xl',
      name: 'XL',
      description: 'Larger vehicle for groups',
      icon: '🚐',
      features: ['6+ seats', 'Extra luggage space', 'Group friendly'],
      estimatedTime: '6-10 min',
      savings: null,
    },
  ];

  const handleOptionSelect = (option) => {
    setSelectedRideType(option.id);
    if (onOptionSelect) {
      onOptionSelect(option);
    }
  };

  const getFareForOption = (optionId) => {
    return estimatedFares?.[optionId] || 0;
  };

  const formatCurrency = (amount) => {
    return `$${amount.toFixed(2)}`;
  };

  const calculateSavings = (baseAmount, savingsPercent) => {
    if (!savingsPercent) return 0;
    const percent = parseInt(savingsPercent.split('-')[0]) / 100;
    return baseAmount * percent;
  };

  const RideOptionCard = ({ option }) => {
    const isSelected = selectedRideType === option.id;
    const fare = getFareForOption(option.id);
    const baseFare = getFareForOption('solo');
    const savings = option.savings ? calculateSavings(baseFare, option.savings) : 0;

    return (
      <TouchableOpacity
        style={[
          styles.optionCard,
          isSelected && styles.optionCardSelected
        ]}
        onPress={() => handleOptionSelect(option)}
        activeOpacity={0.7}
      >
        <View style={styles.optionHeader}>
          <View style={styles.optionIcon}>
            <Text style={styles.optionIconText}>{option.icon}</Text>
          </View>
          <View style={styles.optionInfo}>
            <Text style={[
              styles.optionName,
              isSelected && styles.optionNameSelected
            ]}>
              {option.name}
            </Text>
            <Text style={styles.optionDescription}>
              {option.description}
            </Text>
          </View>
          <View style={styles.optionPricing}>
            <Text style={[
              styles.optionPrice,
              isSelected && styles.optionPriceSelected
            ]}>
              {fare > 0 ? formatCurrency(fare) : 'Calculating...'}
            </Text>
            {savings > 0 && (
              <Text style={styles.savingsText}>
                Save {formatCurrency(savings)}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.optionDetails}>
          <View style={styles.estimatedTime}>
            <Text style={styles.timeIcon}>⏱️</Text>
            <Text style={styles.timeText}>{option.estimatedTime}</Text>
          </View>
          
          {option.savings && (
            <View style={styles.savingsBadge}>
              <Text style={styles.savingsBadgeText}>
                {option.savings} cheaper
              </Text>
            </View>
          )}
        </View>

        <View style={styles.optionFeatures}>
          {option.features.map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <Text style={styles.featureBullet}>•</Text>
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>

        {isSelected && (
          <View style={styles.selectedIndicator}>
            <Text style={styles.selectedIndicatorText}>✓ Selected</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <Text style={styles.title}>Choose your ride</Text>
        <Text style={styles.subtitle}>
          Select the option that works best for you
        </Text>
      </View>

      <ScrollView 
        style={styles.optionsList}
        showsVerticalScrollIndicator={false}
      >
        {rideOptions.map((option) => (
          <RideOptionCard key={option.id} option={option} />
        ))}
      </ScrollView>

      {/* Additional Info */}
      <View style={styles.additionalInfo}>
        <View style={styles.infoItem}>
          <Text style={styles.infoIcon}>💡</Text>
          <Text style={styles.infoText}>
            Shared rides help reduce traffic and emissions
          </Text>
        </View>
        <View style={styles.infoItem}>
          <Text style={styles.infoIcon}>🔒</Text>
          <Text style={styles.infoText}>
            All rides include insurance coverage and safety features
          </Text>
        </View>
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
    padding: Spacing.lg,
    alignItems: 'center',
  },
  title: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  optionsList: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  optionCard: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  optionCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  optionIconText: {
    fontSize: 20,
  },
  optionInfo: {
    flex: 1,
  },
  optionName: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  optionNameSelected: {
    color: Colors.primary,
  },
  optionDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  optionPricing: {
    alignItems: 'flex-end',
  },
  optionPrice: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  optionPriceSelected: {
    color: Colors.primary,
  },
  savingsText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.success,
    marginTop: Spacing.xs,
  },
  optionDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  estimatedTime: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeIcon: {
    fontSize: 14,
    marginRight: Spacing.xs,
  },
  timeText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  savingsBadge: {
    backgroundColor: Colors.success + '20',
    borderRadius: 12,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  savingsBadgeText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.success,
    fontWeight: Typography.fontWeight.medium,
  },
  optionFeatures: {
    marginBottom: Spacing.sm,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  featureBullet: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginRight: Spacing.sm,
  },
  featureText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  selectedIndicator: {
    backgroundColor: Colors.primary,
    borderRadius: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    alignSelf: 'flex-start',
  },
  selectedIndicatorText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.white,
  },
  additionalInfo: {
    padding: Spacing.lg,
    backgroundColor: Colors.backgroundSecondary,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  infoIcon: {
    fontSize: 16,
    marginRight: Spacing.md,
  },
  infoText: {
    flex: 1,
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
});

export default RideOptions;
