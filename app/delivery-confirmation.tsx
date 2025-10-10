import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  Image,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface DeliveryItem {
  id: string;
  packageId: string;
  customerName: string;
  address: string;
  deliveryType: 'standard' | 'signature_required' | 'photo_required' | 'id_verification';
  status: 'pending' | 'delivered' | 'failed' | 'rescheduled';
  notes?: string;
  photoUrl?: string;
  signatureUrl?: string;
  timestamp?: string;
}

interface DeliveryConfirmation {
  id: string;
  packageId: string;
  deliveryMethod: 'front_door' | 'mailbox' | 'neighbor' | 'office' | 'other';
  recipientName: string;
  signatureRequired: boolean;
  photoRequired: boolean;
  notes: string;
  location: {
    latitude: number;
    longitude: number;
  };
  timestamp: string;
}

export default function DeliveryConfirmation() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [deliveries, setDeliveries] = useState<DeliveryItem[]>([]);
  const [selectedDelivery, setSelectedDelivery] = useState<DeliveryItem | null>(null);
  const [confirmationModal, setConfirmationModal] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<string>('front_door');
  const [recipientName, setRecipientName] = useState('');
  const [notes, setNotes] = useState('');
  const [photoTaken, setPhotoTaken] = useState(false);
  const [signatureCaptured, setSignatureCaptured] = useState(false);

  // Check permissions
  if (!permissionService.hasPermission('delivery_confirmation')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="checkmark-circle" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Delivery Confirmation Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>
            You need delivery confirmation permissions to access this feature.
          </Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  useEffect(() => {
    loadPendingDeliveries();
  }, []);

  const loadPendingDeliveries = () => {
    // Mock data for pending deliveries
    const mockDeliveries: DeliveryItem[] = [
      {
        id: '1',
        packageId: 'PKG-001',
        customerName: 'John Smith',
        address: '123 Main St, Anytown, ST 12345',
        deliveryType: 'signature_required',
        status: 'pending',
      },
      {
        id: '2',
        packageId: 'PKG-002',
        customerName: 'Sarah Johnson',
        address: '456 Oak Ave, Somewhere, ST 67890',
        deliveryType: 'photo_required',
        status: 'pending',
      },
      {
        id: '3',
        packageId: 'PKG-003',
        customerName: 'Mike Wilson',
        address: '789 Pine Rd, Elsewhere, ST 54321',
        deliveryType: 'standard',
        status: 'pending',
      },
    ];
    setDeliveries(mockDeliveries);
  };

  const startDeliveryConfirmation = (delivery: DeliveryItem) => {
    setSelectedDelivery(delivery);
    setRecipientName(delivery.customerName);
    setConfirmationModal(true);
  };

  const takePhoto = () => {
    // Mock photo capture
    Alert.alert('Photo Captured', 'Delivery photo has been taken successfully.');
    setPhotoTaken(true);
  };

  const captureSignature = () => {
    // Mock signature capture
    Alert.alert('Signature Captured', 'Customer signature has been captured successfully.');
    setSignatureCaptured(true);
  };

  const confirmDelivery = () => {
    if (!selectedDelivery) return;

    // Validate required fields
    if (selectedDelivery.deliveryType === 'signature_required' && !signatureCaptured) {
      Alert.alert('Error', 'Signature is required for this delivery.');
      return;
    }

    if (selectedDelivery.deliveryType === 'photo_required' && !photoTaken) {
      Alert.alert('Error', 'Photo is required for this delivery.');
      return;
    }

    if (!recipientName.trim()) {
      Alert.alert('Error', 'Recipient name is required.');
      return;
    }

    // Update delivery status
    const updatedDeliveries = deliveries.map(delivery =>
      delivery.id === selectedDelivery.id
        ? {
            ...delivery,
            status: 'delivered' as const,
            notes,
            timestamp: new Date().toISOString(),
          }
        : delivery
    );

    setDeliveries(updatedDeliveries);
    setConfirmationModal(false);
    resetForm();

    Alert.alert(
      'Delivery Confirmed',
      `Package ${selectedDelivery.packageId} has been successfully delivered.`,
      [
        { text: 'OK', onPress: () => {} }
      ]
    );
  };

  const resetForm = () => {
    setSelectedDelivery(null);
    setDeliveryMethod('front_door');
    setRecipientName('');
    setNotes('');
    setPhotoTaken(false);
    setSignatureCaptured(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return theme.colors.success;
      case 'failed': return theme.colors.error;
      case 'rescheduled': return theme.colors.warning;
      default: return theme.colors.primary[500];
    }
  };

  const getDeliveryTypeIcon = (type: string) => {
    switch (type) {
      case 'signature_required': return 'create-outline';
      case 'photo_required': return 'camera-outline';
      case 'id_verification': return 'card-outline';
      default: return 'cube-outline';
    }
  };

  const pendingDeliveries = deliveries.filter(d => d.status === 'pending');
  const completedDeliveries = deliveries.filter(d => d.status !== 'pending');

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Delivery Confirmation</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Pending Deliveries */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pending Deliveries ({pendingDeliveries.length})</Text>
          {pendingDeliveries.map((delivery) => (
            <View key={delivery.id} style={styles.deliveryCard}>
              <View style={styles.deliveryHeader}>
                <View style={styles.packageInfo}>
                  <Text style={styles.packageId}>{delivery.packageId}</Text>
                  <View style={styles.deliveryTypeBadge}>
                    <Ionicons 
                      name={getDeliveryTypeIcon(delivery.deliveryType)} 
                      size={16} 
                      color={theme.colors.primary[500]} 
                    />
                    <Text style={styles.deliveryTypeText}>
                      {delivery.deliveryType.replace('_', ' ').toUpperCase()}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.confirmButton}
                  onPress={() => startDeliveryConfirmation(delivery)}
                >
                  <Text style={styles.confirmButtonText}>Confirm</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.customerName}>{delivery.customerName}</Text>
              <Text style={styles.address}>{delivery.address}</Text>
            </View>
          ))}
        </View>

        {/* Completed Deliveries */}
        {completedDeliveries.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Completed Deliveries ({completedDeliveries.length})</Text>
            {completedDeliveries.map((delivery) => (
              <View key={delivery.id} style={[styles.deliveryCard, styles.completedCard]}>
                <View style={styles.deliveryHeader}>
                  <View style={styles.packageInfo}>
                    <Text style={styles.packageId}>{delivery.packageId}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(delivery.status) }]}>
                      <Text style={styles.statusText}>{delivery.status.toUpperCase()}</Text>
                    </View>
                  </View>
                  <Text style={styles.timestamp}>
                    {delivery.timestamp ? new Date(delivery.timestamp).toLocaleTimeString() : ''}
                  </Text>
                </View>
                <Text style={styles.customerName}>{delivery.customerName}</Text>
                <Text style={styles.address}>{delivery.address}</Text>
                {delivery.notes && (
                  <Text style={styles.notes}>Notes: {delivery.notes}</Text>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Delivery Confirmation Modal */}
      <Modal
        visible={confirmationModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setConfirmationModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setConfirmationModal(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Confirm Delivery</Text>
            <TouchableOpacity onPress={confirmDelivery}>
              <Text style={styles.confirmText}>Confirm</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {selectedDelivery && (
              <>
                <View style={styles.packageDetails}>
                  <Text style={styles.modalPackageId}>{selectedDelivery.packageId}</Text>
                  <Text style={styles.modalCustomerName}>{selectedDelivery.customerName}</Text>
                  <Text style={styles.modalAddress}>{selectedDelivery.address}</Text>
                </View>

                <View style={styles.formSection}>
                  <Text style={styles.formLabel}>Delivery Method</Text>
                  <View style={styles.deliveryMethods}>
                    {['front_door', 'mailbox', 'neighbor', 'office', 'other'].map((method) => (
                      <TouchableOpacity
                        key={method}
                        style={[
                          styles.methodButton,
                          deliveryMethod === method && styles.selectedMethod
                        ]}
                        onPress={() => setDeliveryMethod(method)}
                      >
                        <Text style={[
                          styles.methodText,
                          deliveryMethod === method && styles.selectedMethodText
                        ]}>
                          {method.replace('_', ' ').toUpperCase()}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.formSection}>
                  <Text style={styles.formLabel}>Recipient Name</Text>
                  <TextInput
                    style={styles.textInput}
                    value={recipientName}
                    onChangeText={setRecipientName}
                    placeholder="Enter recipient name"
                    placeholderTextColor={theme.colors.text.secondary}
                  />
                </View>

                {/* Required Actions */}
                {selectedDelivery.deliveryType === 'photo_required' && (
                  <View style={styles.formSection}>
                    <Text style={styles.formLabel}>Photo Required</Text>
                    <TouchableOpacity
                      style={[styles.actionButton, photoTaken && styles.completedAction]}
                      onPress={takePhoto}
                    >
                      <Ionicons 
                        name={photoTaken ? "checkmark-circle" : "camera"} 
                        size={24} 
                        color={photoTaken ? theme.colors.success : theme.colors.primary[500]} 
                      />
                      <Text style={[styles.actionButtonText, photoTaken && styles.completedActionText]}>
                        {photoTaken ? 'Photo Captured' : 'Take Photo'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                {selectedDelivery.deliveryType === 'signature_required' && (
                  <View style={styles.formSection}>
                    <Text style={styles.formLabel}>Signature Required</Text>
                    <TouchableOpacity
                      style={[styles.actionButton, signatureCaptured && styles.completedAction]}
                      onPress={captureSignature}
                    >
                      <Ionicons 
                        name={signatureCaptured ? "checkmark-circle" : "create"} 
                        size={24} 
                        color={signatureCaptured ? theme.colors.success : theme.colors.primary[500]} 
                      />
                      <Text style={[styles.actionButtonText, signatureCaptured && styles.completedActionText]}>
                        {signatureCaptured ? 'Signature Captured' : 'Capture Signature'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                <View style={styles.formSection}>
                  <Text style={styles.formLabel}>Notes (Optional)</Text>
                  <TextInput
                    style={[styles.textInput, styles.notesInput]}
                    value={notes}
                    onChangeText={setNotes}
                    placeholder="Add delivery notes..."
                    placeholderTextColor={theme.colors.text.secondary}
                    multiline
                    numberOfLines={3}
                  />
                </View>
              </>
            )}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.background.secondary,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  headerRight: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  deliveryCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  completedCard: {
    opacity: 0.8,
  },
  deliveryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  packageInfo: {
    flex: 1,
  },
  packageId: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  deliveryTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary[100],
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  deliveryTypeText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.primary[500],
    marginLeft: 4,
  },
  confirmButton: {
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  customerName: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  address: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  timestamp: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  notes: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 8,
    fontStyle: 'italic',
  },
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  accessDeniedText: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: 16,
    textAlign: 'center',
  },
  accessDeniedSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
  backButtonText: {
    color: theme.colors.primary[500],
    fontSize: 16,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  cancelText: {
    color: theme.colors.text.secondary,
    fontSize: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  confirmText: {
    color: theme.colors.primary[500],
    fontSize: 16,
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  packageDetails: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  modalPackageId: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  modalCustomerName: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  modalAddress: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
  formSection: {
    marginBottom: 24,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  deliveryMethods: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  methodButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background.secondary,
  },
  selectedMethod: {
    backgroundColor: theme.colors.primary[500],
    borderColor: theme.colors.primary[500],
  },
  methodText: {
    fontSize: 14,
    color: theme.colors.text.primary,
  },
  selectedMethodText: {
    color: '#fff',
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
  notesInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.secondary,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    padding: 16,
  },
  completedAction: {
    backgroundColor: theme.colors.success + '20',
    borderColor: theme.colors.success,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text.primary,
    marginLeft: 12,
  },
  completedActionText: {
    color: theme.colors.success,
  },
});
