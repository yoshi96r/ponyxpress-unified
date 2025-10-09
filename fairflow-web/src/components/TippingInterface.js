import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import { Button, Card } from './index';

const TippingInterface = ({ 
  rideInfo,
  onSubmitTip,
  onSkip,
  style 
}) => {
  const [selectedTipType, setSelectedTipType] = useState(null); // 'percentage' or 'amount'
  const [selectedPercentage, setSelectedPercentage] = useState(null);
  const [customAmount, setCustomAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const rideFare = rideInfo?.fare || 0;
  const presetPercentages = [15, 18, 20, 25];
  const presetAmounts = [2, 3, 5, 10];

  const calculateTipAmount = () => {
    if (selectedTipType === 'percentage' && selectedPercentage) {
      return (rideFare * selectedPercentage / 100);
    } else if (selectedTipType === 'amount' && customAmount) {
      return parseFloat(customAmount) || 0;
    }
    return 0;
  };

  const formatCurrency = (amount) => {
    return `$${amount.toFixed(2)}`;
  };

  const handlePercentageSelect = (percentage) => {
    setSelectedTipType('percentage');
    setSelectedPercentage(percentage);
    setCustomAmount('');
  };

  const handleAmountSelect = (amount) => {
    setSelectedTipType('amount');
    setCustomAmount(amount.toString());
    setSelectedPercentage(null);
  };

  const handleCustomAmountChange = (text) => {
    // Only allow numbers and decimal point
    const cleanText = text.replace(/[^0-9.]/g, '');
    
    // Prevent multiple decimal points
    const parts = cleanText.split('.');
    if (parts.length > 2) {
      return;
    }
    
    // Limit to 2 decimal places
    if (parts[1] && parts[1].length > 2) {
      return;
    }

    setCustomAmount(cleanText);
    setSelectedTipType('amount');
    setSelectedPercentage(null);
  };

  const handleSubmit = async () => {
    const tipAmount = calculateTipAmount();
    
    if (tipAmount <= 0) {
      Alert.alert('Invalid Tip', 'Please select a tip amount.');
      return;
    }

    if (tipAmount > rideFare * 2) {
      Alert.alert(
        'Large Tip Amount',
        `You're about to tip ${formatCurrency(tipAmount)}, which is more than double your ride fare. Are you sure?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Confirm', onPress: submitTip },
        ]
      );
      return;
    }

    await submitTip();
  };

  const submitTip = async () => {
    try {
      setIsSubmitting(true);
      const tipAmount = calculateTipAmount();
      
      await onSubmitTip({
        rideId: rideInfo.id,
        tipAmount,
        tipType: selectedTipType,
        tipPercentage: selectedPercentage,
        rideFare,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Submit tip error:', error);
      Alert.alert('Error', 'Failed to process tip. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const tipAmount = calculateTipAmount();
  const totalAmount = rideFare + tipAmount;

  return (
    <Card style={[styles.container, style]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Add a Tip</Text>
        <Text style={styles.subtitle}>
          Show your appreciation for great service
        </Text>
      </View>

      {/* Ride Summary */}
      <View style={styles.rideSummary}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Ride fare</Text>
          <Text style={styles.summaryValue}>{formatCurrency(rideFare)}</Text>
        </View>
        {tipAmount > 0 && (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              Tip {selectedTipType === 'percentage' ? `(${selectedPercentage}%)` : ''}
            </Text>
            <Text style={styles.summaryValue}>{formatCurrency(tipAmount)}</Text>
          </View>
        )}
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatCurrency(totalAmount)}</Text>
        </View>
      </View>

      {/* Percentage Tips */}
      <View style={styles.tipSection}>
        <Text style={styles.sectionTitle}>Quick tip percentages</Text>
        <View style={styles.percentageGrid}>
          {presetPercentages.map((percentage) => {
            const amount = rideFare * percentage / 100;
            const isSelected = selectedTipType === 'percentage' && selectedPercentage === percentage;
            
            return (
              <TouchableOpacity
                key={percentage}
                style={[
                  styles.percentageButton,
                  isSelected && styles.percentageButtonSelected
                ]}
                onPress={() => handlePercentageSelect(percentage)}
              >
                <Text style={[
                  styles.percentageText,
                  isSelected && styles.percentageTextSelected
                ]}>
                  {percentage}%
                </Text>
                <Text style={[
                  styles.percentageAmount,
                  isSelected && styles.percentageAmountSelected
                ]}>
                  {formatCurrency(amount)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Preset Amounts */}
      <View style={styles.tipSection}>
        <Text style={styles.sectionTitle}>Quick tip amounts</Text>
        <View style={styles.amountGrid}>
          {presetAmounts.map((amount) => {
            const isSelected = selectedTipType === 'amount' && parseFloat(customAmount) === amount;
            
            return (
              <TouchableOpacity
                key={amount}
                style={[
                  styles.amountButton,
                  isSelected && styles.amountButtonSelected
                ]}
                onPress={() => handleAmountSelect(amount)}
              >
                <Text style={[
                  styles.amountText,
                  isSelected && styles.amountTextSelected
                ]}>
                  {formatCurrency(amount)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Custom Amount */}
      <View style={styles.tipSection}>
        <Text style={styles.sectionTitle}>Custom tip amount</Text>
        <View style={styles.customAmountContainer}>
          <Text style={styles.currencySymbol}>$</Text>
          <TextInput
            style={styles.customAmountInput}
            placeholder="0.00"
            placeholderTextColor={Colors.textTertiary}
            value={customAmount}
            onChangeText={handleCustomAmountChange}
            keyboardType="decimal-pad"
            maxLength={6}
          />
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <Button
          title={`Add ${formatCurrency(tipAmount)} Tip`}
          onPress={handleSubmit}
          disabled={tipAmount <= 0 || isSubmitting}
          loading={isSubmitting}
          style={[styles.submitButton, tipAmount <= 0 && styles.submitButtonDisabled]}
        />
        
        {onSkip && (
          <TouchableOpacity
            style={styles.skipButton}
            onPress={onSkip}
            disabled={isSubmitting}
          >
            <Text style={styles.skipButtonText}>No tip</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Info Notice */}
      <Text style={styles.infoNotice}>
        100% of your tip goes directly to your driver. Tips are processed securely and appear on your receipt.
      </Text>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    margin: Spacing.md,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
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
  rideSummary: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  summaryLabel: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
  },
  summaryValue: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    marginTop: Spacing.sm,
    paddingTop: Spacing.md,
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
  tipSection: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  percentageGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  percentageButton: {
    flex: 1,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: Spacing.md,
    alignItems: 'center',
  },
  percentageButtonSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  percentageText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  percentageTextSelected: {
    color: Colors.white,
  },
  percentageAmount: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  percentageAmountSelected: {
    color: Colors.white,
  },
  amountGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  amountButton: {
    flex: 1,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: Spacing.md,
    alignItems: 'center',
  },
  amountButtonSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  amountText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
  },
  amountTextSelected: {
    color: Colors.white,
  },
  customAmountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.md,
  },
  currencySymbol: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginRight: Spacing.sm,
  },
  customAmountInput: {
    flex: 1,
    fontSize: Typography.fontSize.lg,
    color: Colors.textPrimary,
    paddingVertical: Spacing.md,
  },
  actions: {
    marginBottom: Spacing.md,
  },
  submitButton: {
    marginBottom: Spacing.md,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  skipButton: {
    alignItems: 'center',
    padding: Spacing.md,
  },
  skipButtonText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
  },
  infoNotice: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textTertiary,
    textAlign: 'center',
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.xs,
  },
});

export default TippingInterface;
