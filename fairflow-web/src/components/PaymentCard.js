import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import { Button, LoadingSpinner } from './index';
import paymentService from '../services/payment';

const PaymentCard = ({ 
  onPaymentSuccess, 
  onPaymentError, 
  amount, 
  currency = 'usd',
  saveCard = false,
  billingDetails = {},
  style 
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [cardError, setCardError] = useState(null);
  const [cardComplete, setCardComplete] = useState(false);
  const [clientSecret, setClientSecret] = useState(null);
  const [setupSecret, setSetupSecret] = useState(null);
  
  const cardElementRef = useRef(null);
  const cardContainerRef = useRef(null);

  useEffect(() => {
    initializeStripe();
    
    return () => {
      // Cleanup
      if (cardElementRef.current) {
        cardElementRef.current.destroy();
      }
    };
  }, []);

  useEffect(() => {
    if (amount && !saveCard) {
      createPaymentIntent();
    } else if (saveCard) {
      createSetupIntent();
    }
  }, [amount, saveCard]);

  const initializeStripe = async () => {
    try {
      await paymentService.initialize();
      
      // Create card element
      const cardElement = paymentService.createCardElement({
        style: {
          base: {
            fontSize: '16px',
            color: Colors.textPrimary,
            fontFamily: 'system-ui, sans-serif',
            '::placeholder': {
              color: Colors.textSecondary,
            },
          },
          invalid: {
            color: Colors.error,
            iconColor: Colors.error,
          },
        },
      });

      cardElementRef.current = cardElement;

      // Mount card element
      if (cardContainerRef.current) {
        cardElement.mount(cardContainerRef.current);
      }

      // Listen for changes
      cardElement.on('change', ({ error, complete }) => {
        setCardError(error ? error.message : null);
        setCardComplete(complete);
      });

    } catch (error) {
      console.error('Stripe initialization error:', error);
      setCardError('Failed to initialize payment system');
    }
  };

  const createPaymentIntent = async () => {
    try {
      const { clientSecret } = await paymentService.createPaymentIntent(
        amount,
        currency,
        { saveCard }
      );
      setClientSecret(clientSecret);
    } catch (error) {
      console.error('Create payment intent error:', error);
      setCardError('Failed to initialize payment');
    }
  };

  const createSetupIntent = async () => {
    try {
      const setupSecret = await paymentService.createSetupIntent();
      setSetupSecret(setupSecret);
    } catch (error) {
      console.error('Create setup intent error:', error);
      setCardError('Failed to initialize card setup');
    }
  };

  const handleSubmit = async () => {
    if (!cardElementRef.current || !cardComplete) {
      setCardError('Please enter complete card information');
      return;
    }

    setIsLoading(true);
    setCardError(null);

    try {
      if (saveCard && setupSecret) {
        // Save card without payment
        const setupIntent = await paymentService.confirmSetupIntent(
          setupSecret,
          cardElementRef.current,
          billingDetails
        );

        if (onPaymentSuccess) {
          onPaymentSuccess({
            type: 'setup',
            setupIntent,
            paymentMethod: setupIntent.payment_method,
          });
        }
      } else if (clientSecret) {
        // Process payment
        const paymentIntent = await paymentService.confirmPayment(
          clientSecret,
          cardElementRef.current,
          billingDetails
        );

        if (onPaymentSuccess) {
          onPaymentSuccess({
            type: 'payment',
            paymentIntent,
            amount,
            currency,
          });
        }
      } else {
        throw new Error('No payment or setup intent available');
      }
    } catch (error) {
      console.error('Payment error:', error);
      setCardError(error.message);
      
      if (onPaymentError) {
        onPaymentError(error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const formatAmount = () => {
    if (!amount) return '';
    return paymentService.formatCurrency(amount, currency);
  };

  return (
    <View style={[styles.container, style]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>
          {saveCard ? 'Add Payment Method' : 'Payment Information'}
        </Text>
        {amount && !saveCard && (
          <Text style={styles.amount}>{formatAmount()}</Text>
        )}
      </View>

      {/* Card Input */}
      <View style={styles.cardContainer}>
        <Text style={styles.label}>Card Information</Text>
        <View 
          style={[
            styles.cardElement,
            cardError && styles.cardElementError,
            cardComplete && styles.cardElementComplete
          ]}
        >
          <div
            ref={cardContainerRef}
            style={{
              padding: '12px',
              minHeight: '40px',
            }}
          />
        </View>
        
        {cardError && (
          <Text style={styles.errorText}>{cardError}</Text>
        )}
      </View>

      {/* Billing Details */}
      {Object.keys(billingDetails).length > 0 && (
        <View style={styles.billingContainer}>
          <Text style={styles.label}>Billing Information</Text>
          <View style={styles.billingDetails}>
            {billingDetails.name && (
              <Text style={styles.billingText}>Name: {billingDetails.name}</Text>
            )}
            {billingDetails.email && (
              <Text style={styles.billingText}>Email: {billingDetails.email}</Text>
            )}
            {billingDetails.address && (
              <Text style={styles.billingText}>
                Address: {billingDetails.address.line1}
                {billingDetails.address.line2 && `, ${billingDetails.address.line2}`}
              </Text>
            )}
            {billingDetails.address && (
              <Text style={styles.billingText}>
                {billingDetails.address.city}, {billingDetails.address.state} {billingDetails.address.postal_code}
              </Text>
            )}
          </View>
        </View>
      )}

      {/* Security Notice */}
      <View style={styles.securityNotice}>
        <Text style={styles.securityIcon}>🔒</Text>
        <Text style={styles.securityText}>
          Your payment information is encrypted and secure
        </Text>
      </View>

      {/* Submit Button */}
      <Button
        title={
          isLoading 
            ? 'Processing...' 
            : saveCard 
              ? 'Save Card' 
              : `Pay ${formatAmount()}`
        }
        onPress={handleSubmit}
        disabled={!cardComplete || isLoading || (!clientSecret && !setupSecret)}
        style={styles.submitButton}
        loading={isLoading}
      />

      {/* Powered by Stripe */}
      <View style={styles.poweredBy}>
        <Text style={styles.poweredByText}>Powered by Stripe</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
  },
  amount: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  cardContainer: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  cardElement: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    backgroundColor: Colors.background,
    minHeight: 48,
  },
  cardElementError: {
    borderColor: Colors.error,
  },
  cardElementComplete: {
    borderColor: Colors.success,
  },
  errorText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.error,
    marginTop: Spacing.sm,
  },
  billingContainer: {
    marginBottom: Spacing.lg,
  },
  billingDetails: {
    backgroundColor: Colors.backgroundSecondary,
    padding: Spacing.md,
    borderRadius: 8,
  },
  billingText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  securityNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.success + '10',
    padding: Spacing.md,
    borderRadius: 8,
    marginBottom: Spacing.lg,
  },
  securityIcon: {
    fontSize: 16,
    marginRight: Spacing.sm,
  },
  securityText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.success,
    flex: 1,
  },
  submitButton: {
    marginBottom: Spacing.md,
  },
  poweredBy: {
    alignItems: 'center',
  },
  poweredByText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textTertiary,
  },
});

export default PaymentCard;
