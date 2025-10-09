import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card, InventoryManager, LabelGenerator } from '../../components';

const WarehouseOperationsScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('inventory');
  const [warehouseData, setWarehouseData] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);

  useEffect(() => {
    loadWarehouseData();
  }, []);

  const loadWarehouseData = async () => {
    // Mock warehouse data
    const mockData = {
      warehouseId: 'WH001',
      name: 'FairFlow Distribution Center NYC',
      address: '123 Logistics Blvd, Queens, NY 11101',
      capacity: {
        total: 50000,
        used: 32500,
        available: 17500
      },
      zones: [
        { id: 'A1', name: 'Receiving', capacity: 1000, used: 750 },
        { id: 'B1', name: 'Storage', capacity: 40000, used: 28000 },
        { id: 'C1', name: 'Picking', capacity: 5000, used: 2500 },
        { id: 'D1', name: 'Shipping', capacity: 4000, used: 1250 }
      ],
      todayStats: {
        packagesReceived: 245,
        packagesShipped: 189,
        packagesInProcess: 67,
        efficiency: 94.2
      }
    };
    setWarehouseData(mockData);
  };

  const handleInventoryUpdate = (inventoryData) => {
    console.log('Inventory updated:', inventoryData);
  };

  const handleLabelGenerated = (labelData) => {
    Alert.alert(
      'Label Generated',
      `Shipping label created for tracking: ${labelData.trackingNumber}`,
      [{ text: 'OK' }]
    );
  };

  const renderTabButton = (tab, title, icon) => (
    <TouchableOpacity
      style={[styles.tabButton, activeTab === tab && styles.activeTab]}
      onPress={() => setActiveTab(tab)}
    >
      <Text style={styles.tabIcon}>{icon}</Text>
      <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  const renderWarehouseOverview = () => (
    <View style={styles.overviewContainer}>
      <Card style={styles.overviewCard}>
        <Text style={styles.overviewTitle}>Warehouse Overview</Text>
        
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{warehouseData.todayStats.packagesReceived}</Text>
            <Text style={styles.statLabel}>Received Today</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{warehouseData.todayStats.packagesShipped}</Text>
            <Text style={styles.statLabel}>Shipped Today</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{warehouseData.todayStats.packagesInProcess}</Text>
            <Text style={styles.statLabel}>In Process</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{warehouseData.todayStats.efficiency}%</Text>
            <Text style={styles.statLabel}>Efficiency</Text>
          </View>
        </View>

        <View style={styles.capacitySection}>
          <Text style={styles.capacityTitle}>Warehouse Capacity</Text>
          <View style={styles.capacityBar}>
            <View 
              style={[
                styles.capacityFill, 
                { width: `${(warehouseData.capacity.used / warehouseData.capacity.total) * 100}%` }
              ]} 
            />
          </View>
          <Text style={styles.capacityText}>
            {warehouseData.capacity.used.toLocaleString()} / {warehouseData.capacity.total.toLocaleString()} sq ft used
          </Text>
        </View>

        <View style={styles.zonesSection}>
          <Text style={styles.zonesTitle}>Zone Status</Text>
          {warehouseData.zones.map(zone => (
            <View key={zone.id} style={styles.zoneItem}>
              <View style={styles.zoneInfo}>
                <Text style={styles.zoneName}>{zone.name}</Text>
                <Text style={styles.zoneCapacity}>
                  {zone.used}/{zone.capacity} sq ft
                </Text>
              </View>
              <View style={styles.zoneBar}>
                <View 
                  style={[
                    styles.zoneFill, 
                    { width: `${(zone.used / zone.capacity) * 100}%` }
                  ]} 
                />
              </View>
            </View>
          ))}
        </View>
      </Card>
    </View>
  );

  const renderInventoryTab = () => (
    <InventoryManager 
      warehouseId={warehouseData?.warehouseId}
      onInventoryUpdate={handleInventoryUpdate}
    />
  );

  const renderLabelingTab = () => {
    const mockPackageData = {
      trackingNumber: null, // Will be generated
      senderInfo: {
        name: 'FairFlow Warehouse',
        address: '123 Logistics Blvd, Queens, NY 11101',
        phone: '+1-555-WAREHOUSE',
        email: 'warehouse@fairflow.com'
      },
      recipientInfo: {
        name: 'John Customer',
        address: '456 Customer St, Manhattan, NY 10001',
        phone: '+1-555-CUSTOMER',
        email: 'john@customer.com'
      },
      packageDetails: {
        description: 'Electronics Package',
        weight: 2.5,
        dimensions: { length: 12, width: 8, height: 6 },
        specialInstructions: 'Handle with care - fragile contents'
      },
      serviceType: 'express'
    };

    return (
      <LabelGenerator 
        packageData={mockPackageData}
        onLabelGenerated={handleLabelGenerated}
      />
    );
  };

  const renderOperationsTab = () => (
    <ScrollView style={styles.operationsContainer}>
      <Card style={styles.operationsCard}>
        <Text style={styles.operationsTitle}>Quick Operations</Text>
        
        <View style={styles.operationsGrid}>
          <TouchableOpacity 
            style={styles.operationButton}
            onPress={() => Alert.alert('Receiving', 'Package receiving interface coming soon!')}
          >
            <Text style={styles.operationIcon}>📦</Text>
            <Text style={styles.operationText}>Receive Packages</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.operationButton}
            onPress={() => Alert.alert('Sorting', 'Package sorting interface coming soon!')}
          >
            <Text style={styles.operationIcon}>🔄</Text>
            <Text style={styles.operationText}>Sort Packages</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.operationButton}
            onPress={() => Alert.alert('Picking', 'Order picking interface coming soon!')}
          >
            <Text style={styles.operationIcon}>📋</Text>
            <Text style={styles.operationText}>Pick Orders</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.operationButton}
            onPress={() => Alert.alert('Shipping', 'Package shipping interface coming soon!')}
          >
            <Text style={styles.operationIcon}>🚚</Text>
            <Text style={styles.operationText}>Ship Packages</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.operationButton}
            onPress={() => Alert.alert('Quality Check', 'Quality control interface coming soon!')}
          >
            <Text style={styles.operationIcon}>✅</Text>
            <Text style={styles.operationText}>Quality Check</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.operationButton}
            onPress={() => Alert.alert('Returns', 'Returns processing interface coming soon!')}
          >
            <Text style={styles.operationIcon}>↩️</Text>
            <Text style={styles.operationText}>Process Returns</Text>
          </TouchableOpacity>
        </View>
      </Card>

      <Card style={styles.recentActivityCard}>
        <Text style={styles.activityTitle}>Recent Activity</Text>
        
        <View style={styles.activityList}>
          <View style={styles.activityItem}>
            <Text style={styles.activityTime}>10:30 AM</Text>
            <Text style={styles.activityText}>Package FF20240120ABCD received in Zone A1</Text>
          </View>
          <View style={styles.activityItem}>
            <Text style={styles.activityTime}>10:25 AM</Text>
            <Text style={styles.activityText}>Shipment batch SH-001 dispatched to Route 3</Text>
          </View>
          <View style={styles.activityItem}>
            <Text style={styles.activityTime}>10:20 AM</Text>
            <Text style={styles.activityText}>Inventory restock completed for Zone B1</Text>
          </View>
          <View style={styles.activityItem}>
            <Text style={styles.activityTime}>10:15 AM</Text>
            <Text style={styles.activityText}>Quality check passed for Order ORD-12345</Text>
          </View>
        </View>
      </Card>
    </ScrollView>
  );

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'overview': return renderWarehouseOverview();
      case 'inventory': return renderInventoryTab();
      case 'labeling': return renderLabelingTab();
      case 'operations': return renderOperationsTab();
      default: return renderWarehouseOverview();
    }
  };

  if (!warehouseData) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading warehouse data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Warehouse Operations</Text>
        <Text style={styles.subtitle}>{warehouseData.name}</Text>
      </View>

      <View style={styles.tabContainer}>
        {renderTabButton('overview', 'Overview', '📊')}
        {renderTabButton('inventory', 'Inventory', '📦')}
        {renderTabButton('labeling', 'Labeling', '🏷️')}
        {renderTabButton('operations', 'Operations', '⚙️')}
      </View>

      <View style={styles.content}>
        {renderActiveTab()}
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
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  tabIcon: {
    fontSize: 16,
    marginBottom: Spacing.xs,
  },
  tabText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
  },
  activeTabText: {
    color: Colors.primary,
    fontWeight: Typography.fontWeight.medium,
  },
  content: {
    flex: 1,
  },
  overviewContainer: {
    padding: Spacing.sm,
  },
  overviewCard: {
    padding: Spacing.md,
  },
  overviewTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: Spacing.md,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  statLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  capacitySection: {
    marginBottom: Spacing.md,
  },
  capacityTitle: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  capacityBar: {
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: 4,
    marginBottom: Spacing.sm,
  },
  capacityFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 4,
  },
  capacityText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
  },
  zonesSection: {
    marginTop: Spacing.md,
  },
  zonesTitle: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  zoneItem: {
    marginBottom: Spacing.sm,
  },
  zoneInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  zoneName: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
  },
  zoneCapacity: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
  },
  zoneBar: {
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
  },
  zoneFill: {
    height: '100%',
    backgroundColor: Colors.success,
    borderRadius: 2,
  },
  operationsContainer: {
    flex: 1,
    padding: Spacing.sm,
  },
  operationsCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  operationsTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  operationsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  operationButton: {
    width: '48%',
    aspectRatio: 1,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.sm,
  },
  operationIcon: {
    fontSize: 24,
    marginBottom: Spacing.sm,
  },
  operationText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  recentActivityCard: {
    padding: Spacing.md,
  },
  activityTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  activityList: {
    gap: Spacing.sm,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  activityTime: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    width: 60,
    marginRight: Spacing.sm,
  },
  activityText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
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

export default WarehouseOperationsScreen;
