import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card, FleetManager, RouteOptimizer, ReturnsManager } from '../../components';

const LogisticsDashboardScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Mock comprehensive logistics data
      const mockData = {
        overview: {
          totalPackages: 15247,
          activeShipments: 892,
          completedToday: 1156,
          pendingPickups: 234,
          onTimeDeliveryRate: 96.8,
          customerSatisfaction: 4.7,
          totalRevenue: 2456789.50,
          monthlyGrowth: 12.3
        },
        fleet: {
          totalVehicles: 45,
          activeVehicles: 38,
          maintenanceVehicles: 4,
          inactiveVehicles: 3,
          totalDrivers: 52,
          activeDrivers: 41,
          avgFuelEfficiency: 8.2
        },
        warehouse: {
          totalCapacity: 150000,
          usedCapacity: 98500,
          utilizationRate: 65.7,
          packagesReceived: 2456,
          packagesShipped: 2189,
          inventoryTurnover: 4.2
        },
        routes: {
          totalRoutes: 28,
          optimizedRoutes: 26,
          avgOptimizationScore: 94.2,
          totalDistance: 3456,
          fuelSavings: 234.5,
          co2Reduction: 1234.5
        },
        returns: {
          totalReturns: 156,
          pendingApproval: 23,
          inProcess: 45,
          completed: 88,
          returnRate: 2.3,
          avgProcessingTime: 3.2
        },
        alerts: [
          { id: 1, type: 'warning', message: 'Vehicle FF-003 needs maintenance in 2 days', priority: 'high' },
          { id: 2, type: 'info', message: '15 packages pending quality check', priority: 'medium' },
          { id: 3, type: 'success', message: 'Route optimization completed - 12% efficiency gain', priority: 'low' },
          { id: 4, type: 'warning', message: 'Inventory low for shipping boxes (Zone A1)', priority: 'medium' }
        ]
      };
      
      setDashboardData(mockData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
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

  const renderOverviewTab = () => (
    <ScrollView style={styles.overviewContainer}>
      {/* Key Metrics */}
      <Card style={styles.metricsCard}>
        <Text style={styles.cardTitle}>Key Performance Metrics</Text>
        <View style={styles.metricsGrid}>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>{dashboardData.overview.totalPackages.toLocaleString()}</Text>
            <Text style={styles.metricLabel}>Total Packages</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>{dashboardData.overview.activeShipments}</Text>
            <Text style={styles.metricLabel}>Active Shipments</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>{dashboardData.overview.onTimeDeliveryRate}%</Text>
            <Text style={styles.metricLabel}>On-Time Rate</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>{dashboardData.overview.customerSatisfaction}</Text>
            <Text style={styles.metricLabel}>Satisfaction</Text>
          </View>
        </View>
      </Card>

      {/* Revenue & Growth */}
      <Card style={styles.revenueCard}>
        <Text style={styles.cardTitle}>Financial Overview</Text>
        <View style={styles.revenueRow}>
          <View style={styles.revenueItem}>
            <Text style={styles.revenueValue}>${(dashboardData.overview.totalRevenue / 1000000).toFixed(2)}M</Text>
            <Text style={styles.revenueLabel}>Total Revenue</Text>
          </View>
          <View style={styles.growthItem}>
            <Text style={[styles.growthValue, { color: Colors.success }]}>+{dashboardData.overview.monthlyGrowth}%</Text>
            <Text style={styles.growthLabel}>Monthly Growth</Text>
          </View>
        </View>
      </Card>

      {/* Quick Stats Grid */}
      <View style={styles.statsGrid}>
        <Card style={styles.statCard}>
          <Text style={styles.statIcon}>🚚</Text>
          <Text style={styles.statValue}>{dashboardData.fleet.activeVehicles}/{dashboardData.fleet.totalVehicles}</Text>
          <Text style={styles.statLabel}>Active Vehicles</Text>
        </Card>
        
        <Card style={styles.statCard}>
          <Text style={styles.statIcon}>📦</Text>
          <Text style={styles.statValue}>{dashboardData.warehouse.utilizationRate}%</Text>
          <Text style={styles.statLabel}>Warehouse Usage</Text>
        </Card>
        
        <Card style={styles.statCard}>
          <Text style={styles.statIcon}>🛣️</Text>
          <Text style={styles.statValue}>{dashboardData.routes.avgOptimizationScore}%</Text>
          <Text style={styles.statLabel}>Route Efficiency</Text>
        </Card>
        
        <Card style={styles.statCard}>
          <Text style={styles.statIcon}>↩️</Text>
          <Text style={styles.statValue}>{dashboardData.returns.returnRate}%</Text>
          <Text style={styles.statLabel}>Return Rate</Text>
        </Card>
      </View>

      {/* Alerts */}
      <Card style={styles.alertsCard}>
        <Text style={styles.cardTitle}>System Alerts</Text>
        {dashboardData.alerts.map(alert => (
          <View key={alert.id} style={styles.alertItem}>
            <View style={[styles.alertIndicator, { backgroundColor: getAlertColor(alert.type) }]} />
            <Text style={styles.alertText}>{alert.message}</Text>
            <Text style={styles.alertPriority}>{alert.priority}</Text>
          </View>
        ))}
      </Card>

      {/* Quick Actions */}
      <Card style={styles.actionsCard}>
        <Text style={styles.cardTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('WarehouseOperations')}
          >
            <Text style={styles.actionIcon}>🏭</Text>
            <Text style={styles.actionText}>Warehouse Ops</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => Alert.alert('Package Tracking', 'Advanced tracking coming soon!')}
          >
            <Text style={styles.actionIcon}>📍</Text>
            <Text style={styles.actionText}>Track Packages</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => Alert.alert('Create Shipment', 'Shipment creation coming soon!')}
          >
            <Text style={styles.actionIcon}>📋</Text>
            <Text style={styles.actionText}>New Shipment</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => Alert.alert('Reports', 'Analytics reports coming soon!')}
          >
            <Text style={styles.actionIcon}>📊</Text>
            <Text style={styles.actionText}>View Reports</Text>
          </TouchableOpacity>
        </View>
      </Card>
    </ScrollView>
  );

  const renderFleetTab = () => (
    <FleetManager onFleetUpdate={(data) => console.log('Fleet updated:', data)} />
  );

  const renderRoutesTab = () => {
    // Mock delivery data for route optimization
    const mockDeliveries = [
      {
        id: 'DEL001',
        recipientInfo: { name: 'John Doe', address: '123 Main St, NYC' },
        priority: 'normal',
        serviceType: 'standard'
      },
      {
        id: 'DEL002',
        recipientInfo: { name: 'Jane Smith', address: '456 Oak Ave, Brooklyn' },
        priority: 'urgent',
        serviceType: 'express'
      }
    ];

    return (
      <RouteOptimizer 
        deliveries={mockDeliveries}
        onRouteOptimized={(routes, metrics) => console.log('Routes optimized:', routes, metrics)}
      />
    );
  };

  const renderReturnsTab = () => (
    <ReturnsManager onReturnsUpdate={(data) => console.log('Returns updated:', data)} />
  );

  const getAlertColor = (type) => {
    switch (type) {
      case 'warning': return Colors.warning;
      case 'error': return Colors.error;
      case 'success': return Colors.success;
      default: return Colors.info;
    }
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'overview': return renderOverviewTab();
      case 'fleet': return renderFleetTab();
      case 'routes': return renderRoutesTab();
      case 'returns': return renderReturnsTab();
      default: return renderOverviewTab();
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading logistics dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Logistics Command Center</Text>
        <Text style={styles.subtitle}>Complete logistics lifecycle management</Text>
      </View>

      <View style={styles.tabContainer}>
        {renderTabButton('overview', 'Overview', '📊')}
        {renderTabButton('fleet', 'Fleet', '🚚')}
        {renderTabButton('routes', 'Routes', '🛣️')}
        {renderTabButton('returns', 'Returns', '↩️')}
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
    flex: 1,
    padding: Spacing.sm,
  },
  metricsCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  cardTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  metricsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  metricItem: {
    alignItems: 'center',
  },
  metricValue: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  metricLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  revenueCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  revenueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  revenueItem: {
    flex: 1,
  },
  revenueValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.success,
  },
  revenueLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  growthItem: {
    alignItems: 'flex-end',
  },
  growthValue: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
  },
  growthLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  statCard: {
    width: '48%',
    padding: Spacing.md,
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 24,
    marginBottom: Spacing.sm,
  },
  statValue: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  alertsCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  alertIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.sm,
  },
  alertText: {
    flex: 1,
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
  },
  alertPriority: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
  },
  actionsCard: {
    padding: Spacing.md,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  actionButton: {
    width: '48%',
    aspectRatio: 1.2,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.sm,
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: Spacing.sm,
  },
  actionText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
    textAlign: 'center',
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

export default LogisticsDashboardScreen;
