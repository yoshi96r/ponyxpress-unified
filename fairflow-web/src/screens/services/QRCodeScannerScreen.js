import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { QRCodeScanner } from '../../components';

const QRCodeScannerScreen = ({ navigation, route }) => {
  const { deliveryId, scanType = 'pickup' } = route.params || {};
  const [isProcessing, setIsProcessing] = useState(false);

  const handleScanSuccess = async (scanData) => {
    try {
      setIsProcessing(true);
      
      // Simulate API call to verify package
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const packageInfo = {
        trackingCode: scanData.data,
        deliveryId: deliveryId || 'delivery_123',
        scanType,
        timestamp: scanData.timestamp,
        location: 'Current Location', // Would get from GPS
      };
      
      Alert.alert(
        'Package Verified!',
        `Package ${scanData.data} has been successfully verified for ${scanType}.`,
        [
          {
            text: 'Continue',
            onPress: () => {
              if (scanType === 'pickup') {
                navigation.navigate('CourierPickupConfirmation', { 
                  packageInfo,
                  deliveryId 
                });
              } else {
                navigation.navigate('SignatureCapture', { 
                  packageInfo,
                  deliveryId 
                });
              }
            }
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to verify package. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleScanError = (error) => {
    Alert.alert(
      'Scan Error',
      error.message || 'Failed to scan QR code. Please try again.',
      [
        { text: 'Retry', onPress: () => {} },
        { text: 'Manual Entry', onPress: handleManualEntry }
      ]
    );
  };

  const handleManualEntry = () => {
    navigation.navigate('ManualPackageEntry', {
      deliveryId,
      scanType,
      onSuccess: handleScanSuccess,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {scanType === 'pickup' ? 'Scan Package for Pickup' : 'Scan Package for Delivery'}
        </Text>
        <Text style={styles.subtitle}>
          Position the QR code within the frame to scan
        </Text>
      </View>

      <View style={styles.content}>
        <QRCodeScanner
          onScanSuccess={handleScanSuccess}
          onScanError={handleScanError}
          onManualEntry={handleManualEntry}
          isProcessing={isProcessing}
          scanType={scanType}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Having trouble scanning? Use manual entry or ensure good lighting.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.black,
  },
  header: {
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.black,
  },
  title: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.white,
    textAlign: 'center',
    opacity: 0.8,
  },
  content: {
    flex: 1,
  },
  footer: {
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.black,
  },
  footerText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.white,
    textAlign: 'center',
    opacity: 0.7,
  },
});

export default QRCodeScannerScreen;
