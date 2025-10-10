import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet, TextInput, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface Exception {
  id: string;
  orderId: string;
  packageId: string;
  customerName: string;
  address: string;
  exceptionType: 'damaged' | 'lost' | 'delayed' | 'refused' | 'address_issue' | 'weather' | 'vehicle_breakdown' | 'other';
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'reported' | 'investigating' | 'resolved' | 'escalated';
  reportedBy: string;
  reportedAt: string;
  description: string;
  resolution?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  photos?: string[];
  customerNotified: boolean;
}

export default function ExceptionHandling() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [exceptions, setExceptions] = useState<Exception[]>([]);
  const [activeTab, setActiveTab] = useState<'active' | 'resolved'>('active');
  const [selectedException, setSelectedException] = useState<Exception | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [newException, setNewException] = useState({
    orderId: '',
    packageId: '',
    customerName: '',
    address: '',
    exceptionType: 'other' as Exception['exceptionType'],
    severity: 'medium' as Exception['severity'],
    description: ''
  });

  useEffect(() => {
    loadUserData();
    loadExceptions();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadExceptions = async () => {
    // Mock exceptions data
    const mockExceptions: Exception[] = [
      {
        id: 'EXC-001',
        orderId: 'ORD-001',
        packageId: 'PKG-001',
        customerName: 'Sarah Johnson',
        address: '123 Main St, Downtown',
        exceptionType: 'damaged',
        severity: 'high',
        status: 'investigating',
        reportedBy: 'Mike Driver',
        reportedAt: '2024-01-15T14:30:00Z',
        description: 'Package appears to have been damaged during transport. Box is crushed on one side.',
        customerNotified: true
      },
      {
        id: 'EXC-002',
        orderId: 'ORD-002',
        packageId: 'PKG-002',
        customerName: 'Mike Chen',
        address: '456 Oak Ave, Midtown',
        exceptionType: 'address_issue',
        severity: 'medium',
        status: 'reported',
        reportedBy: 'Alex Rodriguez',
        reportedAt: '2024-01-15T15:45:00Z',
        description: 'Customer address is incorrect. Building number does not exist.',
        customerNotified: false
      },
      {
        id: 'EXC-003',
        orderId: 'ORD-003',
        packageId: 'PKG-003',
        customerName: 'Emily Davis',
        address: '789 Pine Rd, Uptown',
        exceptionType: 'weather',
        severity: 'low',
        status: 'resolved',
        reportedBy: 'Tom Wilson',
        reportedAt: '2024-01-14T10:15:00Z',
        description: 'Delivery delayed due to severe weather conditions.',
        resolution: 'Package delivered successfully the following day when weather cleared.',
        resolvedAt: '2024-01-15T09:30:00Z',
        resolvedBy: 'Tom Wilson',
        customerNotified: true
      }
    ];
    setExceptions(mockExceptions);
  };

  if (!permissionService.hasPermission('exception_handling')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="warning" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Exception Handling Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires exception handling permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const handleReportException = () => {
    if (!newException.orderId.trim() || !newException.description.trim()) {
      Alert.alert('Missing Information', 'Please fill in all required fields');
      return;
    }

    const exception: Exception = {
      id: 'EXC-' + Date.now(),
      ...newException,
      status: 'reported',
      reportedBy: user?.name || 'Unknown',
      reportedAt: new Date().toISOString(),
      customerNotified: false
    };

    setExceptions(prev => [exception, ...prev]);
    setShowReportModal(false);
    setNewException({
      orderId: '',
      packageId: '',
      customerName: '',
      address: '',
      exceptionType: 'other',
      severity: 'medium',
      description: ''
    });

    Alert.alert('Exception Reported', 'Exception has been reported and will be investigated');
  };

  const handleUpdateStatus = (exceptionId: string, newStatus: Exception['status']) => {
    setExceptions(prev => prev.map(exc => 
      exc.id === exceptionId ? { ...exc, status: newStatus } : exc
    ));
    Alert.alert('Status Updated', `Exception status updated to ${newStatus}`);
  };

  const handleResolveException = (exceptionId: string, resolution: string) => {
    setExceptions(prev => prev.map(exc => 
      exc.id === exceptionId ? { 
        ...exc, 
        status: 'resolved',
        resolution,
        resolvedAt: new Date().toISOString(),
        resolvedBy: user?.name || 'Unknown'
      } : exc
    ));
    Alert.alert('Exception Resolved', 'Exception has been marked as resolved');
  };

  const getExceptionTypeIcon = (type: string) => {
    switch (type) {
      case 'damaged': return 'warning';
      case 'lost': return 'help-circle';
      case 'delayed': return 'time';
      case 'refused': return 'close-circle';
      case 'address_issue': return 'location';
      case 'weather': return 'rainy';
      case 'vehicle_breakdown': return 'car';
      default: return 'alert-circle';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return '#FF3B30';
      case 'high': return '#FF9500';
      case 'medium': return '#007AFF';
      case 'low': return '#34C759';
      default: return theme.colors.text.secondary;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'reported': return '#FF9500';
      case 'investigating': return '#007AFF';
      case 'resolved': return '#34C759';
      case 'escalated': return '#FF3B30';
      default: return theme.colors.text.secondary;
    }
  };

  const activeExceptions = exceptions.filter(exc => exc.status !== 'resolved');
  const resolvedExceptions = exceptions.filter(exc => exc.status === 'resolved');

  const renderExceptionCard = (exception: Exception) => (
    <View key={exception.id} style={styles.exceptionCard}>
      <View style={styles.exceptionHeader}>
        <View style={styles.exceptionInfo}>
          <Text style={styles.exceptionId}>{exception.id}</Text>
          <Text style={styles.exceptionCustomer}>{exception.customerName}</Text>
          <Text style={styles.exceptionOrder}>Order: {exception.orderId}</Text>
        </View>
        <View style={styles.exceptionMeta}>
          <Ionicons 
            name={getExceptionTypeIcon(exception.exceptionType) as any} 
            size={24} 
            color={getSeverityColor(exception.severity)} 
          />
          <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(exception.severity) }]}>
            <Text style={styles.severityText}>{exception.severity.toUpperCase()}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(exception.status) }]}>
            <Text style={styles.statusText}>{exception.status.replace('_', ' ').toUpperCase()}</Text>
          </View>
        </View>
      </View>

      <View style={styles.exceptionDetails}>
        <Text style={styles.exceptionType}>
          {exception.exceptionType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
        </Text>
        <Text style={styles.exceptionDescription}>{exception.description}</Text>
        <Text style={styles.exceptionReported}>
          Reported by {exception.reportedBy} on {new Date(exception.reportedAt).toLocaleDateString()}
        </Text>
      </View>

      {exception.resolution && (
        <View style={styles.resolutionContainer}>
          <Text style={styles.resolutionLabel}>Resolution:</Text>
          <Text style={styles.resolutionText}>{exception.resolution}</Text>
          <Text style={styles.resolutionDate}>
            Resolved by {exception.resolvedBy} on {exception.resolvedAt ? new Date(exception.resolvedAt).toLocaleDateString() : 'Unknown'}
          </Text>
        </View>
      )}

      <View style={styles.exceptionActions}>
        {exception.status === 'reported' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.investigateButton]}
            onPress={() => handleUpdateStatus(exception.id, 'investigating')}
          >
            <Ionicons name="search" size={16} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Investigate</Text>
          </TouchableOpacity>
        )}
        {exception.status === 'investigating' && (
          <>
            <TouchableOpacity
              style={[styles.actionButton, styles.resolveButton]}
              onPress={() => {
                Alert.prompt(
                  'Resolve Exception',
                  'Enter resolution details:',
                  (resolution) => {
                    if (resolution) {
                      handleResolveException(exception.id, resolution);
                    }
                  }
                );
              }}
            >
              <Ionicons name="checkmark" size={16} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Resolve</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.escalateButton]}
              onPress={() => handleUpdateStatus(exception.id, 'escalated')}
            >
              <Ionicons name="arrow-up" size={16} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Escalate</Text>
            </TouchableOpacity>
          </>
        )}
        <TouchableOpacity
          style={[styles.actionButton, styles.detailsButton]}
          onPress={() => setSelectedException(exception)}
        >
          <Ionicons name="information-circle" size={16} color="#FFFFFF" />
          <Text style={styles.actionButtonText}>Details</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderReportModal = () => (
    <Modal
      visible={showReportModal}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowReportModal(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Report Exception</Text>
          <TouchableOpacity onPress={() => setShowReportModal(false)}>
            <Ionicons name="close" size={24} color={theme.colors.text.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Order ID *</Text>
            <TextInput
              style={styles.textInput}
              value={newException.orderId}
              onChangeText={(text) => setNewException(prev => ({ ...prev, orderId: text }))}
              placeholder="Enter order ID"
              placeholderTextColor={theme.colors.text.secondary}
            />
          </View>

          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Package ID</Text>
            <TextInput
              style={styles.textInput}
              value={newException.packageId}
              onChangeText={(text) => setNewException(prev => ({ ...prev, packageId: text }))}
              placeholder="Enter package ID"
              placeholderTextColor={theme.colors.text.secondary}
            />
          </View>

          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Customer Name</Text>
            <TextInput
              style={styles.textInput}
              value={newException.customerName}
              onChangeText={(text) => setNewException(prev => ({ ...prev, customerName: text }))}
              placeholder="Enter customer name"
              placeholderTextColor={theme.colors.text.secondary}
            />
          </View>

          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Exception Type</Text>
            <View style={styles.pickerContainer}>
              {[
                { key: 'damaged', label: 'Package Damaged' },
                { key: 'lost', label: 'Package Lost' },
                { key: 'delayed', label: 'Delivery Delayed' },
                { key: 'refused', label: 'Delivery Refused' },
                { key: 'address_issue', label: 'Address Issue' },
                { key: 'weather', label: 'Weather Related' },
                { key: 'vehicle_breakdown', label: 'Vehicle Breakdown' },
                { key: 'other', label: 'Other' }
              ].map((option) => (
                <TouchableOpacity
                  key={option.key}
                  style={[
                    styles.pickerOption,
                    newException.exceptionType === option.key && styles.pickerOptionActive
                  ]}
                  onPress={() => setNewException(prev => ({ ...prev, exceptionType: option.key as any }))}
                >
                  <Text style={[
                    styles.pickerOptionText,
                    { color: newException.exceptionType === option.key ? '#FFFFFF' : theme.colors.text.primary }
                  ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Severity</Text>
            <View style={styles.severityContainer}>
              {[
                { key: 'low', label: 'Low', color: '#34C759' },
                { key: 'medium', label: 'Medium', color: '#007AFF' },
                { key: 'high', label: 'High', color: '#FF9500' },
                { key: 'critical', label: 'Critical', color: '#FF3B30' }
              ].map((option) => (
                <TouchableOpacity
                  key={option.key}
                  style={[
                    styles.severityOption,
                    { borderColor: option.color },
                    newException.severity === option.key && { backgroundColor: option.color }
                  ]}
                  onPress={() => setNewException(prev => ({ ...prev, severity: option.key as any }))}
                >
                  <Text style={[
                    styles.severityOptionText,
                    { color: newException.severity === option.key ? '#FFFFFF' : option.color }
                  ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Description *</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={newException.description}
              onChangeText={(text) => setNewException(prev => ({ ...prev, description: text }))}
              placeholder="Describe the exception in detail..."
              placeholderTextColor={theme.colors.text.secondary}
              multiline
              numberOfLines={4}
            />
          </View>
        </ScrollView>

        <View style={styles.modalActions}>
          <TouchableOpacity style={styles.cancelButton} onPress={() => setShowReportModal(false)}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.submitButton} onPress={handleReportException}>
            <Ionicons name="warning" size={20} color="#FFFFFF" />
            <Text style={styles.submitButtonText}>Report Exception</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Exception Handling</Text>
        <TouchableOpacity style={styles.reportButton} onPress={() => setShowReportModal(true)}>
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.reportButtonText}>Report</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabContainer}>
        {[
          { key: 'active', label: 'Active', count: activeExceptions.length },
          { key: 'resolved', label: 'Resolved', count: resolvedExceptions.length }
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key as any)}
          >
            <Text style={[
              styles.tabText,
              { color: activeTab === tab.key ? theme.colors.accent : theme.colors.text.secondary }
            ]}>
              {tab.label}
            </Text>
            {tab.count > 0 && (
              <View style={styles.tabBadge}>
                <Text style={styles.tabBadgeText}>{tab.count}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.exceptionsContainer}>
        {activeTab === 'active' && activeExceptions.map(renderExceptionCard)}
        {activeTab === 'resolved' && resolvedExceptions.map(renderExceptionCard)}

        {((activeTab === 'active' && activeExceptions.length === 0) || 
          (activeTab === 'resolved' && resolvedExceptions.length === 0)) && (
          <View style={styles.emptyState}>
            <Ionicons name="checkmark-done" size={64} color={theme.colors.text.secondary} />
            <Text style={styles.emptyStateText}>
              {activeTab === 'active' ? 'No Active Exceptions' : 'No Resolved Exceptions'}
            </Text>
            <Text style={styles.emptyStateSubtext}>
              {activeTab === 'active' ? 'All deliveries are running smoothly' : 'Resolved exceptions will appear here'}
            </Text>
          </View>
        )}
      </ScrollView>

      {renderReportModal()}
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
  reportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FF9500',
    borderRadius: 8,
    gap: 4,
  },
  reportButtonText: {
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
  tabBadge: {
    backgroundColor: theme.colors.accent,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },
  tabBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  exceptionsContainer: {
    flex: 1,
    padding: 16,
  },
  exceptionCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  exceptionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  exceptionInfo: {
    flex: 1,
  },
  exceptionId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  exceptionCustomer: {
    fontSize: 14,
    color: theme.colors.text.primary,
    marginTop: 4,
  },
  exceptionOrder: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  exceptionMeta: {
    alignItems: 'flex-end',
    gap: 8,
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  severityText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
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
  exceptionDetails: {
    marginBottom: 12,
  },
  exceptionType: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  exceptionDescription: {
    fontSize: 14,
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  exceptionReported: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  resolutionContainer: {
    padding: 12,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 8,
    marginBottom: 12,
  },
  resolutionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  resolutionText: {
    fontSize: 14,
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  resolutionDate: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  exceptionActions: {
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
  investigateButton: {
    backgroundColor: '#007AFF',
  },
  resolveButton: {
    backgroundColor: '#34C759',
  },
  escalateButton: {
    backgroundColor: '#FF3B30',
  },
  detailsButton: {
    backgroundColor: '#8E8E93',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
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
  inputSection: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: theme.colors.text.primary,
    backgroundColor: theme.colors.background.secondary,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    gap: 8,
  },
  pickerOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
  },
  pickerOptionActive: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  pickerOptionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  severityContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  severityOption: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 2,
    borderRadius: 8,
    alignItems: 'center',
  },
  severityOptionText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  modalActions: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
  },
  cancelButtonText: {
    color: theme.colors.text.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    backgroundColor: '#FF9500',
    borderRadius: 8,
    gap: 8,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
