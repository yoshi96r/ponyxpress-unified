import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card } from '../../components';

const BillingInvoicingScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [billingData, setBillingData] = useState({});
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadBillingData();
  }, []);

  const loadBillingData = async () => {
    try {
      // Mock comprehensive billing data
      const mockBillingOverview = {
        currentBalance: 15847.50,
        monthlySpend: 8234.75,
        lastPayment: {
          amount: 12500.00,
          date: '2024-11-28T10:30:00Z',
          method: 'ACH Transfer'
        },
        nextBillingDate: '2024-12-15T00:00:00Z',
        creditLimit: 50000.00,
        availableCredit: 34152.50,
        paymentTerms: 'Net 30',
        accountStatus: 'active'
      };

      const mockInvoices = [
        {
          id: 'INV-2024-001',
          invoiceNumber: 'FF-INV-20241201',
          status: 'paid',
          amount: 12500.00,
          issueDate: '2024-12-01T00:00:00Z',
          dueDate: '2024-12-31T00:00:00Z',
          paidDate: '2024-12-05T14:30:00Z',
          period: 'November 2024',
          deliveries: 156,
          services: ['Standard Delivery', 'Express Delivery', 'Warehouse Storage'],
          breakdown: {
            standardDelivery: { count: 120, rate: 8.50, total: 1020.00 },
            expressDelivery: { count: 36, rate: 15.00, total: 540.00 },
            warehouseStorage: { count: 1, rate: 2500.00, total: 2500.00 },
            fuelSurcharge: { rate: 0.12, total: 187.20 },
            taxes: { rate: 0.08, total: 339.78 }
          }
        },
        {
          id: 'INV-2024-002',
          invoiceNumber: 'FF-INV-20241205',
          status: 'pending',
          amount: 8234.75,
          issueDate: '2024-12-05T00:00:00Z',
          dueDate: '2025-01-04T00:00:00Z',
          period: 'December 2024 (Partial)',
          deliveries: 98,
          services: ['Standard Delivery', 'Express Delivery', 'Returns Processing'],
          breakdown: {
            standardDelivery: { count: 75, rate: 8.50, total: 637.50 },
            expressDelivery: { count: 23, rate: 15.00, total: 345.00 },
            returnsProcessing: { count: 12, rate: 25.00, total: 300.00 },
            fuelSurcharge: { rate: 0.12, total: 153.90 },
            taxes: { rate: 0.08, total: 115.15 }
          }
        },
        {
          id: 'INV-2024-003',
          invoiceNumber: 'FF-INV-20241120',
          status: 'overdue',
          amount: 6890.25,
          issueDate: '2024-11-20T00:00:00Z',
          dueDate: '2024-12-20T00:00:00Z',
          period: 'October 2024',
          deliveries: 89,
          services: ['Standard Delivery', 'Warehouse Storage'],
          breakdown: {
            standardDelivery: { count: 89, rate: 8.50, total: 756.50 },
            warehouseStorage: { count: 1, rate: 2500.00, total: 2500.00 },
            fuelSurcharge: { rate: 0.12, total: 90.68 },
            taxes: { rate: 0.08, total: 267.77 }
          }
        }
      ];

      const mockPayments = [
        {
          id: 'PAY-001',
          amount: 12500.00,
          date: '2024-12-05T14:30:00Z',
          method: 'ACH Transfer',
          status: 'completed',
          invoiceNumber: 'FF-INV-20241201',
          reference: 'ACH-20241205-001',
          processingFee: 0.00
        },
        {
          id: 'PAY-002',
          amount: 15600.00,
          date: '2024-11-28T10:15:00Z',
          method: 'Wire Transfer',
          status: 'completed',
          invoiceNumber: 'FF-INV-20241101',
          reference: 'WIRE-20241128-002',
          processingFee: 25.00
        },
        {
          id: 'PAY-003',
          amount: 8234.75,
          date: '2024-12-10T09:00:00Z',
          method: 'Credit Card',
          status: 'pending',
          invoiceNumber: 'FF-INV-20241205',
          reference: 'CC-20241210-003',
          processingFee: 246.04
        }
      ];

      setBillingData(mockBillingOverview);
      setInvoices(mockInvoices);
      setPayments(mockPayments);
    } catch (error) {
      Alert.alert('Error', 'Failed to load billing data');
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadBillingData();
    setIsRefreshing(false);
  };

  const handlePayInvoice = (invoice) => {
    Alert.alert(
      'Pay Invoice',
      `Pay invoice ${invoice.invoiceNumber} for $${invoice.amount.toFixed(2)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Pay Now', onPress: () => processPayment(invoice) }
      ]
    );
  };

  const processPayment = (invoice) => {
    Alert.alert('Payment Processed', `Payment of $${invoice.amount.toFixed(2)} has been processed successfully.`);
    // Update invoice status
    setInvoices(prev => prev.map(inv => 
      inv.id === invoice.id ? { ...inv, status: 'paid', paidDate: new Date().toISOString() } : inv
    ));
  };

  const handleDownloadInvoice = (invoice) => {
    Alert.alert('Download Invoice', `Invoice ${invoice.invoiceNumber} PDF has been downloaded.`);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid': return Colors.success;
      case 'pending': return Colors.warning;
      case 'overdue': return Colors.error;
      case 'completed': return Colors.success;
      default: return Colors.textSecondary;
    }
  };

  const renderTabButton = (tab, title, icon) => (
    <TouchableOpacity
      style={[styles.tabButton, activeTab === tab && styles.activeTab]}
      onPress={() => setActiveTab(tab)}
    >
      <Text style={styles.tabIcon}>{icon}</Text>
      <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  const renderOverviewTab = () => (
    <ScrollView 
      style={styles.tabContent}
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />}
      showsVerticalScrollIndicator={false}
    >
      {/* Account Summary */}
      <Card style={styles.summaryCard}>
        <Text style={styles.sectionTitle}>Account Summary</Text>
        
        <View style={styles.balanceSection}>
          <View style={styles.balanceItem}>
            <Text style={styles.balanceLabel}>Current Balance</Text>
            <Text style={[styles.balanceValue, { color: Colors.error }]}>
              ${billingData.currentBalance?.toFixed(2)}
            </Text>
          </View>
          
          <View style={styles.balanceItem}>
            <Text style={styles.balanceLabel}>Available Credit</Text>
            <Text style={[styles.balanceValue, { color: Colors.success }]}>
              ${billingData.availableCredit?.toFixed(2)}
            </Text>
          </View>
        </View>

        <View style={styles.creditInfo}>
          <Text style={styles.creditLabel}>Credit Limit: ${billingData.creditLimit?.toFixed(2)}</Text>
          <View style={styles.creditBar}>
            <View 
              style={[
                styles.creditUsed, 
                { width: `${((billingData.creditLimit - billingData.availableCredit) / billingData.creditLimit) * 100}%` }
              ]} 
            />
          </View>
        </View>
      </Card>

      {/* Monthly Overview */}
      <Card style={styles.monthlyCard}>
        <Text style={styles.sectionTitle}>This Month</Text>
        
        <View style={styles.monthlyStats}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>${billingData.monthlySpend?.toFixed(2)}</Text>
            <Text style={styles.statLabel}>Monthly Spend</Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {new Date(billingData.nextBillingDate).toLocaleDateString()}
            </Text>
            <Text style={styles.statLabel}>Next Billing</Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{billingData.paymentTerms}</Text>
            <Text style={styles.statLabel}>Payment Terms</Text>
          </View>
        </View>
      </Card>

      {/* Recent Activity */}
      <Card style={styles.activityCard}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        
        <View style={styles.activityItem}>
          <Text style={styles.activityIcon}>💳</Text>
          <View style={styles.activityContent}>
            <Text style={styles.activityTitle}>Last Payment</Text>
            <Text style={styles.activityDescription}>
              ${billingData.lastPayment?.amount.toFixed(2)} via {billingData.lastPayment?.method}
            </Text>
            <Text style={styles.activityDate}>
              {new Date(billingData.lastPayment?.date).toLocaleDateString()}
            </Text>
          </View>
        </View>
      </Card>

      {/* Quick Actions */}
      <Card style={styles.actionsCard}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionIcon}>💳</Text>
            <Text style={styles.actionText}>Make Payment</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionIcon}>📊</Text>
            <Text style={styles.actionText}>Usage Report</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionIcon}>⚙️</Text>
            <Text style={styles.actionText}>Billing Settings</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionIcon}>📞</Text>
            <Text style={styles.actionText}>Contact Support</Text>
          </TouchableOpacity>
        </View>
      </Card>
    </ScrollView>
  );

  const renderInvoicesTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {invoices.map(invoice => (
        <Card key={invoice.id} style={styles.invoiceCard}>
          <View style={styles.invoiceHeader}>
            <View style={styles.invoiceInfo}>
              <Text style={styles.invoiceNumber}>{invoice.invoiceNumber}</Text>
              <Text style={styles.invoicePeriod}>{invoice.period}</Text>
            </View>
            
            <View style={styles.invoiceStatus}>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(invoice.status) + '20' }]}>
                <Text style={[styles.statusText, { color: getStatusColor(invoice.status) }]}>
                  {invoice.status.toUpperCase()}
                </Text>
              </View>
              <Text style={styles.invoiceAmount}>${invoice.amount.toFixed(2)}</Text>
            </View>
          </View>

          <View style={styles.invoiceDetails}>
            <Text style={styles.invoiceMeta}>
              📅 Issued: {new Date(invoice.issueDate).toLocaleDateString()}
            </Text>
            <Text style={styles.invoiceMeta}>
              📅 Due: {new Date(invoice.dueDate).toLocaleDateString()}
            </Text>
            {invoice.paidDate && (
              <Text style={styles.invoiceMeta}>
                ✅ Paid: {new Date(invoice.paidDate).toLocaleDateString()}
              </Text>
            )}
            <Text style={styles.invoiceMeta}>
              📦 Deliveries: {invoice.deliveries}
            </Text>
          </View>

          <View style={styles.servicesList}>
            <Text style={styles.servicesTitle}>Services:</Text>
            {invoice.services.map((service, index) => (
              <Text key={index} style={styles.serviceItem}>• {service}</Text>
            ))}
          </View>

          <View style={styles.invoiceActions}>
            <TouchableOpacity 
              style={styles.downloadButton}
              onPress={() => handleDownloadInvoice(invoice)}
            >
              <Text style={styles.downloadButtonText}>📄 Download PDF</Text>
            </TouchableOpacity>
            
            {invoice.status !== 'paid' && (
              <Button
                title="Pay Now"
                onPress={() => handlePayInvoice(invoice)}
                style={styles.payButton}
              />
            )}
          </View>
        </Card>
      ))}
    </ScrollView>
  );

  const renderPaymentsTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {payments.map(payment => (
        <Card key={payment.id} style={styles.paymentCard}>
          <View style={styles.paymentHeader}>
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentAmount}>${payment.amount.toFixed(2)}</Text>
              <Text style={styles.paymentMethod}>{payment.method}</Text>
            </View>
            
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(payment.status) + '20' }]}>
              <Text style={[styles.statusText, { color: getStatusColor(payment.status) }]}>
                {payment.status.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.paymentDetails}>
            <Text style={styles.paymentMeta}>
              📅 Date: {new Date(payment.date).toLocaleDateString()}
            </Text>
            <Text style={styles.paymentMeta}>
              📄 Invoice: {payment.invoiceNumber}
            </Text>
            <Text style={styles.paymentMeta}>
              🔗 Reference: {payment.reference}
            </Text>
            {payment.processingFee > 0 && (
              <Text style={styles.paymentMeta}>
                💰 Processing Fee: ${payment.processingFee.toFixed(2)}
              </Text>
            )}
          </View>
        </Card>
      ))}
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Billing & Invoicing</Text>
        <Text style={styles.subtitle}>B2B financial management</Text>
      </View>

      <View style={styles.tabContainer}>
        {renderTabButton('overview', 'Overview', '📊')}
        {renderTabButton('invoices', 'Invoices', '📄')}
        {renderTabButton('payments', 'Payments', '💳')}
      </View>

      <View style={styles.content}>
        {activeTab === 'overview' && renderOverviewTab()}
        {activeTab === 'invoices' && renderInvoicesTab()}
        {activeTab === 'payments' && renderPaymentsTab()}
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
    padding: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tabButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  tabIcon: {
    fontSize: 16,
    marginBottom: Spacing.xs,
  },
  tabText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
  },
  activeTabText: {
    color: Colors.primary,
    fontWeight: Typography.fontWeight.medium,
  },
  content: {
    flex: 1,
  },
  tabContent: {
    flex: 1,
    padding: Spacing.sm,
  },
  summaryCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  balanceSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  balanceItem: {
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  balanceValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
  },
  creditInfo: {
    marginTop: Spacing.md,
  },
  creditLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  creditBar: {
    height: 8,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 4,
    overflow: 'hidden',
  },
  creditUsed: {
    height: '100%',
    backgroundColor: Colors.warning,
  },
  monthlyCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  monthlyStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  statLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  activityCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activityIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
  activityDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  activityDate: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  actionsCard: {
    padding: Spacing.md,
  },
  actionButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  actionButton: {
    width: '48%',
    backgroundColor: Colors.backgroundSecondary,
    padding: Spacing.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: Spacing.sm,
  },
  actionText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  invoiceCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  invoiceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  invoiceInfo: {
    flex: 1,
  },
  invoiceNumber: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  invoicePeriod: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  invoiceStatus: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
    marginBottom: Spacing.xs,
  },
  statusText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
  },
  invoiceAmount: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  invoiceDetails: {
    marginBottom: Spacing.md,
  },
  invoiceMeta: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  servicesList: {
    marginBottom: Spacing.md,
  },
  servicesTitle: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  serviceItem: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginLeft: Spacing.sm,
  },
  invoiceActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  downloadButton: {
    flex: 1,
    backgroundColor: Colors.backgroundSecondary,
    padding: Spacing.sm,
    borderRadius: 8,
    alignItems: 'center',
  },
  downloadButtonText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  payButton: {
    flex: 1,
  },
  paymentCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentAmount: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  paymentMethod: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  paymentDetails: {
    gap: Spacing.xs,
  },
  paymentMeta: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
});

export default BillingInvoicingScreen;
