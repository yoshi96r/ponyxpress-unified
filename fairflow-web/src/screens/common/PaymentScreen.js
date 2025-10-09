import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card, Input } from '../../components';

const PaymentScreen = ({ navigation, route }) => {
  const { orderType, orderData, total } = route.params || {};
  const [selectedPayment, setSelectedPayment] = useState('credit_card');
  const [loading, setLoading] = useState(false);

  const paymentMethods = [
    { id: 'credit_card', name: 'Credit Card', icon: '💳', description: '**** 1234' },
    { id: 'paypal', name: 'PayPal', icon: '🅿️', description: 'user@example.com' },
    { id: 'apple_pay', name: 'Apple Pay', icon: '📱', description: 'Touch ID' },
    { id: 'cash', name: 'Cash', icon: '💵', description: 'Pay on delivery' },
  ];

  const handlePayment = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    navigation.navigate('OrderConfirmation', {
      orderType,
      orderData,
      paymentMethod: selectedPayment,
      total,
    });
    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <Text style={styles.title}>Payment</Text>
          
          <View style={styles.orderSummary}>
            <Text style={styles.sectionTitle}>Order Summary</Text>
            <Card>
              <Text style={styles.orderType}>{orderType} Service</Text>
              <Text style={styles.orderTotal}>Total: ${total || '15.99'}</Text>
            </Card>
          </View>

          <View style={styles.paymentMethods}>
            <Text style={styles.sectionTitle}>Payment Method</Text>
            {paymentMethods.map((method) => (
              <Card
                key={method.id}
                style={[
                  styles.paymentCard,
                  selectedPayment === method.id && styles.paymentCardSelected
                ]}
                onPress={() => setSelectedPayment(method.id)}
              >
                <View style={styles.paymentContent}>
                  <Text style={styles.paymentIcon}>{method.icon}</Text>
                  <View style={styles.paymentInfo}>
                    <Text style={styles.paymentName}>{method.name}</Text>
                    <Text style={styles.paymentDescription}>{method.description}</Text>
                  </View>
                  {selectedPayment === method.id && (
                    <Text style={styles.selectedIndicator}>✓</Text>
                  )}
                </View>
              </Card>
            ))}
          </View>

          <Button
            title={`Pay $${total || '15.99'}`}
            onPress={handlePayment}
            loading={loading}
            size="large"
            fullWidth
          />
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
    marginBottom: Spacing.xl,
    textAlign: 'center',
  },
  orderSummary: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  orderType: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  orderTotal: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  paymentMethods: {
    marginBottom: Spacing.xl,
  },
  paymentCard: {
    marginBottom: Spacing.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  paymentCardSelected: {
    borderColor: Colors.primary,
  },
  paymentContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentIcon: {
    fontSize: 24,
    marginRight: Spacing.lg,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentName: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
  },
  paymentDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  selectedIndicator: {
    fontSize: 20,
    color: Colors.primary,
  },
});

export default PaymentScreen;
