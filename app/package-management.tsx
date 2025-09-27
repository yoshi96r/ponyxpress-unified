import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Package, 
  Search, 
  Filter, 
  MapPin, 
  Clock, 
  CheckCircle, 
  XCircle,
  AlertTriangle,
  Truck
} from 'lucide-react-native';
import { useStorage } from '@/providers/StorageProvider';

interface Package {
  id: string;
  trackingNumber: string;
  recipientName: string;
  address: string;
  status: 'pending' | 'in_transit' | 'delivered' | 'failed' | 'returned';
  priority: 'standard' | 'priority' | 'express';
  deliveryDate: string;
  deliveryTime?: string;
  signature?: string;
  notes?: string;
  weight: number;
  dimensions: {
    length: number;
    width: number;
    height: number;
  };
  specialInstructions?: string;
  attempts: number;
  lastAttemptDate?: string;
  estimatedDeliveryTime?: string;
}

export default function PackageManagementScreen() {
  const { getItem, setItem } = useStorage();
  const [packages, setPackages] = useState<Package[]>([]);
  const [filteredPackages, setFilteredPackages] = useState<Package[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [showPackageDetails, setShowPackageDetails] = useState(false);

  useEffect(() => {
    loadPackages();
  }, []);

  useEffect(() => {
    filterPackages();
  }, [packages, searchQuery, selectedStatus, selectedPriority]);

  const loadPackages = async () => {
    try {
      const packageData = await getItem('packages');
      if (packageData) {
        const parsedPackages = JSON.parse(packageData);
        setPackages(parsedPackages);
      } else {
        // Load mock data
        const mockPackages = generateMockPackages();
        setPackages(mockPackages);
        await setItem('packages', JSON.stringify(mockPackages));
      }
    } catch (error) {
      console.error('Failed to load packages:', error);
    }
  };

  const generateMockPackages = (): Package[] => {
    return [
      {
        id: '1',
        trackingNumber: '1Z999AA1234567890',
        recipientName: 'John Smith',
        address: '123 Main St, Anytown, ST 12345',
        status: 'pending',
        priority: 'standard',
        deliveryDate: new Date().toISOString().split('T')[0],
        weight: 2.5,
        dimensions: { length: 12, width: 8, height: 6 },
        attempts: 0,
        estimatedDeliveryTime: '2:00 PM - 4:00 PM',
      },
      {
        id: '2',
        trackingNumber: '1Z999AA1234567891',
        recipientName: 'Jane Doe',
        address: '456 Oak Ave, Somewhere, ST 12346',
        status: 'delivered',
        priority: 'priority',
        deliveryDate: new Date().toISOString().split('T')[0],
        deliveryTime: '10:30 AM',
        weight: 1.2,
        dimensions: { length: 8, width: 6, height: 4 },
        attempts: 1,
        signature: 'J. Doe',
      },
      {
        id: '3',
        trackingNumber: '1Z999AA1234567892',
        recipientName: 'Bob Johnson',
        address: '789 Pine St, Elsewhere, ST 12347',
        status: 'failed',
        priority: 'express',
        deliveryDate: new Date().toISOString().split('T')[0],
        weight: 5.0,
        dimensions: { length: 16, width: 12, height: 8 },
        attempts: 2,
        lastAttemptDate: new Date().toISOString().split('T')[0],
        notes: 'Customer not available',
        specialInstructions: 'Leave with neighbor if not home',
      },
    ];
  };

  const filterPackages = () => {
    let filtered = packages;

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(pkg =>
        pkg.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pkg.recipientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pkg.address.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Status filter
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(pkg => pkg.status === selectedStatus);
    }

    // Priority filter
    if (selectedPriority !== 'all') {
      filtered = filtered.filter(pkg => pkg.priority === selectedPriority);
    }

    setFilteredPackages(filtered);
  };

  const updatePackageStatus = async (packageId: string, newStatus: Package['status'], notes?: string) => {
    const updatedPackages = packages.map(pkg => {
      if (pkg.id === packageId) {
        const updatedPkg = {
          ...pkg,
          status: newStatus,
          notes: notes || pkg.notes,
        };

        if (newStatus === 'delivered') {
          updatedPkg.deliveryTime = new Date().toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          });
        } else if (newStatus === 'failed') {
          updatedPkg.attempts = pkg.attempts + 1;
          updatedPkg.lastAttemptDate = new Date().toISOString().split('T')[0];
        }

        return updatedPkg;
      }
      return pkg;
    });

    setPackages(updatedPackages);
    await setItem('packages', JSON.stringify(updatedPackages));
    console.log(`✅ Package ${packageId} status updated to ${newStatus}`);
  };

  const getStatusColor = (status: Package['status']) => {
    switch (status) {
      case 'pending': return '#FFC107';
      case 'in_transit': return '#17A2B8';
      case 'delivered': return '#28A745';
      case 'failed': return '#DC3545';
      case 'returned': return '#6C757D';
      default: return '#6C757D';
    }
  };

  const getStatusIcon = (status: Package['status']) => {
    switch (status) {
      case 'pending': return <Clock size={16} color="#FFC107" />;
      case 'in_transit': return <Truck size={16} color="#17A2B8" />;
      case 'delivered': return <CheckCircle size={16} color="#28A745" />;
      case 'failed': return <XCircle size={16} color="#DC3545" />;
      case 'returned': return <AlertTriangle size={16} color="#6C757D" />;
      default: return <Package size={16} color="#6C757D" />;
    }
  };

  const getPriorityColor = (priority: Package['priority']) => {
    switch (priority) {
      case 'express': return '#DC3545';
      case 'priority': return '#FFC107';
      case 'standard': return '#28A745';
      default: return '#6C757D';
    }
  };

  const renderPackageItem = (pkg: Package) => (
    <TouchableOpacity
      key={pkg.id}
      style={styles.packageItem}
      onPress={() => {
        setSelectedPackage(pkg);
        setShowPackageDetails(true);
      }}
    >
      <View style={styles.packageHeader}>
        <View style={styles.packageInfo}>
          <Text style={styles.trackingNumber}>{pkg.trackingNumber}</Text>
          <Text style={styles.recipientName}>{pkg.recipientName}</Text>
        </View>
        <View style={styles.packageStatus}>
          {getStatusIcon(pkg.status)}
          <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(pkg.priority) }]}>
            <Text style={styles.priorityText}>{pkg.priority.toUpperCase()}</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.packageDetails}>
        <View style={styles.addressRow}>
          <MapPin size={14} color="#666" />
          <Text style={styles.address}>{pkg.address}</Text>
        </View>
        
        {pkg.estimatedDeliveryTime && (
          <View style={styles.timeRow}>
            <Clock size={14} color="#666" />
            <Text style={styles.estimatedTime}>Est: {pkg.estimatedDeliveryTime}</Text>
          </View>
        )}
        
        {pkg.attempts > 0 && (
          <Text style={styles.attempts}>Attempts: {pkg.attempts}</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Search and Filter Header */}
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Search size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search packages..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Filter size={20} color="#003F87" />
        </TouchableOpacity>
      </View>

      {/* Filter Options */}
      {showFilters && (
        <View style={styles.filterContainer}>
          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>Status:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {['all', 'pending', 'in_transit', 'delivered', 'failed', 'returned'].map(status => (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.filterChip,
                    selectedStatus === status && styles.filterChipActive
                  ]}
                  onPress={() => setSelectedStatus(status)}
                >
                  <Text style={[
                    styles.filterChipText,
                    selectedStatus === status && styles.filterChipTextActive
                  ]}>
                    {status.replace('_', ' ').toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          
          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>Priority:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {['all', 'standard', 'priority', 'express'].map(priority => (
                <TouchableOpacity
                  key={priority}
                  style={[
                    styles.filterChip,
                    selectedPriority === priority && styles.filterChipActive
                  ]}
                  onPress={() => setSelectedPriority(priority)}
                >
                  <Text style={[
                    styles.filterChipText,
                    selectedPriority === priority && styles.filterChipTextActive
                  ]}>
                    {priority.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      )}

      {/* Package List */}
      <ScrollView style={styles.packageList}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryText}>
            {filteredPackages.length} packages
          </Text>
          <Text style={styles.summaryText}>
            {filteredPackages.filter(p => p.status === 'delivered').length} delivered
          </Text>
        </View>
        
        {filteredPackages.map(renderPackageItem)}
      </ScrollView>

      {/* Package Details Modal */}
      <Modal
        visible={showPackageDetails}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Package Details</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowPackageDetails(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
          
          {selectedPackage && (
            <ScrollView style={styles.modalContent}>
              <View style={styles.detailSection}>
                <Text style={styles.detailTitle}>Tracking Information</Text>
                <Text style={styles.detailText}>
                  Tracking: {selectedPackage.trackingNumber}
                </Text>
                <Text style={styles.detailText}>
                  Status: {selectedPackage.status.replace('_', ' ').toUpperCase()}
                </Text>
                <Text style={styles.detailText}>
                  Priority: {selectedPackage.priority.toUpperCase()}
                </Text>
              </View>
              
              <View style={styles.detailSection}>
                <Text style={styles.detailTitle}>Recipient</Text>
                <Text style={styles.detailText}>{selectedPackage.recipientName}</Text>
                <Text style={styles.detailText}>{selectedPackage.address}</Text>
              </View>
              
              <View style={styles.detailSection}>
                <Text style={styles.detailTitle}>Package Details</Text>
                <Text style={styles.detailText}>Weight: {selectedPackage.weight} lbs</Text>
                <Text style={styles.detailText}>
                  Dimensions: {selectedPackage.dimensions.length}" × {selectedPackage.dimensions.width}" × {selectedPackage.dimensions.height}"
                </Text>
                <Text style={styles.detailText}>Attempts: {selectedPackage.attempts}</Text>
              </View>
              
              {selectedPackage.specialInstructions && (
                <View style={styles.detailSection}>
                  <Text style={styles.detailTitle}>Special Instructions</Text>
                  <Text style={styles.detailText}>{selectedPackage.specialInstructions}</Text>
                </View>
              )}
              
              {selectedPackage.notes && (
                <View style={styles.detailSection}>
                  <Text style={styles.detailTitle}>Notes</Text>
                  <Text style={styles.detailText}>{selectedPackage.notes}</Text>
                </View>
              )}
              
              {/* Action Buttons */}
              <View style={styles.actionButtons}>
                {selectedPackage.status === 'pending' && (
                  <>
                    <TouchableOpacity
                      style={[styles.actionButton, { backgroundColor: '#28A745' }]}
                      onPress={() => {
                        updatePackageStatus(selectedPackage.id, 'delivered');
                        setShowPackageDetails(false);
                      }}
                    >
                      <Text style={styles.actionButtonText}>Mark Delivered</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      style={[styles.actionButton, { backgroundColor: '#DC3545' }]}
                      onPress={() => {
                        updatePackageStatus(selectedPackage.id, 'failed', 'Delivery attempt failed');
                        setShowPackageDetails(false);
                      }}
                    >
                      <Text style={styles.actionButtonText}>Mark Failed</Text>
                    </TouchableOpacity>
                  </>
                )}
                
                {selectedPackage.status === 'failed' && (
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: '#FFC107' }]}
                    onPress={() => {
                      updatePackageStatus(selectedPackage.id, 'pending');
                      setShowPackageDetails(false);
                    }}
                  >
                    <Text style={styles.actionButtonText}>Retry Delivery</Text>
                  </TouchableOpacity>
                )}
              </View>
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  filterButton: {
    padding: 8,
  },
  filterContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filterRow: {
    marginBottom: 12,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  filterChip: {
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#003F87',
  },
  filterChipText: {
    fontSize: 12,
    color: '#666',
  },
  filterChipTextActive: {
    color: '#fff',
  },
  packageList: {
    flex: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  summaryText: {
    fontSize: 14,
    color: '#666',
  },
  packageItem: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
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
  trackingNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#003F87',
    marginBottom: 4,
  },
  recipientName: {
    fontSize: 14,
    color: '#333',
  },
  packageStatus: {
    alignItems: 'flex-end',
    gap: 8,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
  },
  packageDetails: {
    gap: 8,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  address: {
    flex: 1,
    fontSize: 14,
    color: '#666',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  estimatedTime: {
    fontSize: 14,
    color: '#666',
  },
  attempts: {
    fontSize: 12,
    color: '#DC3545',
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#003F87',
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 16,
    color: '#003F87',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  detailSection: {
    marginBottom: 24,
  },
  detailTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#003F87',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  actionButtons: {
    gap: 12,
    marginTop: 24,
  },
  actionButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});