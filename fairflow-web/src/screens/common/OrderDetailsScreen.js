import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card } from '../../components';

const OrderDetailsScreen = ({ navigation, route }) => {
  const { order } = route.params || {};

  const handleReorder = () => {
    // Navigate to appropriate service screen
    switch (order?.type) {
      case 'rideshare':
        navigation.navigate('Rideshare');
        break;
      case 'food':
        navigation.navigate('Food');
        break;
      case 'courier':
        navigation.navigate('Courier');
        break;
      case 'pet':
        navigation.navigate('Pet');
        break;
      case 'business':
        navigation.navigate('Business');
        break;
      default:
        navigation.navigate('Services');
    }
  };

  const handleTrackOrder = () => {
    navigation.navigate('OrderTracking', {
      orderId: order?.id,
      orderType: order?.type,
      orderData: order,
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return Colors.success;
      case 'in_progress': return Colors.warning;
      case 'cancelled': return Colors.error;
      default: return Colors.gray500;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.orderIcon}>{order?.icon}</Text>
          <Text style={styles.title}>Order Details</Text>
          <Text style={styles.orderId}>Order ID: {order?.id}</Text>
        </View>

        <View style={styles.content}>
          <Card style={styles.detailsCard}>
            <Text style={styles.cardTitle}>Order Information</Text>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Service:</Text>
              <Text style={styles.detailValue}>{order?.description}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Date:</Text>
              <Text style={styles.detailValue}>{order?.date}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Amount:</Text>
              <Text style={styles.detailValue}>{order?.amount}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Status:</Text>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order?.status) + '20' }]}>
                <Text style={[styles.statusText, { color: getStatusColor(order?.status) }]}>
                  {order?.status?.charAt(0).toUpperCase() + order?.status?.slice(1)}
                </Text>
              </View>
            </View>
          </Card>

          <View style={styles.actionsSection}>
            {order?.status === 'in_progress' && (
              <Button
                title="Track Order"
                onPress={handleTrackOrder}
                size="large"
                fullWidth
              />
            )}
            
            <Button
              title="Reorder"
              onPress={handleReorder}
              variant="outline"
              size="large"
              fullWidth
              style={styles.reorderButton}
            />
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
  header: {
    alignItems: 'center',
    padding: Spacing.xl,
    backgroundColor: Colors.primary,
  },
  orderIcon: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
    marginBottom: Spacing.sm,
  },
  orderId: {
    fontSize: Typography.fontSize.base,
    color: Colors.white,
    opacity: 0.9,
  },
  content: {
    padding: Spacing.xl,
  },
  detailsCard: {
    marginBottom: Spacing.xl,
  },
  cardTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  detailLabel: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
  },
  detailValue: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
  statusBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
  },
  statusText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  actionsSection: {
    marginTop: Spacing.lg,
  },
  reorderButton: {
    marginTop: Spacing.md,
  },
});

export default OrderDetailsScreen;
