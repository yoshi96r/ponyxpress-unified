import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card } from '../../components';

const OrderConfirmationScreen = ({ navigation, route }) => {
  const { orderType, orderData, paymentMethod, total } = route.params || {};

  const handleTrackOrder = () => {
    navigation.navigate('OrderTracking', {
      orderId: 'FF' + Date.now().toString().slice(-6),
      orderType,
      orderData,
    });
  };

  const handleGoHome = () => {
    navigation.navigate('Home');
  };

  const handleViewHistory = () => {
    navigation.navigate('OrderHistory');
  };

  const getServiceIcon = () => {
    switch (orderType) {
      case 'rideshare': return '🚗';
      case 'food': return '🍕';
      case 'courier': return '📦';
      case 'pet': return '🐕';
      case 'business': return '🚚';
      default: return '✅';
    }
  };

  const getServiceTitle = () => {
    switch (orderType) {
      case 'rideshare': return 'Ride Booked Successfully!';
      case 'food': return 'Order Placed Successfully!';
      case 'courier': return 'Courier Booked Successfully!';
      case 'pet': return 'Pet Transport Booked!';
      case 'business': return 'Service Request Submitted!';
      default: return 'Order Confirmed!';
    }
  };

  const getEstimatedTime = () => {
    switch (orderType) {
      case 'rideshare': return '5-8 minutes';
      case 'food': return '25-35 minutes';
      case 'courier': return '1-2 hours';
      case 'pet': return '30-45 minutes';
      case 'business': return '2-4 hours';
      default: return '30 minutes';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Success Header */}
        <View style={styles.header}>
          <View style={styles.successIcon}>
            <Text style={styles.checkmark}>✅</Text>
          </View>
          <Text style={styles.title}>{getServiceTitle()}</Text>
          <Text style={styles.subtitle}>
            Your order has been confirmed and is being processed
          </Text>
        </View>

        {/* Order Details */}
        <View style={styles.detailsSection}>
          <Text style={styles.sectionTitle}>Order Details</Text>
          
          <Card style={styles.orderCard}>
            <View style={styles.orderHeader}>
              <Text style={styles.serviceIcon}>{getServiceIcon()}</Text>
              <View style={styles.orderInfo}>
                <Text style={styles.orderType}>
                  {orderType?.charAt(0).toUpperCase() + orderType?.slice(1)} Service
                </Text>
                <Text style={styles.orderId}>
                  Order ID: FF{Date.now().toString().slice(-6)}
                </Text>
              </View>
            </View>
            
            <View style={styles.orderMeta}>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Estimated Time:</Text>
                <Text style={styles.metaValue}>{getEstimatedTime()}</Text>
              </View>
              
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Payment Method:</Text>
                <Text style={styles.metaValue}>
                  {paymentMethod?.replace('_', ' ').toUpperCase() || 'Credit Card'}
                </Text>
              </View>
              
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Total Amount:</Text>
                <Text style={styles.metaValueBold}>${total || '15.99'}</Text>
              </View>
            </View>
          </Card>
        </View>

        {/* Status Timeline */}
        <View style={styles.timelineSection}>
          <Text style={styles.sectionTitle}>Order Status</Text>
          
          <Card style={styles.timelineCard}>
            <View style={styles.timelineItem}>
              <View style={styles.timelineIconActive}>
                <Text style={styles.timelineCheck}>✓</Text>
              </View>
              <View style={styles.timelineContent}>
                <Text style={styles.timelineTitle}>Order Confirmed</Text>
                <Text style={styles.timelineTime}>Just now</Text>
              </View>
            </View>
            
            <View style={styles.timelineItem}>
              <View style={styles.timelineIconPending}>
                <Text style={styles.timelineDot}>●</Text>
              </View>
              <View style={styles.timelineContent}>
                <Text style={styles.timelineTitle}>Processing</Text>
                <Text style={styles.timelineTime}>In progress</Text>
              </View>
            </View>
            
            <View style={styles.timelineItem}>
              <View style={styles.timelineIconInactive}>
                <Text style={styles.timelineDot}>●</Text>
              </View>
              <View style={styles.timelineContent}>
                <Text style={styles.timelineTitleInactive}>
                  {orderType === 'rideshare' ? 'Driver Assigned' : 'Out for Delivery'}
                </Text>
                <Text style={styles.timelineTimeInactive}>Pending</Text>
              </View>
            </View>
            
            <View style={styles.timelineItem}>
              <View style={styles.timelineIconInactive}>
                <Text style={styles.timelineDot}>●</Text>
              </View>
              <View style={styles.timelineContent}>
                <Text style={styles.timelineTitleInactive}>
                  {orderType === 'rideshare' ? 'Trip Completed' : 'Delivered'}
                </Text>
                <Text style={styles.timelineTimeInactive}>Pending</Text>
              </View>
            </View>
          </Card>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsSection}>
          <Button
            title="Track Order"
            onPress={handleTrackOrder}
            size="large"
            fullWidth
          />
          
          <View style={styles.secondaryActions}>
            <Button
              title="View Order History"
              onPress={handleViewHistory}
              variant="outline"
              style={styles.secondaryButton}
            />
            <Button
              title="Back to Home"
              onPress={handleGoHome}
              variant="outline"
              style={styles.secondaryButton}
            />
          </View>
        </View>

        {/* Support Info */}
        <View style={styles.supportSection}>
          <Card style={styles.supportCard}>
            <Text style={styles.supportTitle}>Need Help?</Text>
            <Text style={styles.supportText}>
              Contact our 24/7 customer support team if you have any questions about your order.
            </Text>
            <View style={styles.supportContact}>
              <Text style={styles.supportPhone}>📞 1-800-FAIRFLOW</Text>
              <Text style={styles.supportEmail}>✉️ support@fairflow.com</Text>
            </View>
          </Card>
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
    padding: Spacing['4xl'],
    backgroundColor: Colors.success + '10',
  },
  
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  
  checkmark: {
    fontSize: 40,
    color: Colors.white,
  },
  
  title: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.base,
  },
  
  detailsSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.white,
  },
  
  sectionTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  
  orderCard: {
    backgroundColor: Colors.backgroundSecondary,
  },
  
  orderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  
  serviceIcon: {
    fontSize: 32,
    marginRight: Spacing.lg,
  },
  
  orderInfo: {
    flex: 1,
  },
  
  orderType: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  
  orderId: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  
  orderMeta: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.lg,
  },
  
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  
  metaLabel: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
  },
  
  metaValue: {
    fontSize: Typography.fontSize.base,
    color: Colors.textPrimary,
    fontWeight: Typography.fontWeight.medium,
  },
  
  metaValueBold: {
    fontSize: Typography.fontSize.base,
    color: Colors.primary,
    fontWeight: Typography.fontWeight.bold,
  },
  
  timelineSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.backgroundSecondary,
  },
  
  timelineCard: {
    backgroundColor: Colors.white,
  },
  
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  
  timelineIconActive: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
  },
  
  timelineIconPending: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.warning,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
  },
  
  timelineIconInactive: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.gray300,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
  },
  
  timelineCheck: {
    fontSize: 12,
    color: Colors.white,
  },
  
  timelineDot: {
    fontSize: 8,
    color: Colors.white,
  },
  
  timelineContent: {
    flex: 1,
  },
  
  timelineTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  
  timelineTitleInactive: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  
  timelineTime: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  
  timelineTimeInactive: {
    fontSize: Typography.fontSize.sm,
    color: Colors.gray400,
  },
  
  actionsSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.white,
  },
  
  secondaryActions: {
    flexDirection: 'row',
    marginTop: Spacing.lg,
    justifyContent: 'space-between',
  },
  
  secondaryButton: {
    flex: 1,
    marginHorizontal: Spacing.xs,
  },
  
  supportSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.backgroundSecondary,
  },
  
  supportCard: {
    backgroundColor: Colors.info + '10',
    borderLeftWidth: 4,
    borderLeftColor: Colors.info,
  },
  
  supportTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  
  supportText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.base,
    marginBottom: Spacing.lg,
  },
  
  supportContact: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  
  supportPhone: {
    fontSize: Typography.fontSize.sm,
    color: Colors.info,
    fontWeight: Typography.fontWeight.medium,
  },
  
  supportEmail: {
    fontSize: Typography.fontSize.sm,
    color: Colors.info,
    fontWeight: Typography.fontWeight.medium,
  },
});

export default OrderConfirmationScreen;
