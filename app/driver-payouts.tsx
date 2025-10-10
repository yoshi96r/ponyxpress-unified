import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet, TextInput, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface DriverPayout {
  id: string;
  driverId: string;
  driverName: string;
  driverEmail: string;
  payPeriod: string;
  startDate: string;
  endDate: string;
  status: 'pending' | 'processing' | 'paid' | 'failed' | 'cancelled';
  totalDeliveries: number;
  totalMiles: number;
  basePayment: number;
  bonuses: number;
  deductions: number;
  totalPayout: number;
  paymentMethod: 'bank_transfer' | 'paypal' | 'check' | 'cash';
  paymentDate?: string;
  transactionId?: string;
  breakdown: PayoutBreakdown[];
}

interface PayoutBreakdown {
  id: string;
  type: 'delivery' | 'mileage' | 'bonus' | 'deduction';
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

interface PayoutStats {
  totalPaidOut: number;
  pendingPayouts: number;
  activeDrivers: number;
  averagePayout: number;
  thisMonthTotal: number;
  lastMonthTotal: number;
}

export default function DriverPayouts() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [payouts, setPayouts] = useState<DriverPayout[]>([]);
  const [stats, setStats] = useState<PayoutStats | null>(null);
  const [activeTab, setActiveTab] = useState<'payouts' | 'stats' | 'process'>('payouts');
  const [selectedPayout, setSelectedPayout] = useState<DriverPayout | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | DriverPayout['status']>('all');

