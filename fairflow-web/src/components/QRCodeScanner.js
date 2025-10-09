import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Dimensions } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import { Button, Card } from './index';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const QRCodeScanner = ({ 
  onScanSuccess,
  onScanError,
  onClose,
  title = "Scan QR Code",
  subtitle = "Position the QR code within the frame",
  style 
}) => {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [isScanning, setIsScanning] = useState(true);
  const [flashOn, setFlashOn] = useState(false);
  const scannerRef = useRef(null);

  useEffect(() => {
    requestCameraPermission();
  }, []);

  const requestCameraPermission = async () => {
    try {
      // In a real React Native app, you would use:
      // import { Camera } from 'expo-camera';
      // const { status } = await Camera.requestCameraPermissionsAsync();
      // setHasPermission(status === 'granted');
      
      // For web/demo purposes, we'll simulate permission
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment' } 
          });
          setHasPermission(true);
          // Stop the stream immediately as we're just checking permission
          stream.getTracks().forEach(track => track.stop());
        } catch (error) {
          setHasPermission(false);
        }
      } else {
        setHasPermission(false);
      }
    } catch (error) {
      console.error('Camera permission error:', error);
      setHasPermission(false);
    }
  };

  const handleBarCodeScanned = ({ type, data }) => {
    if (scanned) return;
    
    setScanned(true);
    setIsScanning(false);
    
    // Validate QR code data
    if (validateQRCode(data)) {
      onScanSuccess && onScanSuccess({
        type,
        data,
        timestamp: new Date().toISOString(),
      });
    } else {
      Alert.alert(
        'Invalid QR Code',
        'This QR code is not valid for package tracking.',
        [
          {
            text: 'Scan Again',
            onPress: () => {
              setScanned(false);
              setIsScanning(true);
            },
          },
          {
            text: 'Cancel',
            onPress: onClose,
            style: 'cancel',
          },
        ]
      );
    }
  };

  const validateQRCode = (data) => {
    // Validate QR code format for package tracking
    // Expected format: PACKAGE_ID:TRACKING_NUMBER or similar
    const patterns = [
      /^PKG:[A-Z0-9]{8,}$/i,           // Package format
      /^TRK:[A-Z0-9]{10,}$/i,          // Tracking format
      /^DELIVERY:[A-Z0-9]{6,}$/i,      // Delivery format
      /^[A-Z0-9]{8,20}$/i,             // Generic alphanumeric
    ];
    
    return patterns.some(pattern => pattern.test(data));
  };

  const toggleFlash = () => {
    setFlashOn(!flashOn);
  };

  const handleManualEntry = () => {
    Alert.prompt(
      'Manual Entry',
      'Enter the tracking code manually:',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Submit',
          onPress: (text) => {
            if (text && validateQRCode(text)) {
              onScanSuccess && onScanSuccess({
                type: 'manual',
                data: text,
                timestamp: new Date().toISOString(),
              });
            } else {
              Alert.alert('Invalid Code', 'Please enter a valid tracking code.');
            }
          },
        },
      ],
      'plain-text'
    );
  };

  if (hasPermission === null) {
    return (
      <View style={[styles.container, styles.loadingContainer, style]}>
        <Text style={styles.loadingText}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={[styles.container, styles.permissionContainer, style]}>
        <Card style={styles.permissionCard}>
          <Text style={styles.permissionTitle}>Camera Access Required</Text>
          <Text style={styles.permissionText}>
            Please enable camera access to scan QR codes for package tracking.
          </Text>
          <View style={styles.permissionActions}>
            <Button
              title="Try Again"
              onPress={requestCameraPermission}
              style={styles.permissionButton}
            />
            <Button
              title="Manual Entry"
              onPress={handleManualEntry}
              variant="outline"
              style={styles.permissionButton}
            />
          </View>
        </Card>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={onClose}
        >
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
        <TouchableOpacity
          style={styles.flashButton}
          onPress={toggleFlash}
        >
          <Text style={styles.flashButtonText}>
            {flashOn ? '🔦' : '💡'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Camera View */}
      <View style={styles.cameraContainer}>
        {/* In a real React Native app, you would use:
            <Camera
              ref={scannerRef}
              style={styles.camera}
              type={Camera.Constants.Type.back}
              flashMode={flashOn ? Camera.Constants.FlashMode.torch : Camera.Constants.FlashMode.off}
              onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
              barCodeScannerSettings={{
                barCodeTypes: [BarCodeScanner.Constants.BarCodeType.qr],
              }}
            />
        */}
        
        {/* Mock camera view for demo */}
        <View style={styles.mockCamera}>
          <Text style={styles.mockCameraText}>
            📷 Camera View
            {'\n'}
            (Demo Mode)
          </Text>
        </View>

        {/* Scanning Overlay */}
        <View style={styles.overlay}>
          {/* Top overlay */}
          <View style={styles.overlayTop} />
          
          {/* Middle section with scanning frame */}
          <View style={styles.overlayMiddle}>
            <View style={styles.overlaySide} />
            <View style={styles.scanningFrame}>
              {/* Corner indicators */}
              <View style={[styles.corner, styles.cornerTopLeft]} />
              <View style={[styles.corner, styles.cornerTopRight]} />
              <View style={[styles.corner, styles.cornerBottomLeft]} />
              <View style={[styles.corner, styles.cornerBottomRight]} />
              
              {/* Scanning line animation */}
              {isScanning && (
                <View style={styles.scanningLine} />
              )}
            </View>
            <View style={styles.overlaySide} />
          </View>
          
          {/* Bottom overlay */}
          <View style={styles.overlayBottom} />
        </View>
      </View>

      {/* Instructions */}
      <View style={styles.instructions}>
        <Text style={styles.instructionText}>
          {isScanning 
            ? "Align the QR code within the frame"
            : "Processing scan..."
          }
        </Text>
        
        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <Button
            title="Manual Entry"
            onPress={handleManualEntry}
            variant="outline"
            size="small"
            style={styles.actionButton}
          />
          
          {scanned && (
            <Button
              title="Scan Again"
              onPress={() => {
                setScanned(false);
                setIsScanning(true);
              }}
              size="small"
              style={styles.actionButton}
            />
          )}
        </View>
      </View>

      {/* Demo Buttons (for testing) */}
      <View style={styles.demoButtons}>
        <Button
          title="Simulate Valid Scan"
          onPress={() => handleBarCodeScanned({
            type: 'qr',
            data: 'PKG:ABC123DEF456'
          })}
          size="small"
          style={styles.demoButton}
        />
        <Button
          title="Simulate Invalid Scan"
          onPress={() => handleBarCodeScanned({
            type: 'qr',
            data: 'INVALID_CODE'
          })}
          variant="outline"
          size="small"
          style={styles.demoButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.black,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
  },
  permissionContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: Spacing.lg,
  },
  permissionCard: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  permissionTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.base,
  },
  permissionActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  permissionButton: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    backgroundColor: Colors.black + 'CC',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.black + '80',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 18,
    color: Colors.white,
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.white + 'CC',
  },
  flashButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.black + '80',
    justifyContent: 'center',
    alignItems: 'center',
  },
  flashButtonText: {
    fontSize: 20,
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  mockCamera: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.backgroundSecondary,
  },
  mockCameraText: {
    fontSize: Typography.fontSize.lg,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  overlayTop: {
    flex: 1,
    backgroundColor: Colors.black + '80',
  },
  overlayMiddle: {
    flexDirection: 'row',
    height: 250,
  },
  overlaySide: {
    flex: 1,
    backgroundColor: Colors.black + '80',
  },
  scanningFrame: {
    width: 250,
    height: 250,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderColor: Colors.primary,
    borderWidth: 3,
  },
  cornerTopLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  cornerTopRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  cornerBottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  cornerBottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  scanningLine: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: Colors.primary,
    // In a real app, you would add animation here
  },
  overlayBottom: {
    flex: 1,
    backgroundColor: Colors.black + '80',
  },
  instructions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.black + 'CC',
    padding: Spacing.lg,
    alignItems: 'center',
  },
  instructionText: {
    fontSize: Typography.fontSize.base,
    color: Colors.white,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  actionButton: {
    minWidth: 120,
  },
  demoButtons: {
    position: 'absolute',
    bottom: 120,
    left: Spacing.lg,
    right: Spacing.lg,
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  demoButton: {
    flex: 1,
  },
});

export default QRCodeScanner;
