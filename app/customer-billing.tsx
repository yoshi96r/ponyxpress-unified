import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet, TextInput, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface Invoice {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  subtotal: number;
  tax: number;
  total: number;
  items: InvoiceItem[];
  paymentMethod?: string;
  paidDate?: string;
}

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  serviceType: 'standard' | 'express' | 'overnight' | 'same_day';
}

interface BillingStats {
  totalRevenue: number;
  pendingAmount: number;
  overdueAmount: number;
  paidInvoices: number;
  pendingInvoices: number;
  overdueInvoices: number;
}

export default function CustomerBilling() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [stats, setStats] = useState<BillingStats | null>(null);
  const [activeTab, setActiveTab] = useState<'invoices' | 'stats' | 'create'>('invoices');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | Invoice['status']>('all');

  useEffect(() => {
    loadUserData();
    loadInvoices();
    loadStats();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadInvoices = async () => {
    // Mock invoices data
    const mockInvoices: Invoice[] = [
      {
        id: 'INV-001',
        customerId: 'CUST-001',
        customerName: 'Acme Corporation',
        customerEmail: 'billing@acme.com',
        invoiceNumber: 'PX-2024-001',
        issueDate: '2024-01-15T00:00:00Z',
        dueDate: '2024-02-14T00:00:00Z',
        status: 'sent',
        subtotal: 1250.00,
        tax: 125.00,
        total: 1375.00,
        items: [
          {
            id: 'ITEM-001',
            description: 'Express Delivery Service - 25 packages',
            quantity: 25,
            unitPrice: 45.00,
            total: 1125.00,
            serviceType: 'express'
          },
          {
            id: 'ITEM-002',
            description: 'Same Day Delivery - 5 packages',
            quantity: 5,
            unitPrice: 25.00,
            total: 125.00,
            serviceType: 'same_day'
          }
        ]
      },
      {
        id: 'INV-002',
        customerId: 'CUST-002',
        customerName: 'TechStart Inc',
        customerEmail: 'finance@techstart.com',
        invoiceNumber: 'PX-2024-002',
        issueDate: '2024-01-10T00:00:00Z',
        dueDate: '2024-01-25T00:00:00Z',
        status: 'overdue',
        subtotal: 850.00,
        tax: 85.00,
        total: 935.00,
        items: [
          {
            id: 'ITEM-003',
            description: 'Standard Delivery Service - 50 packages',
            quantity: 50,
            unitPrice: 15.00,
            total: 750.00,
            serviceType: 'standard'
          },
          {
            id: 'ITEM-004',
            description: 'Express Delivery Service - 10 packages',
            quantity: 10,
            unitPrice: 10.00,
            total: 100.00,
            serviceType: 'express'
          }
        ]
      },
      {
        id: 'INV-003',
        customerId: 'CUST-003',
        customerName: 'Global Retail Co',
        customerEmail: 'accounts@globalretail.com',
        invoiceNumber: 'PX-2024-003',
        issueDate: '2024-01-12T00:00:00Z',
        dueDate: '2024-02-11T00:00:00Z',
        status: 'paid',
        subtotal: 2100.00,
        tax: 210.00,
        total: 2310.00,
        paymentMethod: 'Bank Transfer',
        paidDate: '2024-01-20T00:00:00Z',
        items: [
          {
            id: 'ITEM-005',
            description: 'Overnight Delivery Service - 30 packages',
            quantity: 30,
            unitPrice: 70.00,
            total: 2100.00,
            serviceType: 'overnight'
          }
        ]
      }
    ];
    setInvoices(mockInvoices);
  };

  const loadStats = async () => {
    // Calculate stats from invoices
    const totalRevenue = invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.total, 0);
    const pendingAmount = invoices.filter(inv => inv.status === 'sent').reduce((sum, inv) => sum + inv.total, 0);
    const overdueAmount = invoices.filter(inv => inv.status === 'overdue').reduce((sum, inv) => sum + inv.total, 0);
    
    const mockStats: BillingStats = {
      totalRevenue: totalRevenue || 15750.00,
      pendingAmount: pendingAmount || 3250.00,
      overdueAmount: overdueAmount || 1850.00,
      paidInvoices: invoices.filter(inv => inv.status === 'paid').length || 12,
      pendingInvoices: invoices.filter(inv => inv.status === 'sent').length || 8,
      overdueInvoices: invoices.filter(inv => inv.status === 'overdue').length || 3
    };
    setStats(mockStats);
  };

  if (!permissionService.hasPermission('customer_billing')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="card" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Billing Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires customer billing permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const handleInvoiceAction = (invoiceId: string, action: 'send' | 'mark_paid' | 'cancel' | 'resend') => {
    const invoice = invoices.find(inv => inv.id === invoiceId);
    if (!invoice) return;

    switch (action) {
      case 'send':
        setInvoices(prev => prev.map(inv => 
          inv.id === invoiceId ? { ...inv, status: 'sent' } : inv
        ));
        Alert.alert('Invoice Sent', `Invoice ${invoice.invoiceNumber} has been sent to ${invoice.customerEmail}`);
        break;
      case 'mark_paid':
        setInvoices(prev => prev.map(inv => 
          inv.id === invoiceId ? { 
            ...inv, 
            status: 'paid',
            paidDate: new Date().toISOString(),
            paymentMethod: 'Manual Entry'
          } : inv
        ));
        Alert.alert('Payment Recorded', `Invoice ${invoice.invoiceNumber} has been marked as paid`);
        break;
      case 'cancel':
        setInvoices(prev => prev.map(inv => 
          inv.id === invoiceId ? { ...inv, status: 'cancelled' } : inv
        ));
        Alert.alert('Invoice Cancelled', `Invoice ${invoice.invoiceNumber} has been cancelled`);
        break;
      case 'resend':
        Alert.alert('Invoice Resent', `Invoice ${invoice.invoiceNumber} has been resent to ${invoice.customerEmail}`);
        break;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return '#8E8E93';
      case 'sent': return '#007AFF';
      case 'paid': return '#34C759';
      case 'overdue': return '#FF3B30';
      case 'cancelled': return '#FF9500';
      default: return theme.colors.text.secondary;
    }
  };

  const getServiceTypeColor = (serviceType: string) => {
    switch (serviceType) {
      case 'same_day': return '#FF3B30';
      case 'overnight': return '#FF9500';
      case 'express': return '#007AFF';
      case 'standard': return '#34C759';
      default: return theme.colors.text.secondary;
    }
  };

  const filteredInvoices = filterStatus === 'all' 
    ? invoices 
    : invoices.filter(inv => inv.status === filterStatus);

  const renderInvoiceCard = (invoice: Invoice) => (
    <View key={invoice.id} style={styles.invoiceCard}>
      <View style={styles.invoiceHeader}>
        <View style={styles.invoiceInfo}>
          <Text style={styles.invoiceNumber}>{invoice.invoiceNumber}</Text>
          <Text style={styles.customerName}>{invoice.customerName}</Text>
          <Text style={styles.invoiceDate}>
            Issued: {new Date(invoice.issueDate).toLocaleDateString()}
          </Text>
          <Text style={styles.dueDate}>
            Due: {new Date(invoice.dueDate).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.invoiceMeta}>
          <Text style={styles.invoiceTotal}>${invoice.total.toFixed(2)}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(invoice.status) }]}>
            <Text style={styles.statusText}>{invoice.status.toUpperCase()}</Text>
          </View>
        </View>
      </View>

      <View style={styles.invoiceItems}>
        {invoice.items.slice(0, 2).map((item) => (
          <View key={item.id} style={styles.invoiceItem}>
            <Text style={styles.itemDescription}>{item.description}</Text>
            <Text style={styles.itemAmount}>${item.total.toFixed(2)}</Text>
          </View>
        ))}
        {invoice.items.length > 2 && (
          <Text style={styles.moreItems}>+{invoice.items.length - 2} more items</Text>
        )}
      </View>

      <View style={styles.invoiceActions}>
        {invoice.status === 'draft' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.sendButton]}
            onPress={() => handleInvoiceAction(invoice.id, 'send')}
          >
            <Ionicons name="send" size={16} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Send</Text>
          </TouchableOpacity>
        )}
        {(invoice.status === 'sent' || invoice.status === 'overdue') && (
          <>
            <TouchableOpacity
              style={[styles.actionButton, styles.paidButton]}
              onPress={() => handleInvoiceAction(invoice.id, 'mark_paid')}
            >
              <Ionicons name="checkmark" size={16} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Mark Paid</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.resendButton]}
              onPress={() => handleInvoiceAction(invoice.id, 'resend')}
            >
              <Ionicons name="refresh" size={16} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Resend</Text>
            </TouchableOpacity>
          </>
        )}
        <TouchableOpacity
          style={[styles.actionButton, styles.viewButton]}
          onPress={() => setSelectedInvoice(invoice)}
        >
          <Ionicons name="eye" size={16} color="#FFFFFF" />
          <Text style={styles.actionButtonText}>View</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderCreateInvoice = () => {
    const [customerName, setCustomerName] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
    const [dueDate, setDueDate] = useState(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    const [lineItems, setLineItems] = useState([
      { description: '', quantity: 1, rate: 0, amount: 0 }
    ]);
    const [notes, setNotes] = useState('');
    const [taxRate, setTaxRate] = useState(8.5);

    const addLineItem = () => {
      setLineItems([...lineItems, { description: '', quantity: 1, rate: 0, amount: 0 }]);
    };

    const updateLineItem = (index: number, field: string, value: any) => {
      const updated = [...lineItems];
      updated[index] = { ...updated[index], [field]: value };

      if (field === 'quantity' || field === 'rate') {
        updated[index].amount = updated[index].quantity * updated[index].rate;
      }

      setLineItems(updated);
    };

    const removeLineItem = (index: number) => {
      if (lineItems.length > 1) {
        setLineItems(lineItems.filter((_, i) => i !== index));
      }
    };

    const calculateSubtotal = () => {
      return lineItems.reduce((sum, item) => sum + item.amount, 0);
    };

    const calculateTax = () => {
      return calculateSubtotal() * (taxRate / 100);
    };

    const calculateTotal = () => {
      return calculateSubtotal() + calculateTax();
    };

    const createInvoice = () => {
      if (!customerName || !customerEmail || lineItems.some(item => !item.description)) {
        Alert.alert('Error', 'Please fill in all required fields');
        return;
      }

      const newInvoice = {
        id: `INV-${Date.now()}`,
        customerName,
        customerEmail,
        amount: calculateTotal(),
        status: 'pending' as const,
        date: invoiceDate,
        dueDate,
        lineItems,
        notes,
        taxRate,
        subtotal: calculateSubtotal(),
        tax: calculateTax(),
      };

      Alert.alert(
        'Invoice Created',
        `Invoice ${newInvoice.id} has been created successfully!`,
        [{ text: 'OK' }]
      );

      // Reset form
      setCustomerName('');
      setCustomerEmail('');
      setLineItems([{ description: '', quantity: 1, rate: 0, amount: 0 }]);
      setNotes('');
    };

    return (
      <ScrollView style={styles.createContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Customer Information</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Customer Name *</Text>
            <TextInput
              style={styles.textInput}
              value={customerName}
              onChangeText={setCustomerName}
              placeholder="Enter customer name"
              placeholderTextColor={theme.colors.text.secondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email Address *</Text>
            <TextInput
              style={styles.textInput}
              value={customerEmail}
              onChangeText={setCustomerEmail}
              placeholder="customer@example.com"
              placeholderTextColor={theme.colors.text.secondary}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Invoice Details</Text>

          <View style={styles.dateRow}>
            <View style={styles.dateInput}>
              <Text style={styles.inputLabel}>Invoice Date</Text>
              <TextInput
                style={styles.textInput}
                value={invoiceDate}
                onChangeText={setInvoiceDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={theme.colors.text.secondary}
              />
            </View>

            <View style={styles.dateInput}>
              <Text style={styles.inputLabel}>Due Date</Text>
              <TextInput
                style={styles.textInput}
                value={dueDate}
                onChangeText={setDueDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={theme.colors.text.secondary}
              />
            </View>
          </View>
        </View>

        <View style={styles.formSection}>
          <View style={styles.lineItemsHeader}>
            <Text style={styles.sectionTitle}>Line Items</Text>
            <TouchableOpacity style={styles.addButton} onPress={addLineItem}>
              <Ionicons name="add" size={20} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Add Item</Text>
            </TouchableOpacity>
          </View>

          {lineItems.map((item, index) => (
            <View key={index} style={styles.lineItemCard}>
              <View style={styles.lineItemHeader}>
                <Text style={styles.lineItemTitle}>Item {index + 1}</Text>
                {lineItems.length > 1 && (
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => removeLineItem(index)}
                  >
                    <Ionicons name="trash" size={16} color="#FF3B30" />
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Description *</Text>
                <TextInput
                  style={styles.textInput}
                  value={item.description}
                  onChangeText={(value) => updateLineItem(index, 'description', value)}
                  placeholder="Service or product description"
                  placeholderTextColor={theme.colors.text.secondary}
                />
              </View>

              <View style={styles.lineItemRow}>
                <View style={styles.quantityInput}>
                  <Text style={styles.inputLabel}>Quantity</Text>
                  <TextInput
                    style={styles.textInput}
                    value={item.quantity.toString()}
                    onChangeText={(value) => updateLineItem(index, 'quantity', parseFloat(value) || 0)}
                    placeholder="1"
                    placeholderTextColor={theme.colors.text.secondary}
                    keyboardType="numeric"
                  />
                </View>

                <View style={styles.rateInput}>
                  <Text style={styles.inputLabel}>Rate ($)</Text>
                  <TextInput
                    style={styles.textInput}
                    value={item.rate.toString()}
                    onChangeText={(value) => updateLineItem(index, 'rate', parseFloat(value) || 0)}
                    placeholder="0.00"
                    placeholderTextColor={theme.colors.text.secondary}
                    keyboardType="numeric"
                  />
                </View>

                <View style={styles.amountDisplay}>
                  <Text style={styles.inputLabel}>Amount</Text>
                  <Text style={styles.amountText}>${item.amount.toFixed(2)}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Additional Information</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Tax Rate (%)</Text>
            <TextInput
              style={styles.textInput}
              value={taxRate.toString()}
              onChangeText={(value) => setTaxRate(parseFloat(value) || 0)}
              placeholder="8.5"
              placeholderTextColor={theme.colors.text.secondary}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Notes</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Additional notes or terms"
              placeholderTextColor={theme.colors.text.secondary}
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        <View style={styles.summarySection}>
          <Text style={styles.sectionTitle}>Invoice Summary</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal:</Text>
            <Text style={styles.summaryValue}>${calculateSubtotal().toFixed(2)}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tax ({taxRate}%):</Text>
            <Text style={styles.summaryValue}>${calculateTax().toFixed(2)}</Text>
          </View>

          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalValue}>${calculateTotal().toFixed(2)}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.createButton} onPress={createInvoice}>
          <Ionicons name="document-text" size={20} color="#FFFFFF" />
          <Text style={styles.createButtonText}>Create Invoice</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  };

  const renderStats = () => (
    <ScrollView style={styles.statsContainer}>
      {stats && (
        <>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Ionicons name="trending-up" size={24} color="#34C759" />
              <Text style={styles.statValue}>${stats.totalRevenue.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Total Revenue</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="time" size={24} color="#007AFF" />
              <Text style={styles.statValue}>${stats.pendingAmount.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="warning" size={24} color="#FF3B30" />
              <Text style={styles.statValue}>${stats.overdueAmount.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Overdue</Text>
            </View>
          </View>

          <View style={styles.invoiceCountsSection}>
            <Text style={styles.sectionTitle}>Invoice Counts</Text>
            <View style={styles.countsGrid}>
              <View style={styles.countCard}>
                <Text style={styles.countValue}>{stats.paidInvoices}</Text>
                <Text style={styles.countLabel}>Paid Invoices</Text>
              </View>
              <View style={styles.countCard}>
                <Text style={styles.countValue}>{stats.pendingInvoices}</Text>
                <Text style={styles.countLabel}>Pending Invoices</Text>
              </View>
              <View style={styles.countCard}>
                <Text style={styles.countValue}>{stats.overdueInvoices}</Text>
                <Text style={styles.countLabel}>Overdue Invoices</Text>
              </View>
            </View>
          </View>

          <View style={styles.quickActionsSection}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.quickActions}>
              <TouchableOpacity style={styles.quickActionButton}>
                <Ionicons name="add" size={20} color="#FFFFFF" />
                <Text style={styles.quickActionText}>New Invoice</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickActionButton}>
                <Ionicons name="download" size={20} color="#FFFFFF" />
                <Text style={styles.quickActionText}>Export Data</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickActionButton}>
                <Ionicons name="mail" size={20} color="#FFFFFF" />
                <Text style={styles.quickActionText}>Send Reminders</Text>
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );

  const renderInvoiceModal = () => (
    <Modal
      visible={!!selectedInvoice}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setSelectedInvoice(null)}
    >
      {selectedInvoice && (
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Invoice Details</Text>
            <TouchableOpacity onPress={() => setSelectedInvoice(null)}>
              <Ionicons name="close" size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.invoiceDetailsSection}>
              <Text style={styles.modalInvoiceNumber}>{selectedInvoice.invoiceNumber}</Text>
              <Text style={styles.modalCustomerName}>{selectedInvoice.customerName}</Text>
              <Text style={styles.modalCustomerEmail}>{selectedInvoice.customerEmail}</Text>
              
              <View style={styles.invoiceDates}>
                <Text style={styles.dateText}>
                  Issued: {new Date(selectedInvoice.issueDate).toLocaleDateString()}
                </Text>
                <Text style={styles.dateText}>
                  Due: {new Date(selectedInvoice.dueDate).toLocaleDateString()}
                </Text>
                {selectedInvoice.paidDate && (
                  <Text style={styles.dateText}>
                    Paid: {new Date(selectedInvoice.paidDate).toLocaleDateString()}
                  </Text>
                )}
              </View>
            </View>

            <View style={styles.itemsSection}>
              <Text style={styles.sectionTitle}>Items</Text>
              {selectedInvoice.items.map((item) => (
                <View key={item.id} style={styles.modalInvoiceItem}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.modalItemDescription}>{item.description}</Text>
                    <View style={[styles.serviceTypeBadge, { backgroundColor: getServiceTypeColor(item.serviceType) }]}>
                      <Text style={styles.serviceTypeText}>{item.serviceType.replace('_', ' ').toUpperCase()}</Text>
                    </View>
                  </View>
                  <View style={styles.itemDetails}>
                    <Text style={styles.itemDetailText}>Qty: {item.quantity}</Text>
                    <Text style={styles.itemDetailText}>Unit: ${item.unitPrice.toFixed(2)}</Text>
                    <Text style={styles.itemDetailText}>Total: ${item.total.toFixed(2)}</Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.totalsSection}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Subtotal:</Text>
                <Text style={styles.totalValue}>${selectedInvoice.subtotal.toFixed(2)}</Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Tax:</Text>
                <Text style={styles.totalValue}>${selectedInvoice.tax.toFixed(2)}</Text>
              </View>
              <View style={[styles.totalRow, styles.grandTotalRow]}>
                <Text style={styles.grandTotalLabel}>Total:</Text>
                <Text style={styles.grandTotalValue}>${selectedInvoice.total.toFixed(2)}</Text>
              </View>
            </View>

            {selectedInvoice.paymentMethod && (
              <View style={styles.paymentSection}>
                <Text style={styles.sectionTitle}>Payment Information</Text>
                <Text style={styles.paymentMethod}>Method: {selectedInvoice.paymentMethod}</Text>
                <Text style={styles.paymentDate}>
                  Paid: {selectedInvoice.paidDate ? new Date(selectedInvoice.paidDate).toLocaleDateString() : 'N/A'}
                </Text>
              </View>
            )}
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.downloadButton}>
              <Ionicons name="download" size={20} color="#FFFFFF" />
              <Text style={styles.downloadButtonText}>Download PDF</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.emailButton}>
              <Ionicons name="mail" size={20} color="#FFFFFF" />
              <Text style={styles.emailButtonText}>Email Invoice</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Customer Billing</Text>
        <TouchableOpacity style={styles.createButton} onPress={() => setShowCreateModal(true)}>
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.createButtonText}>New Invoice</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabContainer}>
        {[
          { key: 'invoices', label: 'Invoices', icon: 'receipt' },
          { key: 'stats', label: 'Statistics', icon: 'analytics' },
          { key: 'create', label: 'Create', icon: 'add-circle' }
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

      {activeTab === 'invoices' && (
        <>
          <View style={styles.filterContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {[
                { key: 'all', label: 'All' },
                { key: 'draft', label: 'Draft' },
                { key: 'sent', label: 'Sent' },
                { key: 'paid', label: 'Paid' },
                { key: 'overdue', label: 'Overdue' },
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

          <ScrollView style={styles.invoicesContainer}>
            {filteredInvoices.map(renderInvoiceCard)}
            
            {filteredInvoices.length === 0 && (
              <View style={styles.emptyState}>
                <Ionicons name="receipt-outline" size={64} color={theme.colors.text.secondary} />
                <Text style={styles.emptyStateText}>No Invoices Found</Text>
                <Text style={styles.emptyStateSubtext}>
                  {filterStatus === 'all' ? 'Create your first invoice to get started' : `No ${filterStatus} invoices found`}
                </Text>
              </View>
            )}
          </ScrollView>
        </>
      )}

      {activeTab === 'stats' && renderStats()}
      
      {activeTab === 'create' && renderCreateInvoice()}

      {renderInvoiceModal()}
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
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#34C759',
    borderRadius: 8,
    gap: 4,
  },
  createButtonText: {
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
  invoicesContainer: {
    flex: 1,
    padding: 16,
  },
  invoiceCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  invoiceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  invoiceInfo: {
    flex: 1,
  },
  invoiceNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  customerName: {
    fontSize: 14,
    color: theme.colors.text.primary,
    marginTop: 4,
  },
  invoiceDate: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  dueDate: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  invoiceMeta: {
    alignItems: 'flex-end',
    gap: 8,
  },
  invoiceTotal: {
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
  invoiceItems: {
    marginBottom: 12,
  },
  invoiceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  itemDescription: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    flex: 1,
  },
  itemAmount: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  moreItems: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    fontStyle: 'italic',
    marginTop: 4,
  },
  invoiceActions: {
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
  sendButton: {
    backgroundColor: '#007AFF',
  },
  paidButton: {
    backgroundColor: '#34C759',
  },
  resendButton: {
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
    fontSize: 20,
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
  invoiceCountsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  countsGrid: {
    flexDirection: 'row',
    gap: 16,
  },
  countCard: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  countValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  countLabel: {
    fontSize: 10,
    color: theme.colors.text.secondary,
    textAlign: 'center',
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
  createContainer: {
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
  invoiceDetailsSection: {
    marginBottom: 24,
  },
  modalInvoiceNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  modalCustomerName: {
    fontSize: 18,
    color: theme.colors.text.primary,
    marginTop: 8,
  },
  modalCustomerEmail: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  invoiceDates: {
    marginTop: 16,
  },
  dateText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  itemsSection: {
    marginBottom: 24,
  },
  modalInvoiceItem: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  modalItemDescription: {
    fontSize: 14,
    color: theme.colors.text.primary,
    flex: 1,
    marginRight: 8,
  },
  serviceTypeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  serviceTypeText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  itemDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemDetailText: {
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
  paymentSection: {
    marginBottom: 24,
  },
  paymentMethod: {
    fontSize: 14,
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  paymentDate: {
    fontSize: 14,
    color: theme.colors.text.secondary,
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
  // Invoice Creation Styles
  createContainer: {
    flex: 1,
    padding: 16,
  },
  formSection: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: theme.colors.text.primary,
    backgroundColor: theme.colors.background.primary,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  dateRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateInput: {
    flex: 1,
  },
  lineItemsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  lineItemCard: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  lineItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  lineItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  removeButton: {
    padding: 4,
  },
  lineItemRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-end',
  },
  quantityInput: {
    flex: 1,
  },
  rateInput: {
    flex: 2,
  },
  amountDisplay: {
    flex: 1.5,
  },
  amountText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    paddingVertical: 10,
    textAlign: 'right',
  },
  summarySection: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  summaryLabel: {
    fontSize: 16,
    color: theme.colors.text.primary,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text.primary,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    marginTop: 8,
    paddingTop: 16,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    marginBottom: 32,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
