import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { SignatureCapture } from '../../components';

const SignatureCaptureScreen = ({ navigation, route }) => {
  const { packageInfo, deliveryId } = route.params || {};
  const [isSubmitting, setIsSubmitting] = useState(false);

  const deliveryInfo = {
    id: deliveryId || 'delivery_123',
    trackingCode: packageInfo?.trackingCode || 'PKG123456789',
    recipientName: packageInfo?.recipientName || '',
    deliveryAddress: packageInfo?.deliveryAddress || '456 Oak Ave, San Francisco, CA',
    timestamp: new Date().toISOString(),
  };

  const handleSignatureCapture = async (signatureData) => {
    try {
      setIsSubmitting(true);
      
      // Simulate API call to submit delivery confirmation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const deliveryConfirmation = {
        deliveryId: deliveryInfo.id,
        trackingCode: deliveryInfo.trackingCode,
        signature: signatureData.imageData,
        recipientName: signatureData.recipientName,
        timestamp: signatureData.timestamp,
        location: 'Current Location', // Would get from GPS
        status: 'delivered',
      };
      
      Alert.alert(
        'Delivery Confirmed!',
        `Package ${deliveryInfo.trackingCode} has been successfully delivered and confirmed.`,
        [
          {
            text: 'View Receipt',
            onPress: () => navigation.navigate('DeliveryReceipt', { 
              deliveryConfirmation 
            })
          },
          {
            text: 'Continue',
            onPress: () => navigation.navigate('CourierDashboard')
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to submit delivery confirmation. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Delivery',
      'Are you sure you want to cancel this delivery confirmation?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes',
          onPress: () => navigation.goBack()
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Delivery Confirmation</Text>
        <Text style={styles.subtitle}>
          Capture recipient signature to confirm delivery
        </Text>
      </View>

      <View style={styles.deliveryInfo}>
        <Text style={styles.infoLabel}>Delivery ID:</Text>
        <Text style={styles.infoValue}>{deliveryInfo.id}</Text>
        
        <Text style={styles.infoLabel}>Tracking Code:</Text>
        <Text style={styles.infoValue}>{deliveryInfo.trackingCode}</Text>
        
        <Text style={styles.infoLabel}>Delivery Address:</Text>
        <Text style={styles.infoValue}>{deliveryInfo.deliveryAddress}</Text>
      </View>

      <View style={styles.content}>
        <SignatureCapture
          deliveryId={deliveryInfo.id}
          onSignatureCapture={handleSignatureCapture}
          onCancel={handleCancel}
          isSubmitting={isSubmitting}
        />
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
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  deliveryInfo: {
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    marginHorizontal: Spacing.lg,
    marginVertical: Spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  infoLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeight.medium,
    marginTop: Spacing.sm,
  },
  infoValue: {
    fontSize: Typography.fontSize.base,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
});

export default SignatureCaptureScreen;
