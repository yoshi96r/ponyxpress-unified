import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface ScannedPackage {
  id: string;
  trackingNumber: string;
  customerName: string;
  address: string;
  weight: number;
  dimensions: string;
  status: 'scanned' | 'loaded' | 'in_transit' | 'delivered';
  scanTime: string;
  packageType: 'standard' | 'fragile' | 'express' | 'oversized';
  specialHandling?: string[];
}

interface ScanSession {
  id: string;
  startTime: string;
  totalPackages: number;
  scannedPackages: number;
  route: string;
  driver: string;
}

export default function PackageScanning() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [packages, setPackages] = useState<ScannedPackage[]>([]);
  const [currentSession, setCurrentSession] = useState<ScanSession | null>(null);
  const [activeTab, setActiveTab] = useState<'scan' | 'packages' | 'session'>('scan');
  const [scannerActive, setScannerActive] = useState(false);
  const [showPackageDetails, setShowPackageDetails] = useState<ScannedPackage | null>(null);

  useEffect(() => {
    loadUserData();
    loadCurrentSession();
    loadPackages();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadCurrentSession = async () => {
    // Mock scan session
    const mockSession: ScanSession = {
      id: 'SESSION-001',
      startTime: new Date().toISOString(),
      totalPackages: 25,
      scannedPackages: 18,
      route: 'Route A-Downtown',
      driver: 'Alex Rodriguez'
    };
    setCurrentSession(mockSession);
  };

  const loadPackages = async () => {
    // Mock scanned packages
    const mockPackages: ScannedPackage[] = [
      {
        id: 'PKG-001',
        trackingNumber: 'PX123456789',
        customerName: 'Sarah Johnson',
        address: '123 Main St, Downtown',
        weight: 2.5,
        dimensions: '12x8x6 in',
        status: 'scanned',
        scanTime: '2024-01-15T10:30:00Z',
        packageType: 'standard'
      },
      {
        id: 'PKG-002',
        trackingNumber: 'PX987654321',
        customerName: 'Mike Chen',
        address: '456 Oak Ave, Midtown',
        weight: 0.8,
        dimensions: '8x6x4 in',
        status: 'loaded',
        scanTime: '2024-01-15T10:32:00Z',
        packageType: 'fragile',
        specialHandling: ['Handle with care', 'This side up']
      },
      {
        id: 'PKG-003',
        trackingNumber: 'PX456789123',
        customerName: 'Emily Davis',
        address: '789 Pine Rd, Uptown',
        weight: 5.2,
        dimensions: '16x12x10 in',
        status: 'in_transit',
        scanTime: '2024-01-15T10:35:00Z',
        packageType: 'express'
      }
    ];
    setPackages(mockPackages);
  };

  if (!permissionService.hasPermission('package_scanning')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="scan" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Scanner Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires package scanning permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const handleStartScanning = () => {
    setScannerActive(true);
    Alert.alert('Scanner Active', 'Point camera at package barcode or QR code');
    
    // Simulate scanning after 2 seconds
    setTimeout(() => {
      handlePackageScanned('PX' + Math.random().toString().substr(2, 9));
    }, 2000);
  };

  const handleStopScanning = () => {
    setScannerActive(false);
  };

  const handlePackageScanned = (trackingNumber: string) => {
    setScannerActive(false);
    
    // Check if package already exists
    const existingPackage = packages.find(p => p.trackingNumber === trackingNumber);
    if (existingPackage) {
      Alert.alert('Package Already Scanned', `Package ${trackingNumber} was already scanned`);
      return;
    }

    // Create new scanned package
    const newPackage: ScannedPackage = {
      id: 'PKG-' + Date.now(),
      trackingNumber,
      customerName: 'Customer ' + Math.floor(Math.random() * 1000),
      address: 'Address ' + Math.floor(Math.random() * 1000),
      weight: Math.round((Math.random() * 10 + 0.5) * 10) / 10,
      dimensions: `${Math.floor(Math.random() * 20 + 5)}x${Math.floor(Math.random() * 15 + 5)}x${Math.floor(Math.random() * 10 + 3)} in`,
      status: 'scanned',
      scanTime: new Date().toISOString(),
      packageType: ['standard', 'fragile', 'express', 'oversized'][Math.floor(Math.random() * 4)] as any
    };

    setPackages(prev => [newPackage, ...prev]);
    
    if (currentSession) {
      setCurrentSession(prev => prev ? {
        ...prev,
        scannedPackages: prev.scannedPackages + 1
      } : null);
    }

    Alert.alert('Package Scanned', `Successfully scanned package ${trackingNumber}`);
  };

  const handlePackageAction = (packageId: string, action: 'load' | 'unload' | 'mark_delivered' | 'report_issue') => {
    const pkg = packages.find(p => p.id === packageId);
    if (!pkg) return;

    switch (action) {
      case 'load':
        setPackages(prev => prev.map(p => 
          p.id === packageId ? { ...p, status: 'loaded' } : p
        ));
        Alert.alert('Package Loaded', `Package ${pkg.trackingNumber} loaded onto vehicle`);
        break;
      case 'unload':
        setPackages(prev => prev.map(p => 
          p.id === packageId ? { ...p, status: 'scanned' } : p
        ));
        Alert.alert('Package Unloaded', `Package ${pkg.trackingNumber} unloaded from vehicle`);
        break;
      case 'mark_delivered':
        setPackages(prev => prev.map(p => 
          p.id === packageId ? { ...p, status: 'delivered' } : p
        ));
        Alert.alert('Package Delivered', `Package ${pkg.trackingNumber} marked as delivered`);
        break;
      case 'report_issue':
        Alert.alert('Report Issue', `Issue reported for package ${pkg.trackingNumber}`);
        break;
    }
  };

  const getPackageTypeColor = (type: string) => {
    switch (type) {
      case 'express': return '#FF3B30';
      case 'fragile': return '#FF9500';
      case 'oversized': return '#AF52DE';
      case 'standard': return '#007AFF';
      default: return theme.colors.text.secondary;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scanned': return '#007AFF';
      case 'loaded': return '#FF9500';
      case 'in_transit': return '#FF9500';
      case 'delivered': return '#34C759';
      default: return theme.colors.text.secondary;
    }
  };

  const renderScanner = () => (
    <View style={styles.scannerContainer}>
      <View style={styles.scannerHeader}>
        <Text style={styles.scannerTitle}>Package Scanner</Text>
        <Text style={styles.scannerSubtitle}>Scan package barcodes or QR codes</Text>
      </View>

      <View style={styles.scannerViewfinder}>
        {scannerActive ? (
          <View style={styles.scannerActive}>
            <View style={styles.scannerFrame}>
              <View style={styles.scannerCorner} />
              <View style={[styles.scannerCorner, styles.scannerCornerTopRight]} />
              <View style={[styles.scannerCorner, styles.scannerCornerBottomLeft]} />
              <View style={[styles.scannerCorner, styles.scannerCornerBottomRight]} />
            </View>
            <Text style={styles.scannerActiveText}>Scanning...</Text>
            <TouchableOpacity style={styles.stopScanButton} onPress={handleStopScanning}>
              <Text style={styles.stopScanButtonText}>Stop Scanning</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.scannerInactive}>
            <Ionicons name="scan" size={64} color={theme.colors.text.secondary} />
            <Text style={styles.scannerInactiveText}>Tap to start scanning</Text>
            <TouchableOpacity style={styles.startScanButton} onPress={handleStartScanning}>
              <Ionicons name="camera" size={20} color="#FFFFFF" />
              <Text style={styles.startScanButtonText}>Start Scanner</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.scannerStats}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{packages.length}</Text>
          <Text style={styles.statLabel}>Scanned Today</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{packages.filter(p => p.status === 'loaded').length}</Text>
          <Text style={styles.statLabel}>Loaded</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{packages.filter(p => p.status === 'delivered').length}</Text>
          <Text style={styles.statLabel}>Delivered</Text>
        </View>
      </View>
    </View>
  );

  const renderPackages = () => (
    <ScrollView style={styles.packagesContainer}>
      {packages.map((pkg) => (
        <View key={pkg.id} style={styles.packageCard}>
          <View style={styles.packageHeader}>
            <View style={styles.packageInfo}>
              <Text style={styles.packageTrackingNumber}>{pkg.trackingNumber}</Text>
              <Text style={styles.packageCustomer}>{pkg.customerName}</Text>
              <Text style={styles.packageAddress}>{pkg.address}</Text>
            </View>
            <View style={styles.packageMeta}>
              <View style={[styles.packageTypeBadge, { backgroundColor: getPackageTypeColor(pkg.packageType) }]}>
                <Text style={styles.packageTypeText}>{pkg.packageType.toUpperCase()}</Text>
              </View>
              <View style={[styles.packageStatusBadge, { backgroundColor: getStatusColor(pkg.status) }]}>
                <Text style={styles.packageStatusText}>{pkg.status.replace('_', ' ').toUpperCase()}</Text>
              </View>
            </View>
          </View>

          <View style={styles.packageDetails}>
            <View style={styles.packageDetailRow}>
              <Ionicons name="scale" size={16} color={theme.colors.text.secondary} />
              <Text style={styles.packageDetailText}>{pkg.weight} lbs</Text>
            </View>
            <View style={styles.packageDetailRow}>
              <Ionicons name="cube" size={16} color={theme.colors.text.secondary} />
              <Text style={styles.packageDetailText}>{pkg.dimensions}</Text>
            </View>
            <View style={styles.packageDetailRow}>
              <Ionicons name="time" size={16} color={theme.colors.text.secondary} />
              <Text style={styles.packageDetailText}>
                {new Date(pkg.scanTime).toLocaleTimeString()}
              </Text>
            </View>
          </View>

          {pkg.specialHandling && pkg.specialHandling.length > 0 && (
            <View style={styles.specialHandlingContainer}>
              <Ionicons name="warning" size={16} color="#FF9500" />
              <Text style={styles.specialHandlingText}>
                {pkg.specialHandling.join(', ')}
              </Text>
            </View>
          )}

          <View style={styles.packageActions}>
            {pkg.status === 'scanned' && (
              <TouchableOpacity
                style={[styles.actionButton, styles.loadButton]}
                onPress={() => handlePackageAction(pkg.id, 'load')}
              >
                <Ionicons name="arrow-up" size={16} color="#FFFFFF" />
                <Text style={styles.actionButtonText}>Load</Text>
              </TouchableOpacity>
            )}
            {pkg.status === 'loaded' && (
              <>
                <TouchableOpacity
                  style={[styles.actionButton, styles.unloadButton]}
                  onPress={() => handlePackageAction(pkg.id, 'unload')}
                >
                  <Ionicons name="arrow-down" size={16} color="#FFFFFF" />
                  <Text style={styles.actionButtonText}>Unload</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.deliverButton]}
                  onPress={() => handlePackageAction(pkg.id, 'mark_delivered')}
                >
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                  <Text style={styles.actionButtonText}>Deliver</Text>
                </TouchableOpacity>
              </>
            )}
            <TouchableOpacity
              style={[styles.actionButton, styles.detailsButton]}
              onPress={() => setShowPackageDetails(pkg)}
            >
              <Ionicons name="information-circle" size={16} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Details</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const renderSession = () => (
    <View style={styles.sessionContainer}>
      {currentSession && (
        <>
          <View style={styles.sessionHeader}>
            <Text style={styles.sessionTitle}>Current Session</Text>
            <Text style={styles.sessionRoute}>{currentSession.route}</Text>
          </View>

          <View style={styles.sessionStats}>
            <View style={styles.sessionStatCard}>
              <Text style={styles.sessionStatValue}>{currentSession.scannedPackages}</Text>
              <Text style={styles.sessionStatLabel}>Scanned</Text>
            </View>
            <View style={styles.sessionStatCard}>
              <Text style={styles.sessionStatValue}>{currentSession.totalPackages}</Text>
              <Text style={styles.sessionStatLabel}>Total</Text>
            </View>
            <View style={styles.sessionStatCard}>
              <Text style={styles.sessionStatValue}>
                {Math.round((currentSession.scannedPackages / currentSession.totalPackages) * 100)}%
              </Text>
              <Text style={styles.sessionStatLabel}>Progress</Text>
            </View>
          </View>

          <View style={styles.sessionProgress}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${(currentSession.scannedPackages / currentSession.totalPackages) * 100}%` }
                ]} 
              />
            </View>
          </View>

          <View style={styles.sessionActions}>
            <TouchableOpacity style={styles.sessionActionButton}>
              <Ionicons name="pause" size={20} color="#FFFFFF" />
              <Text style={styles.sessionActionText}>Pause Session</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.sessionActionButton, styles.endSessionButton]}>
              <Ionicons name="stop" size={20} color="#FFFFFF" />
              <Text style={styles.sessionActionText}>End Session</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.tabContainer}>
        {[
          { key: 'scan', label: 'Scanner', icon: 'scan' },
          { key: 'packages', label: 'Packages', icon: 'cube' },
          { key: 'session', label: 'Session', icon: 'time' }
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

      {activeTab === 'scan' && renderScanner()}
      {activeTab === 'packages' && renderPackages()}
      {activeTab === 'session' && renderSession()}

      <Modal
        visible={!!showPackageDetails}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowPackageDetails(null)}
      >
        {showPackageDetails && (
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Package Details</Text>
              <TouchableOpacity onPress={() => setShowPackageDetails(null)}>
                <Ionicons name="close" size={24} color={theme.colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalContent}>
              <Text style={styles.modalTrackingNumber}>{showPackageDetails.trackingNumber}</Text>
              <Text style={styles.modalCustomer}>{showPackageDetails.customerName}</Text>
              <Text style={styles.modalAddress}>{showPackageDetails.address}</Text>
              
              <View style={styles.modalDetailSection}>
                <Text style={styles.modalSectionTitle}>Package Information</Text>
                <Text style={styles.modalDetailText}>Weight: {showPackageDetails.weight} lbs</Text>
                <Text style={styles.modalDetailText}>Dimensions: {showPackageDetails.dimensions}</Text>
                <Text style={styles.modalDetailText}>Type: {showPackageDetails.packageType}</Text>
                <Text style={styles.modalDetailText}>
                  Scanned: {new Date(showPackageDetails.scanTime).toLocaleString()}
                </Text>
              </View>

              {showPackageDetails.specialHandling && (
                <View style={styles.modalDetailSection}>
                  <Text style={styles.modalSectionTitle}>Special Handling</Text>
                  {showPackageDetails.specialHandling.map((instruction, index) => (
                    <Text key={index} style={styles.modalDetailText}>• {instruction}</Text>
                  ))}
                </View>
              )}
            </ScrollView>
          </View>
        )}
      </Modal>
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
  scannerContainer: {
    flex: 1,
    padding: 16,
  },
  scannerHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  scannerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  scannerSubtitle: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: 8,
  },
  scannerViewfinder: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    marginBottom: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scannerActive: {
    alignItems: 'center',
  },
  scannerFrame: {
    width: 200,
    height: 200,
    position: 'relative',
  },
  scannerCorner: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderColor: theme.colors.accent,
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
  },
  scannerCornerTopRight: {
    top: 0,
    right: 0,
    left: 'auto',
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderLeftWidth: 0,
  },
  scannerCornerBottomLeft: {
    bottom: 0,
    top: 'auto',
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderTopWidth: 0,
  },
  scannerCornerBottomRight: {
    bottom: 0,
    right: 0,
    top: 'auto',
    left: 'auto',
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderTopWidth: 0,
    borderLeftWidth: 0,
  },
  scannerActiveText: {
    fontSize: 18,
    color: theme.colors.text.primary,
    marginTop: 24,
  },
  stopScanButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#FF3B30',
    borderRadius: 8,
  },
  stopScanButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  scannerInactive: {
    alignItems: 'center',
  },
  scannerInactiveText: {
    fontSize: 18,
    color: theme.colors.text.secondary,
    marginTop: 16,
  },
  startScanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: theme.colors.accent,
    borderRadius: 8,
    gap: 8,
  },
  startScanButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  scannerStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  statLabel: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  packagesContainer: {
    flex: 1,
    padding: 16,
  },
  packageCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  packageInfo: {
    flex: 1,
  },
  packageTrackingNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  packageCustomer: {
    fontSize: 14,
    color: theme.colors.text.primary,
    marginTop: 4,
  },
  packageAddress: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  packageMeta: {
    alignItems: 'flex-end',
    gap: 8,
  },
  packageTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  packageTypeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  packageStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  packageStatusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  packageDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  packageDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  packageDetailText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  specialHandlingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 8,
    backgroundColor: '#FFF3CD',
    borderRadius: 6,
    marginBottom: 12,
  },
  specialHandlingText: {
    fontSize: 12,
    color: '#856404',
    flex: 1,
  },
  packageActions: {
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
  loadButton: {
    backgroundColor: '#007AFF',
  },
  unloadButton: {
    backgroundColor: '#FF9500',
  },
  deliverButton: {
    backgroundColor: '#34C759',
  },
  detailsButton: {
    backgroundColor: '#8E8E93',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  sessionContainer: {
    flex: 1,
    padding: 16,
  },
  sessionHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  sessionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  sessionRoute: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: 8,
  },
  sessionStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 24,
  },
  sessionStatCard: {
    alignItems: 'center',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    minWidth: 80,
  },
  sessionStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  sessionStatLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  sessionProgress: {
    marginBottom: 32,
  },
  progressBar: {
    height: 8,
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.accent,
  },
  sessionActions: {
    flexDirection: 'row',
    gap: 16,
  },
  sessionActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    backgroundColor: theme.colors.accent,
    borderRadius: 8,
    gap: 8,
  },
  endSessionButton: {
    backgroundColor: '#FF3B30',
  },
  sessionActionText: {
    color: '#FFFFFF',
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
  modalTrackingNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  modalCustomer: {
    fontSize: 18,
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  modalAddress: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginBottom: 24,
  },
  modalDetailSection: {
    marginBottom: 24,
  },
  modalSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  modalDetailText: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
});
