import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet, TextInput, Modal, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface PaymentGateway {
  id: string;
  name: string;
  provider: 'mock_payment' | 'open_payment' | 'local_payment' | 'crypto_payment' | 'bank_transfer';
  status: 'active' | 'inactive' | 'testing' | 'error';
  isDefault: boolean;
  supportedMethods: PaymentMethod[];
  fees: GatewayFees;
  configuration: GatewayConfig;
  lastTransaction?: string;
  monthlyVolume: number;
  totalFees: number;
}

interface PaymentMethod {
  type: 'credit_card' | 'debit_card' | 'bank_transfer' | 'digital_wallet' | 'crypto';
  enabled: boolean;
  processingFee: number;
}

interface GatewayFees {
  transactionFee: number;
  percentageFee: number;
  monthlyFee: number;
  chargebackFee: number;
}

interface GatewayConfig {
  apiKey?: string;
  secretKey?: string;
  webhookUrl?: string;
  testMode: boolean;
  currency: string;
  autoCapture: boolean;
  refundPolicy: 'instant' | 'manual' | 'delayed';
}

interface Transaction {
  id: string;
  gatewayId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded' | 'disputed';
  paymentMethod: string;
  customerEmail: string;
  timestamp: string;
  fees: number;
  gatewayResponse?: string;
}

