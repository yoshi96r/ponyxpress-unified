import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, TextInput, Image } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import { Button, Card } from './index';

const ProofOfDelivery = ({ 
  packageInfo, 
  onDeliveryComplete, 
  onCancel,
  isVisible = true 
}) => {
  const [signature, setSignature] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientRelation, setRecipientRelation] = useState('Customer');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const signatureRef = useRef(null);

  const relationOptions = ['Customer', 'Family Member', 'Neighbor', 'Building Manager', 'Security', 'Other'];

  const handleSignatureCapture = () => {
    // Mock signature capture - in real app would use react-native-signature-canvas
    const mockSignature = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
    };
    setSignature(mockSignature);
    Alert.alert('Signature Captured', 'Digital signature has been recorded successfully.');
  };

  const handlePhotoCapture = () => {
    // Mock photo capture - in real app would use react-native-image-picker
    const mockPhoto = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      uri: 'https://via.placeholder.com/300x200/007AFF/FFFFFF?text=Package+Photo',
      type: 'package_condition'
    };
    setPhotos(prev => [...prev, mockPhoto]);
    Alert.alert('Photo Captured', 'Package photo has been added to delivery record.');
  };

  const handleSubmitDelivery = async () => {
    if (!signature) {
      Alert.alert('Signature Required', 'Please capture recipient signature before completing delivery.');
      return;
    }

    if (!recipientName.trim()) {
      Alert.alert('Recipient Name Required', 'Please enter the name of the person receiving the package.');
      return;
    }

    setIsSubmitting(true);

    try {
      const deliveryProof = {
        packageId: packageInfo.id,
        trackingNumber: packageInfo.trackingNumber,
        deliveryTimestamp: new Date().toISOString(),
        location: {
          latitude: 40.7128, // Mock GPS coordinates
          longitude: -74.0060,
          address: packageInfo.deliveryAddress
        },
        recipient: {
          name: recipientName,
          relation: recipientRelation,
          signature: signature
        },
        documentation: {
          photos: photos,
          notes: deliveryNotes,
          driverNotes: `Delivered to ${recipientName} (${recipientRelation})`
        },
        deliveryStatus: 'completed',
        proofOfDeliveryId: `POD-${Date.now()}`
      };

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      Alert.alert(
        'Delivery Completed',
        `Package ${packageInfo.trackingNumber} has been successfully delivered to ${recipientName}.`,
        [
          {
            text: 'Generate PDF',
            onPress: () => generateDeliveryPDF(deliveryProof)
          },
          {
            text: 'Continue',
            onPress: () => onDeliveryComplete?.(deliveryProof)
          }
        ]
      );

    } catch (error) {
      Alert.alert('Delivery Error', 'Failed to complete delivery. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const generateDeliveryPDF = (deliveryProof) => {
    Alert.alert('PDF Generated', 'Proof of delivery PDF has been generated and saved to device.');
  };

  const handleFailedDelivery = () => {
    Alert.alert(
      'Failed Delivery',
      'Record this as a failed delivery attempt?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Record Failed Delivery',
          style: 'destructive',
          onPress: () => {
            const failedDelivery = {
              packageId: packageInfo.id,
              trackingNumber: packageInfo.trackingNumber,
              attemptTimestamp: new Date().toISOString(),
              failureReason: deliveryNotes || 'Customer not available',
              nextAttemptDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
              location: {
                latitude: 40.7128,
                longitude: -74.0060,
                address: packageInfo.deliveryAddress
              },
              deliveryStatus: 'failed_attempt'
            };
            onDeliveryComplete?.(failedDelivery);
          }
        }
      ]
    );
  };

  if (!isVisible) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Proof of Delivery</Text>
        <Text style={styles.trackingNumber}>#{packageInfo?.trackingNumber}</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Package Information */}
        <Card style={styles.packageCard}>
          <Text style={styles.sectionTitle}>Package Information</Text>
          <View style={styles.packageInfo}>
            <Text style={styles.infoLabel}>Delivery Address:</Text>
            <Text style={styles.infoValue}>{packageInfo?.deliveryAddress}</Text>
            <Text style={styles.infoLabel}>Expected Recipient:</Text>
            <Text style={styles.infoValue}>{packageInfo?.recipientName}</Text>
          </View>
        </Card>

        {/* Recipient Information */}
        <Card style={styles.recipientCard}>
          <Text style={styles.sectionTitle}>Recipient Information</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Recipient Name *</Text>
            <TextInput
              style={styles.textInput}
              value={recipientName}
              onChangeText={setRecipientName}
              placeholder="Enter recipient's full name"
              placeholderTextColor={Colors.textSecondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Relationship to Customer</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.relationOptions}>
              {relationOptions.map(option => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.relationOption,
                    recipientRelation === option && styles.relationOptionSelected
                  ]}
                  onPress={() => setRecipientRelation(option)}
                >
                  <Text style={[
                    styles.relationText,
                    recipientRelation === option && styles.relationTextSelected
                  ]}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </Card>

        {/* Signature Capture */}
        <Card style={styles.signatureCard}>
          <Text style={styles.sectionTitle}>Digital Signature *</Text>
          
          {signature ? (
            <View style={styles.signaturePreview}>
              <Text style={styles.signatureConfirmed}>✓ Signature Captured</Text>
              <Text style={styles.signatureTime}>
                {new Date(signature.timestamp).toLocaleTimeString()}
              </Text>
              <TouchableOpacity onPress={() => setSignature(null)}>
                <Text style={styles.retakeSignature}>Retake Signature</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.signatureButton} onPress={handleSignatureCapture}>
              <Text style={styles.signatureButtonText}>📝 Capture Signature</Text>
            </TouchableOpacity>
          )}
        </Card>

        {/* Photo Documentation */}
        <Card style={styles.photoCard}>
          <Text style={styles.sectionTitle}>Photo Documentation</Text>
          
          <TouchableOpacity style={styles.photoButton} onPress={handlePhotoCapture}>
            <Text style={styles.photoButtonText}>📷 Take Package Photo</Text>
          </TouchableOpacity>

          {photos.length > 0 && (
            <View style={styles.photoPreview}>
              <Text style={styles.photoCount}>{photos.length} photo(s) captured</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {photos.map(photo => (
                  <View key={photo.id} style={styles.photoThumbnail}>
                    <Text style={styles.photoIcon}>📷</Text>
                    <Text style={styles.photoTime}>
                      {new Date(photo.timestamp).toLocaleTimeString()}
                    </Text>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}
        </Card>

        {/* Delivery Notes */}
        <Card style={styles.notesCard}>
          <Text style={styles.sectionTitle}>Delivery Notes</Text>
          <TextInput
            style={styles.notesInput}
            value={deliveryNotes}
            onChangeText={setDeliveryNotes}
            placeholder="Add any special notes about the delivery..."
            placeholderTextColor={Colors.textSecondary}
            multiline
            numberOfLines={3}
          />
        </Card>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity 
          style={styles.failedButton} 
          onPress={handleFailedDelivery}
        >
          <Text style={styles.failedButtonText}>Failed Delivery</Text>
        </TouchableOpacity>

        <Button
          title={isSubmitting ? "Completing..." : "Complete Delivery"}
          onPress={handleSubmitDelivery}
          style={[styles.completeButton, isSubmitting && styles.disabledButton]}
          disabled={isSubmitting}
        />
      </View>

      <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
        <Text style={styles.cancelButtonText}>Cancel</Text>
      </TouchableOpacity>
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
    alignItems: 'center',
  },
  title: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  trackingNumber: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  content: {
    flex: 1,
    padding: Spacing.sm,
  },
  packageCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  packageInfo: {
    gap: Spacing.sm,
  },
  infoLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textSecondary,
  },
  infoValue: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  recipientCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  inputGroup: {
    marginBottom: Spacing.md,
  },
  inputLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  textInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: Spacing.sm,
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
    backgroundColor: Colors.white,
  },
  relationOptions: {
    flexDirection: 'row',
  },
  relationOption: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    backgroundColor: Colors.backgroundSecondary,
    marginRight: Spacing.sm,
  },
  relationOptionSelected: {
    backgroundColor: Colors.primary,
  },
  relationText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  relationTextSelected: {
    color: Colors.white,
  },
  signatureCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  signatureButton: {
    backgroundColor: Colors.backgroundSecondary,
    padding: Spacing.lg,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  signatureButtonText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
  },
  signaturePreview: {
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.success + '10',
    borderRadius: 8,
  },
  signatureConfirmed: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.success,
  },
  signatureTime: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  retakeSignature: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary,
    marginTop: Spacing.sm,
  },
  photoCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  photoButton: {
    backgroundColor: Colors.backgroundSecondary,
    padding: Spacing.md,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  photoButtonText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
  },
  photoPreview: {
    marginTop: Spacing.md,
  },
  photoCount: {
    fontSize: Typography.fontSize.sm,
    color: Colors.success,
    marginBottom: Spacing.sm,
  },
  photoThumbnail: {
    width: 80,
    height: 60,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  photoIcon: {
    fontSize: 20,
  },
  photoTime: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  notesCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  notesInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: Spacing.sm,
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
    backgroundColor: Colors.white,
    textAlignVertical: 'top',
    minHeight: 80,
  },
  actionButtons: {
    flexDirection: 'row',
    padding: Spacing.md,
    gap: Spacing.md,
  },
  failedButton: {
    flex: 1,
    backgroundColor: Colors.error,
    padding: Spacing.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  failedButtonText: {
    color: Colors.white,
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
  },
  completeButton: {
    flex: 2,
  },
  disabledButton: {
    opacity: 0.6,
  },
  cancelButton: {
    padding: Spacing.md,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
  },
});

export default ProofOfDelivery;
