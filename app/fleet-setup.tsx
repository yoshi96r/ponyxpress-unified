import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Modal,
  TextInput,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface Vehicle {
  id: string;
  name: string;
  type: 'truck' | 'van' | 'car' | 'motorcycle' | 'bicycle';
  licensePlate: string;
  capacity: string;
  status: 'active' | 'maintenance' | 'inactive';
  driver?: string;
  location: string;
  fuelLevel?: number;
  mileage: number;
  lastService: string;
  nextService: string;
}

interface Driver {
  id: string;
  name: string;
  email: string;
  phone: string;
  licenseNumber: string;
  status: 'available' | 'on_duty' | 'off_duty';
  vehicleId?: string;
  rating: number;
  totalDeliveries: number;
}

export default function FleetSetupScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [selectedTab, setSelectedTab] = useState<'vehicles' | 'drivers'>('vehicles');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<Vehicle | Driver | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
    loadVehicles();
    loadDrivers();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadVehicles = () => {
    // Mock data - replace with actual API call
    setVehicles([
      {
        id: '1',
        name: 'Delivery Truck 001',
        type: 'truck',
        licensePlate: 'DT-001-PX',
        capacity: '2000 lbs',
        status: 'active',
        driver: 'John Smith',
        location: 'Warehouse A',
        fuelLevel: 85,
        mileage: 45230,
        lastService: '2024-01-05',
        nextService: '2024-04-05'
      },
      {
        id: '2',
        name: 'Express Van 002',
        type: 'van',
        licensePlate: 'EV-002-PX',
        capacity: '1000 lbs',
        status: 'active',
        driver: 'Sarah Johnson',
        location: 'Route 15',
        fuelLevel: 62,
        mileage: 32150,
        lastService: '2023-12-20',
        nextService: '2024-03-20'
      },
      {
        id: '3',
        name: 'City Car 003',
        type: 'car',
        licensePlate: 'CC-003-PX',
        capacity: '200 lbs',
        status: 'maintenance',
        location: 'Service Center',
        mileage: 28900,
        lastService: '2024-01-08',
        nextService: '2024-01-15'
      }
    ]);
  };

  const loadDrivers = () => {
    // Mock data - replace with actual API call
    setDrivers([
      {
        id: '1',
        name: 'John Smith',
        email: 'john.smith@fairflow.com',
        phone: '+1-555-0101',
        licenseNumber: 'DL123456789',
        status: 'on_duty',
        vehicleId: '1',
        rating: 4.8,
        totalDeliveries: 1250
      },
      {
        id: '2',
        name: 'Sarah Johnson',
        email: 'sarah.johnson@fairflow.com',
        phone: '+1-555-0102',
        licenseNumber: 'DL987654321',
        status: 'on_duty',
        vehicleId: '2',
        rating: 4.9,
        totalDeliveries: 980
      },
      {
        id: '3',
        name: 'Mike Wilson',
        email: 'mike.wilson@fairflow.com',
        phone: '+1-555-0103',
        licenseNumber: 'DL456789123',
        status: 'available',
        rating: 4.7,
        totalDeliveries: 750
      }
    ]);
    setLoading(false);
  };

  const handleAddVehicle = () => {
    setEditingItem(null);
    setShowAddModal(true);
  };

  const handleEditVehicle = (vehicle: Vehicle) => {
    setEditingItem(vehicle);
    setShowAddModal(true);
  };

  const handleDeleteVehicle = (vehicle: Vehicle) => {
    Alert.alert(
      'Delete Vehicle',
      `Are you sure you want to delete "${vehicle.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => {
          setVehicles(vehicles.filter(v => v.id !== vehicle.id));
          Alert.alert('Success', 'Vehicle deleted successfully.');
        }}
      ]
    );
  };

  const getVehicleIcon = (type: string) => {
    switch (type) {
      case 'truck': return 'car-sport';
      case 'van': return 'car';
      case 'car': return 'car-outline';
      case 'motorcycle': return 'bicycle';
      case 'bicycle': return 'bicycle-outline';
      default: return 'car';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#10B981';
      case 'on_duty': return '#10B981';
      case 'available': return '#3B82F6';
      case 'maintenance': return '#F59E0B';
      case 'inactive': return '#EF4444';
      case 'off_duty': return '#6B7280';
      default: return theme.colors.text.secondary;
    }
  };

  if (!permissionService.hasPermission('fleet_management') && !permissionService.hasPermission('operations')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="car-outline" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Access Denied</Text>
          <Text style={styles.accessDeniedSubtext}>
            You don't have permission to access fleet management.
          </Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Fleet Setup</Text>
        <TouchableOpacity onPress={handleAddVehicle} style={styles.addButton}>
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'vehicles' && styles.activeTab]}
          onPress={() => setSelectedTab('vehicles')}
        >
          <Text style={[styles.tabText, selectedTab === 'vehicles' && styles.activeTabText]}>
            Vehicles ({vehicles.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'drivers' && styles.activeTab]}
          onPress={() => setSelectedTab('drivers')}
        >
          <Text style={[styles.tabText, selectedTab === 'drivers' && styles.activeTabText]}>
            Drivers ({drivers.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {selectedTab === 'vehicles' ? (
          // Vehicles Tab
          <View>
            {vehicles.map((vehicle) => (
              <View key={vehicle.id} style={styles.vehicleItem}>
                <View style={styles.vehicleHeader}>
                  <View style={styles.vehicleInfo}>
                    <Ionicons 
                      name={getVehicleIcon(vehicle.type)} 
                      size={24} 
                      color={theme.colors.text.primary} 
                    />
                    <View style={styles.vehicleDetails}>
                      <Text style={styles.vehicleName}>{vehicle.name}</Text>
                      <Text style={styles.vehiclePlate}>{vehicle.licensePlate}</Text>
                    </View>
                  </View>
                  <View style={styles.vehicleActions}>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(vehicle.status) }]}>
                      <Text style={styles.statusText}>{vehicle.status.toUpperCase()}</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleEditVehicle(vehicle)}
                      style={styles.actionButton}
                    >
                      <Ionicons name="pencil" size={16} color="#007AFF" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleDeleteVehicle(vehicle)}
                      style={styles.actionButton}
                    >
                      <Ionicons name="trash" size={16} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>
                
                <View style={styles.vehicleStats}>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Capacity</Text>
                    <Text style={styles.statValue}>{vehicle.capacity}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Location</Text>
                    <Text style={styles.statValue}>{vehicle.location}</Text>
                  </View>
                  {vehicle.fuelLevel && (
                    <View style={styles.statItem}>
                      <Text style={styles.statLabel}>Fuel</Text>
                      <Text style={styles.statValue}>{vehicle.fuelLevel}%</Text>
                    </View>
                  )}
                </View>

                <View style={styles.vehicleDetails}>
                  <Text style={styles.detailText}>Mileage: {vehicle.mileage.toLocaleString()} miles</Text>
                  <Text style={styles.detailText}>Last Service: {vehicle.lastService}</Text>
                  <Text style={styles.detailText}>Next Service: {vehicle.nextService}</Text>
                  {vehicle.driver && (
                    <Text style={styles.detailText}>Driver: {vehicle.driver}</Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        ) : (
          // Drivers Tab
          <View>
            {drivers.map((driver) => (
              <View key={driver.id} style={styles.driverItem}>
                <View style={styles.driverHeader}>
                  <View style={styles.driverInfo}>
                    <Ionicons name="person-circle" size={40} color={theme.colors.text.primary} />
                    <View style={styles.driverDetails}>
                      <Text style={styles.driverName}>{driver.name}</Text>
                      <Text style={styles.driverEmail}>{driver.email}</Text>
                    </View>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(driver.status) }]}>
                    <Text style={styles.statusText}>{driver.status.replace('_', ' ').toUpperCase()}</Text>
                  </View>
                </View>

                <View style={styles.driverStats}>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Rating</Text>
                    <View style={styles.ratingContainer}>
                      <Ionicons name="star" size={16} color="#F59E0B" />
                      <Text style={styles.statValue}>{driver.rating}</Text>
                    </View>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Deliveries</Text>
                    <Text style={styles.statValue}>{driver.totalDeliveries}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Phone</Text>
                    <Text style={styles.statValue}>{driver.phone}</Text>
                  </View>
                </View>

                <View style={styles.driverDetails}>
                  <Text style={styles.detailText}>License: {driver.licenseNumber}</Text>
                  {driver.vehicleId && (
                    <Text style={styles.detailText}>
                      Vehicle: {vehicles.find(v => v.id === driver.vehicleId)?.name || 'Unknown'}
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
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
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    margin: 20,
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: theme.colors.background.primary,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text.secondary,
  },
  activeTabText: {
    color: theme.colors.text.primary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  vehicleItem: {
    backgroundColor: theme.colors.background.secondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  vehicleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  vehicleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  vehicleDetails: {
    marginLeft: 12,
    flex: 1,
  },
  vehicleName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  vehiclePlate: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  vehicleActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  actionButton: {
    padding: 8,
    marginLeft: 4,
  },
  vehicleStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  detailText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 2,
  },
  driverItem: {
    backgroundColor: theme.colors.background.secondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  driverHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  driverDetails: {
    marginLeft: 12,
    flex: 1,
  },
  driverName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  driverEmail: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  driverStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  accessDeniedText: {
    fontSize: 24,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  accessDeniedSubtext: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