export default function PaymentGateway() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [gateways, setGateways] = useState<PaymentGateway[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeTab, setActiveTab] = useState<'gateways' | 'transactions' | 'settings'>('gateways');
  const [selectedGateway, setSelectedGateway] = useState<PaymentGateway | null>(null);
  const [showConfigModal, setShowConfigModal] = useState(false);

  useEffect(() => {
    loadUserData();
    loadGateways();
    loadTransactions();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadGateways = async () => {
    // Mock payment gateways data
    const mockGateways: PaymentGateway[] = [
      {
        id: 'GW-001',
        name: 'Mock Payment Gateway',
        provider: 'mock_payment',
        status: 'active',
        isDefault: true,
        supportedMethods: [
          { type: 'credit_card', enabled: true, processingFee: 0.30 },
          { type: 'debit_card', enabled: true, processingFee: 0.25 },
          { type: 'digital_wallet', enabled: true, processingFee: 0.35 },
          { type: 'bank_transfer', enabled: false, processingFee: 0.80 }
        ],
        fees: {
          transactionFee: 0.30,
          percentageFee: 2.9,
          monthlyFee: 0,
          chargebackFee: 15.00
        },
        configuration: {
          apiKey: 'pk_live_***************',
          secretKey: 'sk_live_***************',
          webhookUrl: 'https://api.fairflow.com/webhooks/mock_payment',
          testMode: false,
          currency: 'USD',
          autoCapture: true,
          refundPolicy: 'instant'
        },
        lastTransaction: '2024-01-15T14:30:00Z',
        monthlyVolume: 125750.00,
        totalFees: 3847.25
      },
      {
        id: 'GW-002',
        name: 'PayPal Business',
        provider: 'paypal',
        status: 'active',
        isDefault: false,
        supportedMethods: [
          { type: 'credit_card', enabled: true, processingFee: 0.30 },
          { type: 'digital_wallet', enabled: true, processingFee: 0.30 },
          { type: 'bank_transfer', enabled: true, processingFee: 0.50 }
        ],
        fees: {
          transactionFee: 0.30,
          percentageFee: 2.9,
          monthlyFee: 30.00,
          chargebackFee: 20.00
        },
        configuration: {
          apiKey: 'AQkquBDf***************',
          secretKey: 'EHws-***************',
          webhookUrl: 'https://api.ponyxpress.com/webhooks/paypal',
          testMode: false,
          currency: 'USD',
          autoCapture: false,
          refundPolicy: 'manual'
        },
        lastTransaction: '2024-01-14T09:15:00Z',
        monthlyVolume: 45200.00,
        totalFees: 1340.80
      },
      {
        id: 'GW-003',
        name: 'Square Payment Processing',
        provider: 'square',
        status: 'testing',
        isDefault: false,
        supportedMethods: [
          { type: 'credit_card', enabled: true, processingFee: 0.30 },
          { type: 'debit_card', enabled: true, processingFee: 0.30 }
        ],
        fees: {
          transactionFee: 0.30,
          percentageFee: 2.6,
          monthlyFee: 0,
          chargebackFee: 15.00
        },
        configuration: {
          apiKey: 'sq0idp-***************',
          secretKey: 'sq0csp-***************',
          webhookUrl: 'https://api.ponyxpress.com/webhooks/square',
          testMode: true,
          currency: 'USD',
          autoCapture: true,
          refundPolicy: 'instant'
        },
        lastTransaction: '2024-01-10T16:45:00Z',
        monthlyVolume: 0,
        totalFees: 0
      }
    ];
    setGateways(mockGateways);
  };

  const loadTransactions = async () => {
    // Mock transactions data
    const mockTransactions: Transaction[] = [
      {
        id: 'TXN-001',
        gatewayId: 'GW-001',
        amount: 125.50,
        currency: 'USD',
        status: 'completed',
        paymentMethod: 'Visa ****1234',
        customerEmail: 'customer@example.com',
        timestamp: '2024-01-15T14:30:00Z',
        fees: 3.94,
        gatewayResponse: 'Payment successful'
      },
      {
        id: 'TXN-002',
        gatewayId: 'GW-002',
        amount: 89.99,
        currency: 'USD',
        status: 'completed',
        paymentMethod: 'PayPal',
        customerEmail: 'user@company.com',
        timestamp: '2024-01-15T13:15:00Z',
        fees: 2.91,
        gatewayResponse: 'Payment completed'
      },
      {
        id: 'TXN-003',
        gatewayId: 'GW-001',
        amount: 250.00,
        currency: 'USD',
        status: 'failed',
        paymentMethod: 'Mastercard ****5678',
        customerEmail: 'client@business.com',
        timestamp: '2024-01-15T12:00:00Z',
        fees: 0,
        gatewayResponse: 'Insufficient funds'
      },
      {
        id: 'TXN-004',
        gatewayId: 'GW-001',
        amount: 75.25,
        currency: 'USD',
        status: 'refunded',
        paymentMethod: 'Apple Pay',
        customerEmail: 'refund@test.com',
        timestamp: '2024-01-15T10:30:00Z',
        fees: -2.48,
        gatewayResponse: 'Refund processed'
      }
    ];
    setTransactions(mockTransactions);
  };

  if (!permissionService.hasPermission('payment_gateway')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="card" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Payment Gateway Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires payment gateway permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#34C759';
      case 'inactive': return '#8E8E93';
      case 'testing': return '#FF9500';
      case 'error': return '#FF3B30';
      default: return theme.colors.text.secondary;
    }
  };

  const getProviderIcon = (provider: string) => {
    switch (provider) {
      case 'mock_payment': return 'card';
      case 'paypal': return 'logo-paypal';
      case 'square': return 'square';
      case 'authorize_net': return 'shield';
      case 'braintree': return 'wallet';
      default: return 'card';
    }
  };

  const getTransactionStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#34C759';
      case 'pending': return '#FF9500';
      case 'failed': return '#FF3B30';
      case 'refunded': return '#8E8E93';
      case 'disputed': return '#5856D6';
      default: return theme.colors.text.secondary;
    }
  };

  const handleGatewayAction = (gatewayId: string, action: 'activate' | 'deactivate' | 'test' | 'set_default') => {
    const gateway = gateways.find(g => g.id === gatewayId);
    if (!gateway) return;

    switch (action) {
      case 'activate':
        setGateways(prev => prev.map(g => 
          g.id === gatewayId ? { ...g, status: 'active' } : g
        ));
        Alert.alert('Gateway Activated', `${gateway.name} has been activated`);
        break;
      case 'deactivate':
        setGateways(prev => prev.map(g => 
          g.id === gatewayId ? { ...g, status: 'inactive' } : g
        ));
        Alert.alert('Gateway Deactivated', `${gateway.name} has been deactivated`);
        break;
      case 'test':
        setGateways(prev => prev.map(g => 
          g.id === gatewayId ? { ...g, status: 'testing' } : g
        ));
        Alert.alert('Test Mode', `${gateway.name} is now in test mode`);
        break;
      case 'set_default':
        setGateways(prev => prev.map(g => ({
          ...g,
          isDefault: g.id === gatewayId
        })));
        Alert.alert('Default Gateway', `${gateway.name} is now the default payment gateway`);
        break;
    }
  };

  const renderGatewayCard = (gateway: PaymentGateway) => (
    <View key={gateway.id} style={styles.gatewayCard}>
      <View style={styles.gatewayHeader}>
        <View style={styles.gatewayInfo}>
          <View style={styles.gatewayTitleRow}>
            <Ionicons 
              name={getProviderIcon(gateway.provider) as any} 
              size={24} 
              color={theme.colors.text.primary} 
            />
            <Text style={styles.gatewayName}>{gateway.name}</Text>
            {gateway.isDefault && (
              <View style={styles.defaultBadge}>
                <Text style={styles.defaultText}>DEFAULT</Text>
              </View>
            )}
          </View>
          <Text style={styles.gatewayProvider}>{gateway.provider.toUpperCase()}</Text>
        </View>
        <View style={styles.gatewayStatus}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(gateway.status) }]}>
            <Text style={styles.statusText}>{gateway.status.toUpperCase()}</Text>
          </View>
        </View>
      </View>

      <View style={styles.gatewayMetrics}>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>${gateway.monthlyVolume.toLocaleString()}</Text>
          <Text style={styles.metricLabel}>Monthly Volume</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>${gateway.totalFees.toLocaleString()}</Text>
          <Text style={styles.metricLabel}>Total Fees</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{gateway.fees.percentageFee}%</Text>
          <Text style={styles.metricLabel}>Fee Rate</Text>
        </View>
      </View>

      <View style={styles.paymentMethods}>
        <Text style={styles.methodsTitle}>Supported Methods:</Text>
        <View style={styles.methodsList}>
          {gateway.supportedMethods.filter(m => m.enabled).map((method, index) => (
            <View key={index} style={styles.methodBadge}>
              <Text style={styles.methodText}>{method.type.replace('_', ' ').toUpperCase()}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.gatewayActions}>
        {gateway.status === 'inactive' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.activateButton]}
            onPress={() => handleGatewayAction(gateway.id, 'activate')}
          >
            <Ionicons name="play" size={16} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Activate</Text>
          </TouchableOpacity>
        )}
        {gateway.status === 'active' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.deactivateButton]}
            onPress={() => handleGatewayAction(gateway.id, 'deactivate')}
          >
            <Ionicons name="pause" size={16} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Deactivate</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.actionButton, styles.testButton]}
          onPress={() => handleGatewayAction(gateway.id, 'test')}
        >
          <Ionicons name="flask" size={16} color="#FFFFFF" />
          <Text style={styles.actionButtonText}>Test</Text>
        </TouchableOpacity>
        {!gateway.isDefault && (
          <TouchableOpacity
            style={[styles.actionButton, styles.defaultButton]}
            onPress={() => handleGatewayAction(gateway.id, 'set_default')}
          >
            <Ionicons name="star" size={16} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Set Default</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.actionButton, styles.configButton]}
          onPress={() => {
            setSelectedGateway(gateway);
            setShowConfigModal(true);
          }}
        >
          <Ionicons name="settings" size={16} color="#FFFFFF" />
          <Text style={styles.actionButtonText}>Configure</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderTransactionCard = (transaction: Transaction) => {
    const gateway = gateways.find(g => g.id === transaction.gatewayId);
    
    return (
      <View key={transaction.id} style={styles.transactionCard}>
        <View style={styles.transactionHeader}>
          <View style={styles.transactionInfo}>
            <Text style={styles.transactionId}>{transaction.id}</Text>
            <Text style={styles.transactionCustomer}>{transaction.customerEmail}</Text>
            <Text style={styles.transactionTime}>
              {new Date(transaction.timestamp).toLocaleString()}
            </Text>
          </View>
          <View style={styles.transactionMeta}>
            <Text style={styles.transactionAmount}>${transaction.amount.toFixed(2)}</Text>
            <View style={[styles.statusBadge, { backgroundColor: getTransactionStatusColor(transaction.status) }]}>
              <Text style={styles.statusText}>{transaction.status.toUpperCase()}</Text>
            </View>
          </View>
        </View>

        <View style={styles.transactionDetails}>
          <View style={styles.transactionDetail}>
            <Text style={styles.detailLabel}>Gateway:</Text>
            <Text style={styles.detailValue}>{gateway?.name || 'Unknown'}</Text>
          </View>
          <View style={styles.transactionDetail}>
            <Text style={styles.detailLabel}>Method:</Text>
            <Text style={styles.detailValue}>{transaction.paymentMethod}</Text>
          </View>
          <View style={styles.transactionDetail}>
            <Text style={styles.detailLabel}>Fees:</Text>
            <Text style={[styles.detailValue, { color: transaction.fees < 0 ? '#34C759' : '#FF3B30' }]}>
              ${Math.abs(transaction.fees).toFixed(2)}
            </Text>
          </View>
        </View>

        {transaction.gatewayResponse && (
          <View style={styles.responseContainer}>
            <Text style={styles.responseLabel}>Gateway Response:</Text>
            <Text style={styles.responseText}>{transaction.gatewayResponse}</Text>
          </View>
        )}
      </View>
    );
  };

  const renderConfigModal = () => (
    <Modal
      visible={showConfigModal}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowConfigModal(false)}
    >
      {selectedGateway && (
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Configure {selectedGateway.name}</Text>
            <TouchableOpacity onPress={() => setShowConfigModal(false)}>
              <Ionicons name="close" size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.configSection}>
              <Text style={styles.configSectionTitle}>API Configuration</Text>
              <View style={styles.configField}>
                <Text style={styles.configLabel}>API Key</Text>
                <TextInput
                  style={styles.configInput}
                  value={selectedGateway.configuration.apiKey}
                  placeholder="Enter API Key"
                  secureTextEntry
                />
              </View>
              <View style={styles.configField}>
                <Text style={styles.configLabel}>Secret Key</Text>
                <TextInput
                  style={styles.configInput}
                  value={selectedGateway.configuration.secretKey}
                  placeholder="Enter Secret Key"
                  secureTextEntry
                />
              </View>
              <View style={styles.configField}>
                <Text style={styles.configLabel}>Webhook URL</Text>
                <TextInput
                  style={styles.configInput}
                  value={selectedGateway.configuration.webhookUrl}
                  placeholder="Enter Webhook URL"
                />
              </View>
            </View>

            <View style={styles.configSection}>
              <Text style={styles.configSectionTitle}>Payment Settings</Text>
              <View style={styles.configField}>
                <Text style={styles.configLabel}>Currency</Text>
                <TextInput
                  style={styles.configInput}
                  value={selectedGateway.configuration.currency}
                  placeholder="USD"
                />
              </View>
              <View style={styles.configToggle}>
                <Text style={styles.configLabel}>Test Mode</Text>
                <Switch
                  value={selectedGateway.configuration.testMode}
                  onValueChange={() => {}}
                  trackColor={{ false: '#767577', true: theme.colors.accent }}
                  thumbColor={selectedGateway.configuration.testMode ? '#FFFFFF' : '#f4f3f4'}
                />
              </View>
              <View style={styles.configToggle}>
                <Text style={styles.configLabel}>Auto Capture</Text>
                <Switch
                  value={selectedGateway.configuration.autoCapture}
                  onValueChange={() => {}}
                  trackColor={{ false: '#767577', true: theme.colors.accent }}
                  thumbColor={selectedGateway.configuration.autoCapture ? '#FFFFFF' : '#f4f3f4'}
                />
              </View>
            </View>

            <View style={styles.configSection}>
              <Text style={styles.configSectionTitle}>Fee Structure</Text>
              <View style={styles.feeGrid}>
                <View style={styles.feeItem}>
                  <Text style={styles.feeLabel}>Transaction Fee</Text>
                  <Text style={styles.feeValue}>${selectedGateway.fees.transactionFee.toFixed(2)}</Text>
                </View>
                <View style={styles.feeItem}>
                  <Text style={styles.feeLabel}>Percentage Fee</Text>
                  <Text style={styles.feeValue}>{selectedGateway.fees.percentageFee}%</Text>
                </View>
                <View style={styles.feeItem}>
                  <Text style={styles.feeLabel}>Monthly Fee</Text>
                  <Text style={styles.feeValue}>${selectedGateway.fees.monthlyFee.toFixed(2)}</Text>
                </View>
                <View style={styles.feeItem}>
                  <Text style={styles.feeLabel}>Chargeback Fee</Text>
                  <Text style={styles.feeValue}>${selectedGateway.fees.chargebackFee.toFixed(2)}</Text>
                </View>
              </View>
            </View>

            <View style={styles.configSection}>
              <Text style={styles.configSectionTitle}>Payment Methods</Text>
              {selectedGateway.supportedMethods.map((method, index) => (
                <View key={index} style={styles.methodConfigItem}>
                  <View style={styles.methodConfigInfo}>
                    <Text style={styles.methodConfigName}>
                      {method.type.replace('_', ' ').toUpperCase()}
                    </Text>
                    <Text style={styles.methodConfigFee}>
                      Processing Fee: ${method.processingFee.toFixed(2)}
                    </Text>
                  </View>
                  <Switch
                    value={method.enabled}
                    onValueChange={() => {}}
                    trackColor={{ false: '#767577', true: theme.colors.accent }}
                    thumbColor={method.enabled ? '#FFFFFF' : '#f4f3f4'}
                  />
                </View>
              ))}
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.saveButton}>
              <Text style={styles.saveButtonText}>Save Configuration</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.testConnectionButton}>
              <Ionicons name="flash" size={20} color="#FFFFFF" />
              <Text style={styles.testConnectionButtonText}>Test Connection</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Payment Gateway</Text>
        <TouchableOpacity style={styles.addButton}>
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Add Gateway</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabContainer}>
        {[
          { key: 'gateways', label: 'Gateways', icon: 'card' },
          { key: 'transactions', label: 'Transactions', icon: 'list' },
          { key: 'settings', label: 'Settings', icon: 'settings' }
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

      {activeTab === 'gateways' && (
        <ScrollView style={styles.gatewaysContainer}>
          {gateways.map(renderGatewayCard)}
        </ScrollView>
      )}

      {activeTab === 'transactions' && (
        <ScrollView style={styles.transactionsContainer}>
          {transactions.map(renderTransactionCard)}
          
          {transactions.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={64} color={theme.colors.text.secondary} />
              <Text style={styles.emptyStateText}>No Transactions Found</Text>
              <Text style={styles.emptyStateSubtext}>Payment transactions will appear here</Text>
            </View>
          )}
        </ScrollView>
      )}

      {activeTab === 'settings' && (
        <View style={styles.settingsContainer}>
          <View style={styles.comingSoon}>
            <Ionicons name="settings" size={64} color={theme.colors.text.secondary} />
            <Text style={styles.comingSoonText}>Gateway Settings Coming Soon</Text>
            <Text style={styles.comingSoonSubtext}>Advanced gateway settings and configurations will be available in the next update</Text>
          </View>
        </View>
      )}

      {renderConfigModal()}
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#34C759',
    borderRadius: 8,
    gap: 4,
  },
  addButtonText: {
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
  gatewaysContainer: {
    flex: 1,
    padding: 16,
  },
  gatewayCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  gatewayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  gatewayInfo: {
    flex: 1,
  },
  gatewayTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  gatewayName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    flex: 1,
  },
  defaultBadge: {
    backgroundColor: '#34C759',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  defaultText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  gatewayProvider: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  gatewayStatus: {
    alignItems: 'flex-end',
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
  gatewayMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  metric: {
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  metricLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  paymentMethods: {
    marginBottom: 16,
  },
  methodsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  methodsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  methodBadge: {
    backgroundColor: theme.colors.background.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  methodText: {
    fontSize: 10,
    color: theme.colors.text.secondary,
  },
  gatewayActions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  activateButton: {
    backgroundColor: '#34C759',
  },
  deactivateButton: {
    backgroundColor: '#FF3B30',
  },
  testButton: {
    backgroundColor: '#FF9500',
  },
  defaultButton: {
    backgroundColor: '#007AFF',
  },
  configButton: {
    backgroundColor: '#8E8E93',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  transactionsContainer: {
    flex: 1,
    padding: 16,
  },
  transactionCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionId: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  transactionCustomer: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  transactionTime: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  transactionMeta: {
    alignItems: 'flex-end',
    gap: 8,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  transactionDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  transactionDetail: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  detailValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 2,
  },
  responseContainer: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: 6,
    padding: 8,
  },
  responseLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  responseText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  settingsContainer: {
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
  configSection: {
    marginBottom: 24,
  },
  configSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  configField: {
    marginBottom: 16,
  },
  configLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  configInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: theme.colors.text.primary,
    backgroundColor: theme.colors.background.secondary,
  },
  configToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  feeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  feeItem: {
    width: '48%',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  feeLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  feeValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 4,
  },
  methodConfigItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  methodConfigInfo: {
    flex: 1,
  },
  methodConfigName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  methodConfigFee: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  modalActions: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  saveButton: {
    flex: 1,
    paddingVertical: 16,
    backgroundColor: '#34C759',
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  testConnectionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    gap: 8,
  },
  testConnectionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
