import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import { Button, Card, LoadingSpinner } from './index';
import paymentService from '../services/payment';

const PaymentMethods = ({ 
  onPaymentMethodSelect, 
  onAddPaymentMethod,
  selectedPaymentMethodId = null,
  showAddButton = true,
  style 
}) => {
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(null);
  const [isSettingDefault, setIsSettingDefault] = useState(null);

  useEffect(() => {
    loadPaymentMethods();
  }, []);

  const loadPaymentMethods = async () => {
    try {
      setIsLoading(true);
      const methods = await paymentService.getPaymentMethods();
      setPaymentMethods(methods);
    } catch (error) {
      console.error('Load payment methods error:', error);
      Alert.alert('Error', 'Failed to load payment methods');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeletePaymentMethod = (paymentMethodId) => {
    Alert.alert(
      'Delete Payment Method',
      'Are you sure you want to delete this payment method?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deletePaymentMethod(paymentMethodId),
        },
      ]
    );
  };

  const deletePaymentMethod = async (paymentMethodId) => {
    try {
      setIsDeleting(paymentMethodId);
      await paymentService.deletePaymentMethod(paymentMethodId);
      
      // Remove from local state
      setPaymentMethods(prev => 
        prev.filter(method => method.id !== paymentMethodId)
      );
      
      Alert.alert('Success', 'Payment method deleted successfully');
    } catch (error) {
      console.error('Delete payment method error:', error);
      Alert.alert('Error', 'Failed to delete payment method');
    } finally {
      setIsDeleting(null);
    }
  };

  const handleSetDefault = async (paymentMethodId) => {
    try {
      setIsSettingDefault(paymentMethodId);
      await paymentService.setDefaultPaymentMethod(paymentMethodId);
      
      // Update local state
      setPaymentMethods(prev =>
        prev.map(method => ({
          ...method,
          isDefault: method.id === paymentMethodId,
        }))
      );
      
      Alert.alert('Success', 'Default payment method updated');
    } catch (error) {
      console.error('Set default payment method error:', error);
      Alert.alert('Error', 'Failed to set default payment method');
    } finally {
      setIsSettingDefault(null);
    }
  };

  const handleSelectPaymentMethod = (paymentMethod) => {
    if (onPaymentMethodSelect) {
      onPaymentMethodSelect(paymentMethod);
    }
  };

  const getCardBrandName = (brand) => {
    const brands = {
      visa: 'Visa',
      mastercard: 'Mastercard',
      amex: 'American Express',
      discover: 'Discover',
      diners: 'Diners Club',
      jcb: 'JCB',
      unionpay: 'UnionPay',
    };
    
    return brands[brand] || 'Card';
  };

  const formatCardNumber = (last4) => {
    return `•••• •••• •••• ${last4}`;
  };

  const PaymentMethodCard = ({ paymentMethod }) => {
    const { id, card, isDefault } = paymentMethod;
    const isSelected = selectedPaymentMethodId === id;
    const isDeleteLoading = isDeleting === id;
    const isDefaultLoading = isSettingDefault === id;

    return (
      <TouchableOpacity
        style={[
          styles.paymentMethodCard,
          isSelected && styles.paymentMethodCardSelected,
          isDefault && styles.paymentMethodCardDefault,
        ]}
        onPress={() => handleSelectPaymentMethod(paymentMethod)}
        disabled={isDeleteLoading || isDefaultLoading}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardInfo}>
            <Text style={styles.cardBrand}>
              {paymentService.getCardBrandIcon(card.brand)} {getCardBrandName(card.brand)}
            </Text>
            <Text style={styles.cardNumber}>
              {formatCardNumber(card.last4)}
            </Text>
            <Text style={styles.cardExpiry}>
              Expires {card.exp_month.toString().padStart(2, '0')}/{card.exp_year}
            </Text>
          </View>
          
          {isDefault && (
            <View style={styles.defaultBadge}>
              <Text style={styles.defaultBadgeText}>Default</Text>
            </View>
          )}
          
          {isSelected && (
            <View style={styles.selectedIndicator}>
              <Text style={styles.selectedIndicatorText}>✓</Text>
            </View>
          )}
        </View>

        <View style={styles.cardActions}>
          {!isDefault && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleSetDefault(id)}
              disabled={isDefaultLoading || isDeleteLoading}
            >
              {isDefaultLoading ? (
                <LoadingSpinner size="small" />
              ) : (
                <Text style={styles.actionButtonText}>Set Default</Text>
              )}
            </TouchableOpacity>
          )}
          
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => handleDeletePaymentMethod(id)}
            disabled={isDeleteLoading || isDefaultLoading}
          >
            {isDeleteLoading ? (
              <LoadingSpinner size="small" />
            ) : (
              <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Delete</Text>
            )}
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer, style]}>
        <LoadingSpinner size="large" />
        <Text style={styles.loadingText}>Loading payment methods...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <Text style={styles.title}>Payment Methods</Text>
        {showAddButton && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={onAddPaymentMethod}
          >
            <Text style={styles.addButtonText}>+ Add Card</Text>
          </TouchableOpacity>
        )}
      </View>

      {paymentMethods.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateIcon}>💳</Text>
          <Text style={styles.emptyStateTitle}>No Payment Methods</Text>
          <Text style={styles.emptyStateText}>
            Add a payment method to make purchases
          </Text>
          {showAddButton && (
            <Button
              title="Add Payment Method"
              onPress={onAddPaymentMethod}
              style={styles.emptyStateButton}
            />
          )}
        </View>
      ) : (
        <ScrollView 
          style={styles.methodsList}
          showsVerticalScrollIndicator={false}
        >
          {paymentMethods.map((paymentMethod) => (
            <PaymentMethodCard
              key={paymentMethod.id}
              paymentMethod={paymentMethod}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  addButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: 8,
  },
  addButtonText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.white,
  },
  methodsList: {
    flex: 1,
  },
  paymentMethodCard: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  paymentMethodCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  paymentMethodCardDefault: {
    borderColor: Colors.success,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  cardInfo: {
    flex: 1,
  },
  cardBrand: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  cardNumber: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
    fontFamily: 'monospace',
  },
  cardExpiry: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  defaultBadge: {
    backgroundColor: Colors.success,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 4,
  },
  defaultBadgeText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.white,
  },
  selectedIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedIndicatorText: {
    fontSize: 14,
    color: Colors.white,
    fontWeight: Typography.fontWeight.bold,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 6,
    marginLeft: Spacing.sm,
    backgroundColor: Colors.backgroundSecondary,
  },
  actionButtonText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary,
    fontWeight: Typography.fontWeight.medium,
  },
  deleteButton: {
    backgroundColor: Colors.error + '10',
  },
  deleteButtonText: {
    color: Colors.error,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: Spacing.lg,
  },
  emptyStateTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  emptyStateText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  emptyStateButton: {
    minWidth: 200,
  },
});

export default PaymentMethods;