  useEffect(() => {
    loadUserData();
    loadPayouts();
    loadStats();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadPayouts = async () => {
    // Mock payouts data
    const mockPayouts: DriverPayout[] = [
      {
        id: 'PAYOUT-001',
        driverId: 'DRV-001',
        driverName: 'Alex Rodriguez',
        driverEmail: 'alex@fairflow.com',
        payPeriod: 'Week 3, January 2024',
        startDate: '2024-01-15T00:00:00Z',
        endDate: '2024-01-21T23:59:59Z',
        status: 'paid',
        totalDeliveries: 45,
        totalMiles: 320,
        basePayment: 675.00,
        bonuses: 125.00,
        deductions: 25.00,
        totalPayout: 775.00,
        paymentMethod: 'bank_transfer',
        paymentDate: '2024-01-22T10:00:00Z',
        transactionId: 'TXN-001',
        breakdown: [
          {
            id: 'BRK-001',
            type: 'delivery',
            description: 'Standard Deliveries',
            quantity: 35,
            rate: 15.00,
            amount: 525.00
          },
          {
            id: 'BRK-002',
            type: 'delivery',
            description: 'Express Deliveries',
            quantity: 10,
            rate: 25.00,
            amount: 250.00
          },
          {
            id: 'BRK-003',
            type: 'mileage',
            description: 'Mileage Reimbursement',
            quantity: 320,
            rate: 0.625,
            amount: 200.00
          },
          {
            id: 'BRK-004',
            type: 'bonus',
            description: 'Performance Bonus',
            quantity: 1,
            rate: 125.00,
            amount: 125.00
          },
          {
            id: 'BRK-005',
            type: 'deduction',
            description: 'Fuel Advance',
            quantity: 1,
            rate: 25.00,
            amount: -25.00
          }
        ]
      },
      {
        id: 'PAYOUT-002',
        driverId: 'DRV-002',
        driverName: 'Sarah Johnson',
        driverEmail: 'sarah@fairflow.com',
        payPeriod: 'Week 3, January 2024',
        startDate: '2024-01-15T00:00:00Z',
        endDate: '2024-01-21T23:59:59Z',
        status: 'processing',
        totalDeliveries: 38,
        totalMiles: 285,
        basePayment: 570.00,
        bonuses: 75.00,
        deductions: 0.00,
        totalPayout: 645.00,
        paymentMethod: 'paypal',
        breakdown: [
          {
            id: 'BRK-006',
            type: 'delivery',
            description: 'Standard Deliveries',
            quantity: 30,
            rate: 15.00,
            amount: 450.00
          },
          {
            id: 'BRK-007',
            type: 'delivery',
            description: 'Express Deliveries',
            quantity: 8,
            rate: 25.00,
            amount: 200.00
          },
          {
            id: 'BRK-008',
            type: 'mileage',
            description: 'Mileage Reimbursement',
            quantity: 285,
            rate: 0.625,
            amount: 178.13
          },
          {
            id: 'BRK-009',
            type: 'bonus',
            description: 'Customer Rating Bonus',
            quantity: 1,
            rate: 75.00,
            amount: 75.00
          }
        ]
      },
      {
        id: 'PAYOUT-003',
        driverId: 'DRV-003',
        driverName: 'Mike Chen',
        driverEmail: 'mike@fairflow.com',
        payPeriod: 'Week 3, January 2024',
        startDate: '2024-01-15T00:00:00Z',
        endDate: '2024-01-21T23:59:59Z',
        status: 'pending',
        totalDeliveries: 52,
        totalMiles: 410,
        basePayment: 780.00,
        bonuses: 200.00,
        deductions: 50.00,
        totalPayout: 930.00,
        paymentMethod: 'bank_transfer',
        breakdown: [
          {
            id: 'BRK-010',
            type: 'delivery',
            description: 'Standard Deliveries',
            quantity: 40,
            rate: 15.00,
            amount: 600.00
          },
          {
            id: 'BRK-011',
            type: 'delivery',
            description: 'Express Deliveries',
            quantity: 12,
            rate: 25.00,
            amount: 300.00
          },
          {
            id: 'BRK-012',
            type: 'mileage',
            description: 'Mileage Reimbursement',
            quantity: 410,
            rate: 0.625,
            amount: 256.25
          },
          {
            id: 'BRK-013',
            type: 'bonus',
            description: 'Top Performer Bonus',
            quantity: 1,
            rate: 200.00,
            amount: 200.00
          },
          {
            id: 'BRK-014',
            type: 'deduction',
            description: 'Equipment Damage',
            quantity: 1,
            rate: 50.00,
            amount: -50.00
          }
        ]
      }
    ];
    setPayouts(mockPayouts);
  };

  const loadStats = async () => {
    // Calculate stats from payouts
    const totalPaidOut = payouts.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.totalPayout, 0);
    const pendingPayouts = payouts.filter(p => p.status === 'pending' || p.status === 'processing').reduce((sum, p) => sum + p.totalPayout, 0);
    
    const mockStats: PayoutStats = {
      totalPaidOut: totalPaidOut || 25750.00,
      pendingPayouts: pendingPayouts || 1575.00,
      activeDrivers: 15,
      averagePayout: 685.50,
      thisMonthTotal: 12450.00,
      lastMonthTotal: 11890.00
    };
    setStats(mockStats);
  };

  if (!permissionService.hasPermission('driver_payouts')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="wallet" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Driver Payouts Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires driver payouts permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const handlePayoutAction = (payoutId: string, action: 'approve' | 'process' | 'cancel' | 'retry') => {
    const payout = payouts.find(p => p.id === payoutId);
    if (!payout) return;

    switch (action) {
      case 'approve':
        setPayouts(prev => prev.map(p => 
          p.id === payoutId ? { ...p, status: 'processing' } : p
        ));
        Alert.alert('Payout Approved', `Payout for ${payout.driverName} has been approved for processing`);
        break;
      case 'process':
        setPayouts(prev => prev.map(p => 
          p.id === payoutId ? { 
            ...p, 
            status: 'paid',
            paymentDate: new Date().toISOString(),
            transactionId: 'TXN-' + Date.now()
          } : p
        ));
        Alert.alert('Payout Processed', `Payment of $${payout.totalPayout.toFixed(2)} has been sent to ${payout.driverName}`);
        break;
      case 'cancel':
        setPayouts(prev => prev.map(p => 
          p.id === payoutId ? { ...p, status: 'cancelled' } : p
        ));
        Alert.alert('Payout Cancelled', `Payout for ${payout.driverName} has been cancelled`);
        break;
      case 'retry':
        setPayouts(prev => prev.map(p => 
          p.id === payoutId ? { ...p, status: 'processing' } : p
        ));
        Alert.alert('Payout Retry', `Retrying payment for ${payout.driverName}`);
        break;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#FF9500';
      case 'processing': return '#007AFF';
      case 'paid': return '#34C759';
      case 'failed': return '#FF3B30';
      case 'cancelled': return '#8E8E93';
      default: return theme.colors.text.secondary;
    }
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'bank_transfer': return 'card';
      case 'paypal': return 'logo-paypal';
      case 'check': return 'document';
      case 'cash': return 'cash';
      default: return 'wallet';
    }
  };

  const filteredPayouts = filterStatus === 'all' 
    ? payouts 
    : payouts.filter(p => p.status === filterStatus);

  const renderPayoutCard = (payout: DriverPayout) => (
    <View key={payout.id} style={styles.payoutCard}>
      <View style={styles.payoutHeader}>
        <View style={styles.payoutInfo}>
          <Text style={styles.driverName}>{payout.driverName}</Text>
          <Text style={styles.payPeriod}>{payout.payPeriod}</Text>
          <Text style={styles.deliveryStats}>
            {payout.totalDeliveries} deliveries • {payout.totalMiles} miles
          </Text>
        </View>
        <View style={styles.payoutMeta}>
          <Text style={styles.payoutAmount}>${payout.totalPayout.toFixed(2)}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(payout.status) }]}>
            <Text style={styles.statusText}>{payout.status.toUpperCase()}</Text>
          </View>
          <View style={styles.paymentMethodContainer}>
            <Ionicons 
              name={getPaymentMethodIcon(payout.paymentMethod) as any} 
              size={16} 
              color={theme.colors.text.secondary} 
            />
            <Text style={styles.paymentMethodText}>
              {payout.paymentMethod.replace('_', ' ').toUpperCase()}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.payoutBreakdown}>
        <View style={styles.breakdownItem}>
          <Text style={styles.breakdownLabel}>Base Pay:</Text>
          <Text style={styles.breakdownValue}>${payout.basePayment.toFixed(2)}</Text>
        </View>
        <View style={styles.breakdownItem}>
          <Text style={styles.breakdownLabel}>Bonuses:</Text>
          <Text style={[styles.breakdownValue, { color: '#34C759' }]}>+${payout.bonuses.toFixed(2)}</Text>
        </View>
        <View style={styles.breakdownItem}>
          <Text style={styles.breakdownLabel}>Deductions:</Text>
          <Text style={[styles.breakdownValue, { color: '#FF3B30' }]}>-${payout.deductions.toFixed(2)}</Text>
        </View>
      </View>

      {payout.paymentDate && (
        <View style={styles.paymentInfo}>
          <Text style={styles.paymentDate}>
            Paid: {new Date(payout.paymentDate).toLocaleDateString()}
          </Text>
          {payout.transactionId && (
            <Text style={styles.transactionId}>ID: {payout.transactionId}</Text>
          )}
        </View>
      )}

      <View style={styles.payoutActions}>
        {payout.status === 'pending' && (
          <>
            <TouchableOpacity
              style={[styles.actionButton, styles.approveButton]}
              onPress={() => handlePayoutAction(payout.id, 'approve')}
            >
              <Ionicons name="checkmark" size={16} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Approve</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.cancelButton]}
              onPress={() => handlePayoutAction(payout.id, 'cancel')}
            >
              <Ionicons name="close" size={16} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Cancel</Text>
            </TouchableOpacity>
          </>
        )}
        {payout.status === 'processing' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.processButton]}
            onPress={() => handlePayoutAction(payout.id, 'process')}
          >
            <Ionicons name="send" size={16} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Process Payment</Text>
          </TouchableOpacity>
        )}
        {payout.status === 'failed' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.retryButton]}
            onPress={() => handlePayoutAction(payout.id, 'retry')}
          >
            <Ionicons name="refresh" size={16} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Retry</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.actionButton, styles.viewButton]}
          onPress={() => setSelectedPayout(payout)}
        >
          <Ionicons name="eye" size={16} color="#FFFFFF" />
          <Text style={styles.actionButtonText}>Details</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderStats = () => (
    <ScrollView style={styles.statsContainer}>
      {stats && (
        <>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Ionicons name="trending-up" size={24} color="#34C759" />
              <Text style={styles.statValue}>${stats.totalPaidOut.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Total Paid Out</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="time" size={24} color="#FF9500" />
              <Text style={styles.statValue}>${stats.pendingPayouts.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Pending Payouts</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="people" size={24} color="#007AFF" />
              <Text style={styles.statValue}>{stats.activeDrivers}</Text>
              <Text style={styles.statLabel}>Active Drivers</Text>
            </View>
          </View>

          <View style={styles.averageSection}>
            <Text style={styles.sectionTitle}>Average Payout</Text>
            <View style={styles.averageCard}>
              <Text style={styles.averageValue}>${stats.averagePayout.toFixed(2)}</Text>
              <Text style={styles.averageLabel}>per driver per week</Text>
            </View>
          </View>

          <View style={styles.monthlySection}>
            <Text style={styles.sectionTitle}>Monthly Comparison</Text>
            <View style={styles.monthlyGrid}>
              <View style={styles.monthlyCard}>
                <Text style={styles.monthlyValue}>${stats.thisMonthTotal.toLocaleString()}</Text>
                <Text style={styles.monthlyLabel}>This Month</Text>
              </View>
              <View style={styles.monthlyCard}>
                <Text style={styles.monthlyValue}>${stats.lastMonthTotal.toLocaleString()}</Text>
                <Text style={styles.monthlyLabel}>Last Month</Text>
              </View>
              <View style={styles.monthlyCard}>
                <Text style={[
                  styles.monthlyValue,
                  { color: stats.thisMonthTotal > stats.lastMonthTotal ? '#34C759' : '#FF3B30' }
                ]}>
                  {stats.thisMonthTotal > stats.lastMonthTotal ? '+' : ''}
                  {(((stats.thisMonthTotal - stats.lastMonthTotal) / stats.lastMonthTotal) * 100).toFixed(1)}%
                </Text>
                <Text style={styles.monthlyLabel}>Change</Text>
              </View>
            </View>
          </View>

          <View style={styles.quickActionsSection}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.quickActions}>
              <TouchableOpacity style={styles.quickActionButton}>
                <Ionicons name="add" size={20} color="#FFFFFF" />
                <Text style={styles.quickActionText}>Process All Pending</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickActionButton}>
                <Ionicons name="download" size={20} color="#FFFFFF" />
                <Text style={styles.quickActionText}>Export Report</Text>
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );

  const renderPayoutModal = () => (
    <Modal
      visible={!!selectedPayout}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setSelectedPayout(null)}
    >
      {selectedPayout && (
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Payout Details</Text>
            <TouchableOpacity onPress={() => setSelectedPayout(null)}>
              <Ionicons name="close" size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.driverSection}>
              <Text style={styles.modalDriverName}>{selectedPayout.driverName}</Text>
              <Text style={styles.modalDriverEmail}>{selectedPayout.driverEmail}</Text>
              <Text style={styles.modalPayPeriod}>{selectedPayout.payPeriod}</Text>
              <Text style={styles.modalDateRange}>
                {new Date(selectedPayout.startDate).toLocaleDateString()} - {new Date(selectedPayout.endDate).toLocaleDateString()}
              </Text>
            </View>

            <View style={styles.breakdownSection}>
              <Text style={styles.sectionTitle}>Detailed Breakdown</Text>
              {selectedPayout.breakdown.map((item) => (
                <View key={item.id} style={styles.breakdownDetailItem}>
                  <View style={styles.breakdownDetailHeader}>
                    <Text style={styles.breakdownDetailDescription}>{item.description}</Text>
                    <Text style={[
                      styles.breakdownDetailAmount,
                      { color: item.amount < 0 ? '#FF3B30' : '#34C759' }
                    ]}>
                      {item.amount < 0 ? '-' : '+'}${Math.abs(item.amount).toFixed(2)}
                    </Text>
                  </View>
                  <Text style={styles.breakdownDetailCalc}>
                    {item.quantity} × ${item.rate.toFixed(2)} = ${item.amount.toFixed(2)}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.totalsSection}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Base Payment:</Text>
                <Text style={styles.totalValue}>${selectedPayout.basePayment.toFixed(2)}</Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Bonuses:</Text>
                <Text style={[styles.totalValue, { color: '#34C759' }]}>+${selectedPayout.bonuses.toFixed(2)}</Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Deductions:</Text>
                <Text style={[styles.totalValue, { color: '#FF3B30' }]}>-${selectedPayout.deductions.toFixed(2)}</Text>
              </View>
              <View style={[styles.totalRow, styles.grandTotalRow]}>
                <Text style={styles.grandTotalLabel}>Total Payout:</Text>
                <Text style={styles.grandTotalValue}>${selectedPayout.totalPayout.toFixed(2)}</Text>
              </View>
            </View>

            <View style={styles.paymentDetailsSection}>
              <Text style={styles.sectionTitle}>Payment Details</Text>
              <Text style={styles.paymentDetailText}>
                Method: {selectedPayout.paymentMethod.replace('_', ' ').toUpperCase()}
              </Text>
              <Text style={styles.paymentDetailText}>
                Status: {selectedPayout.status.toUpperCase()}
              </Text>
              {selectedPayout.paymentDate && (
                <Text style={styles.paymentDetailText}>
                  Paid: {new Date(selectedPayout.paymentDate).toLocaleDateString()}
                </Text>
              )}
              {selectedPayout.transactionId && (
                <Text style={styles.paymentDetailText}>
                  Transaction ID: {selectedPayout.transactionId}
                </Text>
              )}
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.downloadButton}>
              <Ionicons name="download" size={20} color="#FFFFFF" />
              <Text style={styles.downloadButtonText}>Download Statement</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.emailButton}>
              <Ionicons name="mail" size={20} color="#FFFFFF" />
              <Text style={styles.emailButtonText}>Email Driver</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Driver Payouts</Text>
        <TouchableOpacity style={styles.processAllButton}>
          <Ionicons name="flash" size={20} color="#FFFFFF" />
          <Text style={styles.processAllButtonText}>Process All</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabContainer}>
        {[
          { key: 'payouts', label: 'Payouts', icon: 'wallet' },
          { key: 'stats', label: 'Statistics', icon: 'analytics' },
          { key: 'process', label: 'Bulk Process', icon: 'flash' }
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key as any)}
          >
            <Ionicons 
              name={tab.icon as any} 
              size={20} 
              color={activeTab === tab.key ? theme.colors.accent : theme.colors.text.secondary} 
            />
            <Text style={[
              styles.tabText,
              { color: activeTab === tab.key ? theme.colors.accent : theme.colors.text.secondary }
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 'payouts' && (
        <>
          <View style={styles.filterContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {[
                { key: 'all', label: 'All' },
                { key: 'pending', label: 'Pending' },
                { key: 'processing', label: 'Processing' },
                { key: 'paid', label: 'Paid' },
                { key: 'failed', label: 'Failed' },
                { key: 'cancelled', label: 'Cancelled' }
              ].map((filter) => (
                <TouchableOpacity
                  key={filter.key}
                  style={[
                    styles.filterButton,
                    filterStatus === filter.key && styles.filterButtonActive
                  ]}
                  onPress={() => setFilterStatus(filter.key as any)}
                >
                  <Text style={[
                    styles.filterButtonText,
                    { color: filterStatus === filter.key ? '#FFFFFF' : theme.colors.text.primary }
                  ]}>
                    {filter.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <ScrollView style={styles.payoutsContainer}>
            {filteredPayouts.map(renderPayoutCard)}
            
            {filteredPayouts.length === 0 && (
              <View style={styles.emptyState}>
                <Ionicons name="wallet-outline" size={64} color={theme.colors.text.secondary} />
                <Text style={styles.emptyStateText}>No Payouts Found</Text>
                <Text style={styles.emptyStateSubtext}>
                  {filterStatus === 'all' ? 'No payouts have been generated yet' : `No ${filterStatus} payouts found`}
                </Text>
              </View>
            )}
          </ScrollView>
        </>
      )}

      {activeTab === 'stats' && renderStats()}
      
      {activeTab === 'process' && (
        <View style={styles.processContainer}>
          <View style={styles.comingSoon}>
            <Ionicons name="flash" size={64} color={theme.colors.text.secondary} />
            <Text style={styles.comingSoonText}>Bulk Processing Coming Soon</Text>
            <Text style={styles.comingSoonSubtext}>Advanced bulk payout processing will be available in the next update</Text>
          </View>
        </View>
      )}

      {renderPayoutModal()}
    </View>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  accessDeniedText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 16,
    textAlign: 'center',
  },
  accessDeniedSubtext: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
  backButton: {
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: theme.colors.accent,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  processAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FF9500',
    borderRadius: 8,
    gap: 4,
  },
  processAllButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.accent,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  filterContainer: {
    padding: 16,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: theme.colors.background.primary,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  filterButtonActive: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  payoutsContainer: {
    flex: 1,
    padding: 16,
  },
  payoutCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  payoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  payoutInfo: {
    flex: 1,
  },
  driverName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  payPeriod: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  deliveryStats: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  payoutMeta: {
    alignItems: 'flex-end',
    gap: 8,
  },
  payoutAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  paymentMethodContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  paymentMethodText: {
    fontSize: 10,
    color: theme.colors.text.secondary,
  },
  payoutBreakdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  breakdownItem: {
    alignItems: 'center',
  },
  breakdownLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  breakdownValue: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: 2,
  },
  paymentInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  paymentDate: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  transactionId: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  payoutActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 6,
    gap: 4,
  },
  approveButton: {
    backgroundColor: '#34C759',
  },
  processButton: {
    backgroundColor: '#007AFF',
  },
  cancelButton: {
    backgroundColor: '#FF3B30',
  },
  retryButton: {
    backgroundColor: '#FF9500',
  },
  viewButton: {
    backgroundColor: '#8E8E93',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  statsContainer: {
    flex: 1,
    padding: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginTop: 4,
  },
  averageSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  averageCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  averageValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  averageLabel: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  monthlySection: {
    marginBottom: 24,
  },
  monthlyGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  monthlyCard: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  monthlyValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  monthlyLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  quickActionsSection: {
    marginBottom: 24,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
  },
  quickActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: theme.colors.accent,
    borderRadius: 8,
    gap: 8,
  },
  quickActionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 16,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
  processContainer: {
    flex: 1,
  },
  comingSoon: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  comingSoonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 16,
    textAlign: 'center',
  },
  comingSoonSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  driverSection: {
    marginBottom: 24,
  },
  modalDriverName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  modalDriverEmail: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  modalPayPeriod: {
    fontSize: 16,
    color: theme.colors.text.primary,
    marginTop: 8,
  },
  modalDateRange: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  breakdownSection: {
    marginBottom: 24,
  },
  breakdownDetailItem: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  breakdownDetailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  breakdownDetailDescription: {
    fontSize: 14,
    color: theme.colors.text.primary,
    flex: 1,
  },
  breakdownDetailAmount: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  breakdownDetailCalc: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  totalsSection: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  totalLabel: {
    fontSize: 14,
    color: theme.colors.text.primary,
  },
  totalValue: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  grandTotalRow: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    marginTop: 8,
    paddingTop: 8,
  },
  grandTotalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  grandTotalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  paymentDetailsSection: {
    marginBottom: 24,
  },
  paymentDetailText: {
    fontSize: 14,
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  modalActions: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  downloadButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    gap: 8,
  },
  downloadButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  emailButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    backgroundColor: '#34C759',
    borderRadius: 8,
    gap: 8,
  },
  emailButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
