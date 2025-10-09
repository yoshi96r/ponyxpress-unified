import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, TouchableOpacity } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import { Button, Card } from './';

const FleetManager = ({ onFleetUpdate }) => {
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('vehicles');

  useEffect(() => {
    loadFleetData();
  }, []);

  const loadFleetData = async () => {
    try {
      setIsLoading(true);
      
      // Mock fleet data - in real app, fetch from API
      const mockVehicles = [
        {
          id: 'VEH001',
          vehicleNumber: 'FF-001',
          type: 'delivery_van',
          make: 'Ford',
          model: 'Transit',
          year: 2022,
          licensePlate: 'ABC-1234',
          status: 'active',
          currentDriver: 'John Smith',
          location: { lat: 40.7128, lng: -74.0060, address: 'Manhattan, NY' },
          mileage: 45230,
          fuelLevel: 75,
          lastMaintenance: '2024-01-15',
          nextMaintenance: '2024-04-15',
          capacity: { weight: 3500, volume: 350 },
          features: ['GPS', 'Refrigeration', 'Lift Gate'],
          insurance: { provider: 'FleetInsure', expires: '2024-12-31' },
          registration: { expires: '2024-08-15' },
        },
        {
          id: 'VEH002',
          vehicleNumber: 'FF-002',
          type: 'box_truck',
          make: 'Isuzu',
          model: 'NPR',
          year: 2021,
          licensePlate: 'XYZ-5678',
          status: 'maintenance',
          currentDriver: null,
          location: { lat: 40.7589, lng: -73.9851, address: 'Service Center, NY' },
          mileage: 67890,
          fuelLevel: 45,
          lastMaintenance: '2024-01-20',
          nextMaintenance: '2024-02-20',
          capacity: { weight: 12000, volume: 1200 },
          features: ['GPS', 'Hydraulic Lift', 'Side Door'],
          insurance: { provider: 'FleetInsure', expires: '2024-12-31' },
          registration: { expires: '2024-09-20' },
        },
        {
          id: 'VEH003',
          vehicleNumber: 'FF-003',
          type: 'cargo_bike',
          make: 'Urban Arrow',
          model: 'Family',
          year: 2023,
          licensePlate: 'BIKE-001',
          status: 'active',
          currentDriver: 'Sarah Johnson',
          location: { lat: 40.7505, lng: -73.9934, address: 'Times Square, NY' },
          mileage: 2340,
          fuelLevel: 90, // Battery level for e-bike
          lastMaintenance: '2024-01-10',
          nextMaintenance: '2024-07-10',
          capacity: { weight: 125, volume: 300 },
          features: ['Electric Assist', 'Cargo Box', 'Weather Protection'],
          insurance: { provider: 'BikeInsure', expires: '2024-12-31' },
          registration: { expires: '2024-06-15' },
        }
      ];

      const mockDrivers = [
        {
          id: 'DRV001',
          name: 'John Smith',
          employeeId: 'EMP001',
          phone: '+1-555-0101',
          email: 'john.smith@fairflow.com',
          status: 'active',
          currentVehicle: 'VEH001',
          location: { lat: 40.7128, lng: -74.0060, address: 'Manhattan, NY' },
          license: {
            number: 'DL123456789',
            class: 'CDL-B',
            expires: '2025-06-15',
            endorsements: ['Hazmat', 'Passenger']
          },
          rating: 4.8,
          totalDeliveries: 1247,
          hoursWorked: 38.5,
          earnings: { week: 1250, month: 5200 },
          certifications: ['DOT Physical', 'Defensive Driving', 'First Aid'],
          joinDate: '2022-03-15',
          lastActive: new Date().toISOString(),
        },
        {
          id: 'DRV002',
          name: 'Sarah Johnson',
          employeeId: 'EMP002',
          phone: '+1-555-0102',
          email: 'sarah.johnson@fairflow.com',
          status: 'active',
          currentVehicle: 'VEH003',
          location: { lat: 40.7505, lng: -73.9934, address: 'Times Square, NY' },
          license: {
            number: 'DL987654321',
            class: 'Regular',
            expires: '2025-12-20',
            endorsements: []
          },
          rating: 4.9,
          totalDeliveries: 892,
          hoursWorked: 35.0,
          earnings: { week: 980, month: 4100 },
          certifications: ['Bike Safety', 'Customer Service'],
          joinDate: '2023-01-20',
          lastActive: new Date().toISOString(),
        },
        {
          id: 'DRV003',
          name: 'Mike Wilson',
          employeeId: 'EMP003',
          phone: '+1-555-0103',
          email: 'mike.wilson@fairflow.com',
          status: 'off_duty',
          currentVehicle: null,
          location: { lat: 40.6782, lng: -73.9442, address: 'Brooklyn, NY' },
          license: {
            number: 'DL456789123',
            class: 'CDL-A',
            expires: '2024-08-30',
            endorsements: ['Hazmat', 'Double/Triple']
          },
          rating: 4.7,
          totalDeliveries: 2156,
          hoursWorked: 0,
          earnings: { week: 0, month: 6800 },
          certifications: ['DOT Physical', 'Hazmat Handling', 'Heavy Equipment'],
          joinDate: '2021-08-10',
          lastActive: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(), // 8 hours ago
        }
      ];

      setVehicles(mockVehicles);
      setDrivers(mockDrivers);
      onFleetUpdate?.({ vehicles: mockVehicles, drivers: mockDrivers });
    } catch (error) {
      Alert.alert('Error', 'Failed to load fleet data');
    } finally {
      setIsLoading(false);
    }
  };

  const getVehicleStatusColor = (status) => {
    switch (status) {
      case 'active': return Colors.success;
      case 'maintenance': return Colors.warning;
      case 'inactive': return Colors.error;
      default: return Colors.textSecondary;
    }
  };

  const getDriverStatusColor = (status) => {
    switch (status) {
      case 'active': return Colors.success;
      case 'off_duty': return Colors.warning;
      case 'unavailable': return Colors.error;
      default: return Colors.textSecondary;
    }
  };

  const scheduleMaintenanceAlert = (vehicle) => {
    const daysUntilMaintenance = Math.ceil(
      (new Date(vehicle.nextMaintenance) - new Date()) / (1000 * 60 * 60 * 24)
    );
    
    if (daysUntilMaintenance <= 7) {
      Alert.alert(
        'Maintenance Due Soon',
        `${vehicle.vehicleNumber} needs maintenance in ${daysUntilMaintenance} days.`,
        [
          { text: 'Dismiss', style: 'cancel' },
          { text: 'Schedule Now', onPress: () => scheduleMaintenance(vehicle) }
        ]
      );
    }
  };

  const scheduleMaintenance = (vehicle) => {
    Alert.alert(
      'Schedule Maintenance',
      `Schedule maintenance for ${vehicle.vehicleNumber}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Schedule',
          onPress: () => {
            setVehicles(vehicles.map(v =>
              v.id === vehicle.id ? { ...v, status: 'maintenance' } : v
            ));
            Alert.alert('Maintenance Scheduled', 'Vehicle has been scheduled for maintenance.');
          }
        }
      ]
    );
  };

  const assignVehicle = (driverId, vehicleId) => {
    setDrivers(drivers.map(d =>
      d.id === driverId ? { ...d, currentVehicle: vehicleId } : d
    ));
    setVehicles(vehicles.map(v =>
      v.id === vehicleId ? { ...v, currentDriver: drivers.find(d => d.id === driverId)?.name } : v
    ));
    Alert.alert('Vehicle Assigned', 'Driver has been assigned to vehicle.');
  };

  const renderVehicleCard = ({ item: vehicle }) => (
    <Card style={styles.itemCard}>
      <View style={styles.itemHeader}>
        <View style={styles.itemInfo}>
          <Text style={styles.itemTitle}>{vehicle.vehicleNumber}</Text>
          <Text style={styles.itemSubtitle}>
            {vehicle.year} {vehicle.make} {vehicle.model}
          </Text>
          <Text style={styles.itemDetail}>License: {vehicle.licensePlate}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getVehicleStatusColor(vehicle.status) }]}>
          <Text style={styles.statusText}>{vehicle.status.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.metricsRow}>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{vehicle.mileage.toLocaleString()}</Text>
          <Text style={styles.metricLabel}>Miles</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{vehicle.fuelLevel}%</Text>
          <Text style={styles.metricLabel}>Fuel</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{vehicle.capacity.weight}lbs</Text>
          <Text style={styles.metricLabel}>Capacity</Text>
        </View>
      </View>

      <View style={styles.itemDetails}>
        <Text style={styles.detailText}>Driver: {vehicle.currentDriver || 'Unassigned'}</Text>
        <Text style={styles.detailText}>Location: {vehicle.location.address}</Text>
        <Text style={styles.detailText}>Next Maintenance: {vehicle.nextMaintenance}</Text>
      </View>

      <View style={styles.itemActions}>
        <Button
          title="Track"
          onPress={() => Alert.alert('Vehicle Tracking', 'Real-time tracking coming soon!')}
          size="small"
          style={styles.actionButton}
        />
        <Button
          title="Maintenance"
          onPress={() => scheduleMaintenanceAlert(vehicle)}
          variant="outline"
          size="small"
          style={styles.actionButton}
        />
      </View>
    </Card>
  );

  const renderDriverCard = ({ item: driver }) => (
    <Card style={styles.itemCard}>
      <View style={styles.itemHeader}>
        <View style={styles.itemInfo}>
          <Text style={styles.itemTitle}>{driver.name}</Text>
          <Text style={styles.itemSubtitle}>ID: {driver.employeeId}</Text>
          <Text style={styles.itemDetail}>License: {driver.license.class}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getDriverStatusColor(driver.status) }]}>
          <Text style={styles.statusText}>{driver.status.replace('_', ' ').toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.metricsRow}>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{driver.rating}</Text>
          <Text style={styles.metricLabel}>Rating</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{driver.totalDeliveries}</Text>
          <Text style={styles.metricLabel}>Deliveries</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{driver.hoursWorked}h</Text>
          <Text style={styles.metricLabel}>This Week</Text>
        </View>
      </View>

      <View style={styles.itemDetails}>
        <Text style={styles.detailText}>Vehicle: {driver.currentVehicle || 'Unassigned'}</Text>
        <Text style={styles.detailText}>Phone: {driver.phone}</Text>
        <Text style={styles.detailText}>Earnings: ${driver.earnings.week}/week</Text>
      </View>

      <View style={styles.itemActions}>
        <Button
          title="Contact"
          onPress={() => Alert.alert('Contact Driver', `Call ${driver.name}?`)}
          size="small"
          style={styles.actionButton}
        />
        <Button
          title="Assign Vehicle"
          onPress={() => Alert.alert('Assign Vehicle', 'Vehicle assignment coming soon!')}
          variant="outline"
          size="small"
          style={styles.actionButton}
        />
      </View>
    </Card>
  );

  const renderTabButton = (tab, title) => (
    <TouchableOpacity
      style={[styles.tabButton, selectedTab === tab && styles.activeTab]}
      onPress={() => setSelectedTab(tab)}
    >
      <Text style={[styles.tabText, selectedTab === tab && styles.activeTabText]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading fleet data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Fleet Management</Text>
        <Text style={styles.subtitle}>
          Manage vehicles, drivers, and fleet operations
        </Text>
      </View>

      <View style={styles.tabContainer}>
        {renderTabButton('vehicles', `Vehicles (${vehicles.length})`)}
        {renderTabButton('drivers', `Drivers (${drivers.length})`)}
      </View>

      <View style={styles.summaryContainer}>
        {selectedTab === 'vehicles' ? (
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{vehicles.filter(v => v.status === 'active').length}</Text>
              <Text style={styles.summaryLabel}>Active</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: Colors.warning }]}>
                {vehicles.filter(v => v.status === 'maintenance').length}
              </Text>
              <Text style={styles.summaryLabel}>Maintenance</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {Math.round(vehicles.reduce((sum, v) => sum + v.fuelLevel, 0) / vehicles.length)}%
              </Text>
              <Text style={styles.summaryLabel}>Avg Fuel</Text>
            </View>
          </View>
        ) : (
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{drivers.filter(d => d.status === 'active').length}</Text>
              <Text style={styles.summaryLabel}>Active</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: Colors.warning }]}>
                {drivers.filter(d => d.status === 'off_duty').length}
              </Text>
              <Text style={styles.summaryLabel}>Off Duty</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {(drivers.reduce((sum, d) => sum + d.rating, 0) / drivers.length).toFixed(1)}
              </Text>
              <Text style={styles.summaryLabel}>Avg Rating</Text>
            </View>
          </View>
        )}
      </View>

      <FlatList
        data={selectedTab === 'vehicles' ? vehicles : drivers}
        renderItem={selectedTab === 'vehicles' ? renderVehicleCard : renderDriverCard}
        keyExtractor={item => item.id}
        style={styles.itemsList}
        showsVerticalScrollIndicator={false}
      />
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
  },
  title: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tabButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  tabText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  activeTabText: {
    color: Colors.primary,
    fontWeight: Typography.fontWeight.medium,
  },
  summaryContainer: {
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  summaryLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  itemsList: {
    flex: 1,
    padding: Spacing.sm,
  },
  itemCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  itemSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  itemDetail: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 4,
  },
  statusText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 8,
  },
  metric: {
    alignItems: 'center',
  },
  metricValue: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  metricLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  itemDetails: {
    marginBottom: Spacing.md,
  },
  detailText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  itemActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionButton: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
  },
});

export default FleetManager;
