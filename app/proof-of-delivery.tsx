import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet, TextInput, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface DeliveryProof {
  id: string;
  orderId: string;
  customerName: string;
  address: string;
  deliveryTime: string;
  proofType: 'signature' | 'photo' | 'code' | 'contactless';
  proofData: any;
  notes?: string;
  recipientName?: string;
  location: {
    latitude: number;
    longitude: number;
  };
}

interface PendingDelivery {
  id: string;
  orderId: string;
  customerName: string;
  address: string;
  packageCount: number;
  specialInstructions?: string;
  requiresSignature: boolean;
  contactlessAllowed: boolean;
}

export default function ProofOfDelivery() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [pendingDeliveries, setPendingDeliveries] = useState<PendingDelivery[]>([]);
  const [completedProofs, setCompletedProofs] = useState<DeliveryProof[]>([]);
  const [activeTab, setActiveTab] = useState<'pending' | 'completed'>('pending');
  const [selectedDelivery, setSelectedDelivery] = useState<PendingDelivery | null>(null);
  const [proofType, setProofType] = useState<'signature' | 'photo' | 'code' | 'contactless'>('signature');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [verificationCode, setVerificationCode] = useState('');

  useEffect(() => {
    loadUserData();
    loadPendingDeliveries();
    loadCompletedProofs();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadPendingDeliveries = async () => {
    // Mock pending deliveries
    const mockDeliveries: PendingDelivery[] = [
      {
        id: 'DEL-001',
        orderId: 'ORD-001',
        customerName: 'Sarah Johnson',
        address: '123 Main St, Downtown',
        packageCount: 2,
        specialInstructions: 'Ring doorbell twice, leave at door if no answer',
        requiresSignature: true,
        contactlessAllowed: false
      },
      {
        id: 'DEL-002',
        orderId: 'ORD-002',
        customerName: 'Mike Chen',
        address: '456 Oak Ave, Midtown',
        packageCount: 1,
        requiresSignature: false,
        contactlessAllowed: true
      },
      {
        id: 'DEL-003',
        orderId: 'ORD-003',
        customerName: 'Emily Davis',
        address: '789 Pine Rd, Uptown',
        packageCount: 3,
        specialInstructions: 'Fragile items - handle with care',
        requiresSignature: true,
        contactlessAllowed: true
      }
    ];
    setPendingDeliveries(mockDeliveries);
  };

  const loadCompletedProofs = async () => {
    // Mock completed proofs
    const mockProofs: DeliveryProof[] = [
      {
        id: 'PROOF-001',
        orderId: 'ORD-100',
        customerName: 'John Smith',
        address: '321 Elm St, Downtown',
        deliveryTime: '2024-01-15T14:30:00Z',
        proofType: 'signature',
        proofData: { signature: 'base64_signature_data' },
        notes: 'Delivered to customer directly',
        recipientName: 'John Smith',
        location: { latitude: 40.7128, longitude: -74.0060 }
      },
      {
        id: 'PROOF-002',
        orderId: 'ORD-101',
        customerName: 'Lisa Brown',
        address: '654 Maple Ave, Midtown',
        deliveryTime: '2024-01-15T15:45:00Z',
        proofType: 'photo',
        proofData: { photoUrl: 'photo_url' },
        notes: 'Left at front door as requested',
        location: { latitude: 40.7589, longitude: -73.9851 }
      }
    ];
    setCompletedProofs(mockProofs);
  };

  if (!permissionService.hasPermission('proof_of_delivery')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="document-text" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Delivery Proof Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires delivery proof permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const handleStartDeliveryProof = (delivery: PendingDelivery) => {
    setSelectedDelivery(delivery);
    setProofType(delivery.requiresSignature ? 'signature' : 'photo');
    setDeliveryNotes('');
    setRecipientName('');
    setVerificationCode('');
  };

  const handleCancelProof = () => {
    setSelectedDelivery(null);
    setDeliveryNotes('');
    setRecipientName('');
    setVerificationCode('');
  };

  const handleSubmitProof = () => {
    if (!selectedDelivery) return;

    // Validate required fields
    if (proofType === 'signature' && !recipientName.trim()) {
      Alert.alert('Missing Information', 'Please enter the recipient name for signature delivery');
      return;
    }

    if (proofType === 'code' && !verificationCode.trim()) {
      Alert.alert('Missing Information', 'Please enter the verification code');
      return;
    }

    // Create proof record
    const newProof: DeliveryProof = {
      id: 'PROOF-' + Date.now(),
      orderId: selectedDelivery.orderId,
      customerName: selectedDelivery.customerName,
      address: selectedDelivery.address,
      deliveryTime: new Date().toISOString(),
      proofType,
      proofData: getProofData(),
      notes: deliveryNotes.trim() || undefined,
      recipientName: recipientName.trim() || undefined,
      location: {
        latitude: 40.7128 + (Math.random() - 0.5) * 0.01,
        longitude: -74.0060 + (Math.random() - 0.5) * 0.01
      }
    };

    // Add to completed proofs
    setCompletedProofs(prev => [newProof, ...prev]);

    // Remove from pending deliveries
    setPendingDeliveries(prev => prev.filter(d => d.id !== selectedDelivery.id));

    // Reset form
    setSelectedDelivery(null);
    setDeliveryNotes('');
    setRecipientName('');
    setVerificationCode('');

    Alert.alert('Delivery Confirmed', `Proof of delivery recorded for ${selectedDelivery.customerName}`);
  };

  const getProofData = () => {
    switch (proofType) {
      case 'signature':
        return { signature: 'mock_signature_data', recipientName };
      case 'photo':
        return { photoUrl: 'mock_photo_url', timestamp: new Date().toISOString() };
      case 'code':
        return { verificationCode, timestamp: new Date().toISOString() };
      case 'contactless':
        return { method: 'contactless', timestamp: new Date().toISOString() };
      default:
        return {};
    }
  };

  const getProofTypeIcon = (type: string) => {
    switch (type) {
      case 'signature': return 'create';
      case 'photo': return 'camera';
      case 'code': return 'keypad';
      case 'contactless': return 'wifi';
      default: return 'document';
    }
  };

  const renderPendingDeliveries = () => (
    <ScrollView style={styles.deliveriesContainer}>
      {pendingDeliveries.map((delivery) => (
        <View key={delivery.id} style={styles.deliveryCard}>
          <View style={styles.deliveryHeader}>
            <View style={styles.deliveryInfo}>
              <Text style={styles.deliveryCustomer}>{delivery.customerName}</Text>
              <Text style={styles.deliveryAddress}>{delivery.address}</Text>
              <Text style={styles.deliveryOrder}>Order: {delivery.orderId}</Text>
            </View>
            <View style={styles.deliveryMeta}>
              <View style={styles.packageCount}>
                <Ionicons name="cube" size={16} color={theme.colors.text.secondary} />
                <Text style={styles.packageCountText}>{delivery.packageCount}</Text>
              </View>
            </View>
          </View>

          {delivery.specialInstructions && (
            <View style={styles.instructionsContainer}>
              <Ionicons name="information-circle" size={16} color={theme.colors.accent} />
              <Text style={styles.instructionsText}>{delivery.specialInstructions}</Text>
            </View>
          )}

          <View style={styles.deliveryRequirements}>
            {delivery.requiresSignature && (
              <View style={styles.requirement}>
                <Ionicons name="create" size={16} color="#FF9500" />
                <Text style={styles.requirementText}>Signature Required</Text>
              </View>
            )}
            {delivery.contactlessAllowed && (
              <View style={styles.requirement}>
                <Ionicons name="wifi" size={16} color="#34C759" />
                <Text style={styles.requirementText}>Contactless OK</Text>
              </View>
            )}
          </View>

          <TouchableOpacity
            style={styles.startProofButton}
            onPress={() => handleStartDeliveryProof(delivery)}
          >
            <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
            <Text style={styles.startProofButtonText}>Start Delivery</Text>
          </TouchableOpacity>
        </View>
      ))}

      {pendingDeliveries.length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="checkmark-done" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.emptyStateText}>No Pending Deliveries</Text>
          <Text style={styles.emptyStateSubtext}>All deliveries have been completed</Text>
        </View>
      )}
    </ScrollView>
  );

  const renderCompletedProofs = () => (
    <ScrollView style={styles.proofsContainer}>
      {completedProofs.map((proof) => (
        <View key={proof.id} style={styles.proofCard}>
          <View style={styles.proofHeader}>
            <View style={styles.proofInfo}>
              <Text style={styles.proofCustomer}>{proof.customerName}</Text>
              <Text style={styles.proofAddress}>{proof.address}</Text>
              <Text style={styles.proofTime}>
                {new Date(proof.deliveryTime).toLocaleString()}
              </Text>
            </View>
            <View style={styles.proofType}>
              <Ionicons 
                name={getProofTypeIcon(proof.proofType) as any} 
                size={24} 
                color={theme.colors.accent} 
              />
              <Text style={styles.proofTypeText}>{proof.proofType.toUpperCase()}</Text>
            </View>
          </View>

          {proof.recipientName && (
            <View style={styles.proofDetail}>
              <Text style={styles.proofDetailLabel}>Recipient:</Text>
              <Text style={styles.proofDetailValue}>{proof.recipientName}</Text>
            </View>
          )}

          {proof.notes && (
            <View style={styles.proofNotes}>
              <Text style={styles.proofNotesText}>{proof.notes}</Text>
            </View>
          )}

          <View style={styles.proofActions}>
            <TouchableOpacity style={styles.viewProofButton}>
              <Ionicons name="eye" size={16} color={theme.colors.accent} />
              <Text style={styles.viewProofButtonText}>View Proof</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.shareProofButton}>
              <Ionicons name="share" size={16} color={theme.colors.accent} />
              <Text style={styles.shareProofButtonText}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {completedProofs.length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="document-text" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.emptyStateText}>No Completed Deliveries</Text>
          <Text style={styles.emptyStateSubtext}>Delivery proofs will appear here</Text>
        </View>
      )}
    </ScrollView>
  );

  const renderProofModal = () => (
    <Modal
      visible={!!selectedDelivery}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleCancelProof}
    >
      {selectedDelivery && (
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Proof of Delivery</Text>
            <TouchableOpacity onPress={handleCancelProof}>
              <Ionicons name="close" size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.deliveryInfoSection}>
              <Text style={styles.modalCustomer}>{selectedDelivery.customerName}</Text>
              <Text style={styles.modalAddress}>{selectedDelivery.address}</Text>
              <Text style={styles.modalOrder}>Order: {selectedDelivery.orderId}</Text>
            </View>

            <View style={styles.proofTypeSection}>
              <Text style={styles.sectionTitle}>Proof Type</Text>
              <View style={styles.proofTypeOptions}>
                {[
                  { key: 'signature', label: 'Signature', icon: 'create', available: true },
                  { key: 'photo', label: 'Photo', icon: 'camera', available: true },
                  { key: 'code', label: 'Verification Code', icon: 'keypad', available: true },
                  { key: 'contactless', label: 'Contactless', icon: 'wifi', available: selectedDelivery.contactlessAllowed }
                ].map((option) => (
                  <TouchableOpacity
                    key={option.key}
                    style={[
                      styles.proofTypeOption,
                      proofType === option.key && styles.proofTypeOptionActive,
                      !option.available && styles.proofTypeOptionDisabled
                    ]}
                    onPress={() => option.available && setProofType(option.key as any)}
                    disabled={!option.available}
                  >
                    <Ionicons 
                      name={option.icon as any} 
                      size={20} 
                      color={proofType === option.key ? '#FFFFFF' : theme.colors.text.secondary} 
                    />
                    <Text style={[
                      styles.proofTypeOptionText,
                      { color: proofType === option.key ? '#FFFFFF' : theme.colors.text.primary },
                      !option.available && { color: theme.colors.text.secondary }
                    ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {proofType === 'signature' && (
              <View style={styles.inputSection}>
                <Text style={styles.inputLabel}>Recipient Name *</Text>
                <TextInput
                  style={styles.textInput}
                  value={recipientName}
                  onChangeText={setRecipientName}
                  placeholder="Enter recipient name"
                  placeholderTextColor={theme.colors.text.secondary}
                />
              </View>
            )}

            {proofType === 'code' && (
              <View style={styles.inputSection}>
                <Text style={styles.inputLabel}>Verification Code *</Text>
                <TextInput
                  style={styles.textInput}
                  value={verificationCode}
                  onChangeText={setVerificationCode}
                  placeholder="Enter verification code"
                  placeholderTextColor={theme.colors.text.secondary}
                />
              </View>
            )}

            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>Delivery Notes</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={deliveryNotes}
                onChangeText={setDeliveryNotes}
                placeholder="Add any delivery notes..."
                placeholderTextColor={theme.colors.text.secondary}
                multiline
                numberOfLines={3}
              />
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.cancelButton} onPress={handleCancelProof}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.submitButton} onPress={handleSubmitProof}>
              <Ionicons name="checkmark" size={20} color="#FFFFFF" />
              <Text style={styles.submitButtonText}>Confirm Delivery</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.tabContainer}>
        {[
          { key: 'pending', label: 'Pending', icon: 'time', count: pendingDeliveries.length },
          { key: 'completed', label: 'Completed', icon: 'checkmark-done', count: completedProofs.length }
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key as any)}
          >
            <View style={styles.tabContent}>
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
              {tab.count > 0 && (
                <View style={styles.tabBadge}>
                  <Text style={styles.tabBadgeText}>{tab.count}</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 'pending' && renderPendingDeliveries()}
      {activeTab === 'completed' && renderCompletedProofs()}
      {renderProofModal()}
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.accent,
  },
  tabContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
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
  deliveriesContainer: {
    flex: 1,
    padding: 16,
  },
  deliveryCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  deliveryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  deliveryInfo: {
    flex: 1,
  },
  deliveryCustomer: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  deliveryAddress: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  deliveryOrder: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  deliveryMeta: {
    alignItems: 'flex-end',
  },
  packageCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  packageCountText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  instructionsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 8,
    marginBottom: 12,
  },
  instructionsText: {
    fontSize: 14,
    color: theme.colors.text.primary,
    flex: 1,
  },
  deliveryRequirements: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  requirement: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  requirementText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  startProofButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: '#34C759',
    borderRadius: 8,
    gap: 8,
  },
  startProofButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  proofsContainer: {
    flex: 1,
    padding: 16,
  },
  proofCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  proofHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  proofInfo: {
    flex: 1,
  },
  proofCustomer: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  proofAddress: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  proofTime: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  proofType: {
    alignItems: 'center',
    gap: 4,
  },
  proofTypeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: theme.colors.accent,
  },
  proofDetail: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  proofDetailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginRight: 8,
  },
  proofDetailValue: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  proofNotes: {
    padding: 12,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 8,
    marginBottom: 12,
  },
  proofNotesText: {
    fontSize: 14,
    color: theme.colors.text.primary,
  },
  proofActions: {
    flexDirection: 'row',
    gap: 12,
  },
  viewProofButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: theme.colors.accent,
    borderRadius: 6,
    gap: 4,
  },
  viewProofButtonText: {
    color: theme.colors.accent,
    fontSize: 14,
    fontWeight: '600',
  },
  shareProofButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: theme.colors.accent,
    borderRadius: 6,
    gap: 4,
  },
  shareProofButtonText: {
    color: theme.colors.accent,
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
  deliveryInfoSection: {
    marginBottom: 24,
  },
  modalCustomer: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  modalAddress: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  modalOrder: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  proofTypeSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  proofTypeOptions: {
    gap: 8,
  },
  proofTypeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    gap: 12,
  },
  proofTypeOptionActive: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  proofTypeOptionDisabled: {
    opacity: 0.5,
  },
  proofTypeOptionText: {
    fontSize: 16,
    fontWeight: '600',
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
    height: 80,
    textAlignVertical: 'top',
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
    backgroundColor: '#34C759',
    borderRadius: 8,
    gap: 8,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
