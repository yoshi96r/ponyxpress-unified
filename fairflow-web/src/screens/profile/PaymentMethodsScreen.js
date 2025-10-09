import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card } from '../../components';

const PaymentMethodsScreen = ({ navigation }) => {
  const [paymentMethods, setPaymentMethods] = useState([
    {
      id: 1,
      type: 'credit_card',
      name: 'Visa ending in 1234',
      icon: '💳',
      isDefault: true,
      expiryDate: '12/25',
    },
    {
      id: 2,
      type: 'paypal',
      name: 'PayPal',
      icon: '🅿️',
      isDefault: false,
      email: 'user@example.com',
    },
  ]);

  const handleAddPaymentMethod = () => {
    Alert.alert(
      'Add Payment Method',
      'Payment method addition would be implemented here with secure payment processing.',
      [{ text: 'OK' }]
    );
  };

  const handleEditPaymentMethod = (method) => {
    Alert.alert(
      'Edit Payment Method',
      'Payment method editing functionality would be implemented here.',
      [{ text: 'OK' }]
    );
  };

  const handleDeletePaymentMethod = (methodId) => {
    Alert.alert(
      'Delete Payment Method',
      'Are you sure you want to delete this payment method?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setPaymentMethods(methods => methods.filter(method => method.id !== methodId));
          }
        }
      ]
    );
  };

  const handleSetDefault = (methodId) => {
    setPaymentMethods(methods =>
      methods.map(method => ({
        ...method,
        isDefault: method.id === methodId
      }))
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <Text style={styles.title}>Payment Methods</Text>
          <Text style={styles.subtitle}>
            Manage your payment options for faster checkout
          </Text>

          {paymentMethods.map((method) => (
            <Card key={method.id} style={styles.paymentCard}>
              <View style={styles.paymentContent}>
                <View style={styles.paymentLeft}>
                  <Text style={styles.paymentIcon}>{method.icon}</Text>
                  <View style={styles.paymentInfo}>
                    <View style={styles.paymentHeader}>
                      <Text style={styles.paymentName}>{method.name}</Text>
                      {method.isDefault && (
                        <View style={styles.defaultBadge}>
                          <Text style={styles.defaultText}>Default</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.paymentDetails}>
                      {method.expiryDate ? `Expires ${method.expiryDate}` : method.email}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.paymentActions}>
                  {!method.isDefault && (
                    <Button
                      title="Set Default"
                      onPress={() => handleSetDefault(method.id)}
                      variant="ghost"
                      size="small"
                    />
                  )}
                  <Button
                    title="Edit"
                    onPress={() => handleEditPaymentMethod(method)}
                    variant="ghost"
                    size="small"
                  />
                  <Button
                    title="Delete"
                    onPress={() => handleDeletePaymentMethod(method.id)}
                    variant="ghost"
                    size="small"
                    style={styles.deleteButton}
                  />
                </View>
              </View>
            </Card>
          ))}

          <Button
            title="+ Add Payment Method"
            onPress={handleAddPaymentMethod}
            variant="outline"
            size="large"
            fullWidth
          />

          <View style={styles.securitySection}>
            <Card style={styles.securityCard}>
              <Text style={styles.securityTitle}>🔒 Security</Text>
              <Text style={styles.securityText}>
                Your payment information is encrypted and secure. We never store your full card details.
              </Text>
            </Card>
          </View>
        </View>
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
  content: {
    padding: Spacing.xl,
  },
  title: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.base,
  },
  paymentCard: {
    marginBottom: Spacing.lg,
  },
  paymentContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  paymentIcon: {
    fontSize: 24,
    marginRight: Spacing.lg,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  paymentName: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginRight: Spacing.md,
  },
  defaultBadge: {
    backgroundColor: Colors.primary + '20',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 8,
  },
  defaultText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.primary,
    fontWeight: Typography.fontWeight.medium,
  },
  paymentDetails: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  paymentActions: {
    flexDirection: 'column',
  },
  deleteButton: {
    marginTop: Spacing.xs,
  },
  securitySection: {
    marginTop: Spacing.xl,
  },
  securityCard: {
    backgroundColor: Colors.success + '10',
    borderLeftWidth: 4,
    borderLeftColor: Colors.success,
  },
  securityTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  securityText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.sm,
  },
});

export default PaymentMethodsScreen;
