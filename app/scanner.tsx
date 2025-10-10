import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  Modal,
  TextInput,
  ScrollView,
  Switch,
  Dimensions,
  Vibration,
} from "react-native";
import { router } from "expo-router";
import { Camera, Package, X, Flashlight, Edit3, CheckCircle, Scan } from "lucide-react-native";
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

const { width, height } = Dimensions.get('window');

interface ScanResult {
  id: string;
  type: 'barcode' | 'qr' | 'manual';
  data: string;
  timestamp: Date;
  confidence: number;
}

interface ManualEntryForm {
  trackingNumber: string;
  packageType: 'envelope' | 'box' | 'tube' | 'irregular';
  weight: string;
  serviceType: 'standard' | 'express' | 'overnight' | 'same_day';
  specialInstructions: string;
  fragile: boolean;
  requiresSignature: boolean;
}

export default function EnhancedScannerScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [scanResults, setScanResults] = useState<ScanResult[]>([]);
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [isScanning, setIsScanning] = useState(true);
  const [manualForm, setManualForm] = useState<ManualEntryForm>({
    trackingNumber: '',
    packageType: 'box',
    weight: '',
    serviceType: 'standard',
    specialInstructions: '',
    fragile: false,
    requiresSignature: false,
  });

  useEffect(() => {
    initializeScanner();
  }, []);

  const initializeScanner = async () => {
    try {
      const currentUser = await permissionService.getCurrentUser();
      setUser(currentUser);
      await requestCameraPermission();
    } catch (error) {
      console.error("Scanner initialization error:", error);
    }
  };

  const requestCameraPermission = async () => {
    try {
      setHasPermission(true);
      console.log("📷 [MOCK-CAMERA] Camera permission granted - simulator mode active");
    } catch (error) {
      console.error("Camera permission error:", error);
      setHasPermission(false);
    }
  };

  const handleBarCodeScanned = (data: string) => {
    if (!isScanning) return;
    
    setScanned(true);
    setIsScanning(false);
    
    Vibration.vibrate(100);
    
    const scanResult: ScanResult = {
      id: Date.now().toString(),
      type: 'qr',
      data: data,
      timestamp: new Date(),
      confidence: 0.95,
    };
    
    setScanResults(prev => [scanResult, ...prev]);
    
    Alert.alert(
      "📦 Package Scanned Successfully",
      `Tracking Number: ${data}\nConfidence: 95%`,
      [
        {
          text: "Scan Another",
          onPress: () => {
            setScanned(false);
            setIsScanning(true);
          },
        },
        {
          text: "Deliver",
          onPress: () => router.push("/delivery-confirm"),
        },
      ]
    );
  };

  const mockScan = () => {
    const mockTrackingNumber = `FF${Date.now().toString().slice(-8)}`;
    handleBarCodeScanned(mockTrackingNumber);
  };

  const handleManualEntry = () => {
    if (!manualForm.trackingNumber.trim()) {
      Alert.alert("Error", "Please enter a tracking number");
      return;
    }

    const manualResult: ScanResult = {
      id: Date.now().toString(),
      type: 'manual',
      data: manualForm.trackingNumber,
      timestamp: new Date(),
      confidence: 1.0,
    };

    setScanResults(prev => [manualResult, ...prev]);
    setShowManualEntry(false);
    
    // Reset form
    setManualForm({
      trackingNumber: '',
      packageType: 'box',
      weight: '',
      serviceType: 'standard',
      specialInstructions: '',
      fragile: false,
      requiresSignature: false,
    });

    Alert.alert(
      "✅ Package Added Manually",
      `Tracking Number: ${manualForm.trackingNumber}`,
      [
        {
          text: "Add Another",
          onPress: () => setShowManualEntry(true),
        },
        {
          text: "Done",
          onPress: () => router.back(),
        },
      ]
    );
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No access to camera</Text>
        <Text style={styles.errorSubtext}>
          Please enable camera access in settings
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Enhanced Scanner</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="list" size={20} color={theme.colors.primary} />
            {scanResults.length > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{scanResults.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.scannerContainer}>
        {/* Enhanced Camera View */}
        <View style={styles.cameraPlaceholder}>
          <View style={styles.statusIndicator}>
            <View style={[styles.statusDot, { backgroundColor: isScanning ? '#10B981' : '#F59E0B' }]} />
            <Text style={styles.statusText}>
              {isScanning ? 'Scanning Active' : 'Scanning Paused'}
            </Text>
          </View>

          <Camera size={64} color={theme.colors.primary} />
          <Text style={styles.placeholderText}>Advanced Computer Vision Scanner</Text>
          
          <View style={styles.scanModes}>
            <View style={styles.modeChip}>
              <Scan size={16} color="#FFFFFF" />
              <Text style={styles.modeText}>Barcode</Text>
            </View>
            <View style={styles.modeChip}>
              <Ionicons name="qr-code" size={16} color="#FFFFFF" />
              <Text style={styles.modeText}>QR Code</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.mockScanButton} onPress={mockScan}>
            <Scan size={20} color="#FFFFFF" />
            <Text style={styles.mockScanText}>Simulate Scan</Text>
          </TouchableOpacity>
        </View>

        {/* Scanner Overlay */}
        <View style={styles.overlay}>
          <View style={styles.scanArea}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
            
            {isScanning && (
              <View style={styles.scanLine} />
            )}
          </View>
        </View>

        {/* Instructions */}
        <View style={styles.instructions}>
          <Package size={24} color="#fff" />
          <Text style={styles.instructionText}>
            {isScanning ? 'Align package within frame' : 'Tap to resume scanning'}
          </Text>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            style={[styles.controlButton, torchOn && styles.activeControl]}
            onPress={() => setTorchOn(!torchOn)}
          >
            <Flashlight size={24} color={torchOn ? "#FFD700" : "#fff"} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlButton, !isScanning && styles.activeControl]}
            onPress={() => setIsScanning(!isScanning)}
          >
            <Ionicons name={isScanning ? "pause" : "play"} size={24} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => setShowManualEntry(true)}
          >
            <Edit3 size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Enhanced Manual Entry Option */}
      <View style={styles.manualEntry}>
        <Text style={styles.manualEntryText}>Can't scan the package?</Text>
        <TouchableOpacity
          style={styles.manualEntryButton}
          onPress={() => setShowManualEntry(true)}
        >
          <Edit3 size={16} color="#FFFFFF" />
          <Text style={styles.manualEntryButtonText}>Enter Manually</Text>
        </TouchableOpacity>
      </View>

      {/* Manual Entry Modal */}
      <Modal
        visible={showManualEntry}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowManualEntry(false)}
            >
              <X size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Manual Package Entry</Text>
            <TouchableOpacity
              style={styles.modalSaveButton}
              onPress={handleManualEntry}
            >
              <CheckCircle size={24} color={theme.colors.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Tracking Number *</Text>
              <TextInput
                style={styles.formInput}
                value={manualForm.trackingNumber}
                onChangeText={(text) => setManualForm(prev => ({ ...prev, trackingNumber: text }))}
                placeholder="Enter tracking number"
                placeholderTextColor={theme.colors.text.secondary}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Package Type</Text>
              <View style={styles.segmentedControl}>
                {['envelope', 'box', 'tube', 'irregular'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.segmentButton,
                      manualForm.packageType === type && styles.activeSegment
                    ]}
                    onPress={() => setManualForm(prev => ({ ...prev, packageType: type as any }))}
                  >
                    <Text style={[
                      styles.segmentText,
                      manualForm.packageType === type && styles.activeSegmentText
                    ]}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Special Handling</Text>
              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Fragile</Text>
                <Switch
                  value={manualForm.fragile}
                  onValueChange={(value) => setManualForm(prev => ({ ...prev, fragile: value }))}
                  trackColor={{ false: theme.colors.border.primary, true: theme.colors.primary }}
                />
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.primary,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#EF4444',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  scannerContainer: {
    flex: 1,
    position: 'relative',
  },
  cameraPlaceholder: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  statusIndicator: {
    position: 'absolute',
    top: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  placeholderText: {
    color: '#fff',
    fontSize: 18,
    marginTop: 16,
    textAlign: 'center',
  },
  scanModes: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 8,
  },
  modeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  modeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  mockScanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 32,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  mockScanText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanArea: {
    width: 280,
    height: 280,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#FFD700',
    borderWidth: 3,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  scanLine: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#10B981',
    opacity: 0.8,
  },
  instructions: {
    position: 'absolute',
    top: 100,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  instructionText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 8,
  },
  controls: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 40,
  },
  controlButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeControl: {
    backgroundColor: 'rgba(16, 185, 129, 0.3)',
  },
  manualEntry: {
    backgroundColor: theme.colors.background.secondary,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.primary,
  },
  manualEntryText: {
    color: theme.colors.text.secondary,
    fontSize: 14,
  },
  manualEntryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  manualEntryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.primary,
  },
  modalCloseButton: {
    padding: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  modalSaveButton: {
    padding: 8,
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: theme.colors.background.secondary,
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: theme.colors.text.primary,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 4,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  activeSegment: {
    backgroundColor: theme.colors.primary,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.text.secondary,
  },
  activeSegmentText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  switchLabel: {
    fontSize: 16,
    color: theme.colors.text.primary,
  },
  errorText: {
    fontSize: 18,
    color: theme.colors.text.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  errorSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
});
