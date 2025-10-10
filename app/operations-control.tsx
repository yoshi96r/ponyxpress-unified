import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface OperationMetric {
  id: string;
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'stable';
  icon: string;
  color: string;
}

interface ActiveOperation {
  id: string;
  type: 'delivery' | 'pickup' | 'maintenance' | 'emergency';
  title: string;
  status: 'in_progress' | 'pending' | 'completed' | 'delayed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignedTo: string;
  location: string;
  estimatedCompletion: string;
  progress: number;
}

interface SystemAlert {
  id: string;
  type: 'warning' | 'error' | 'info' | 'success';
  title: string;
  message: string;
  timestamp: string;
  acknowledged: boolean;
}

export default function OperationsControl() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [metrics, setMetrics] = useState<OperationMetric[]>([]);
  const [operations, setOperations] = useState<ActiveOperation[]>([]);
  const [alerts, setAlerts] = useState<SystemAlert[]>([]);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'operations' | 'alerts'>('overview');
  const [refreshing, setRefreshing] = useState(false);

  // Check permissions
  if (!permissionService.hasPermission('operations_control')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="settings" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Operations Control Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>
            You need operations control permissions to access this feature.
          </Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  useEffect(() => {
    loadOperationsData();
  }, []);

  const loadOperationsData = () => {
    // Mock metrics data
    const mockMetrics: OperationMetric[] = [
      {
        id: '1',
        title: 'Active Deliveries',
        value: '247',
        change: '+12%',
        trend: 'up',
        icon: 'cube',
        color: theme.colors.primary[500],
      },
      {
        id: '2',
        title: 'Fleet Utilization',
        value: '87%',
        change: '+5%',
        trend: 'up',
        icon: 'car',
        color: theme.colors.success,
      },
      {
        id: '3',
        title: 'On-Time Rate',
        value: '94.2%',
        change: '-1.2%',
        trend: 'down',
        icon: 'time',
        color: theme.colors.warning,
      },
      {
        id: '4',
        title: 'System Health',
        value: '99.8%',
        change: '0%',
        trend: 'stable',
        icon: 'pulse',
        color: theme.colors.success,
      },
    ];

    // Mock active operations
    const mockOperations: ActiveOperation[] = [
      {
        id: '1',
        type: 'delivery',
        title: 'Express Delivery Route 12',
        status: 'in_progress',
        priority: 'high',
        assignedTo: 'John Smith',
        location: 'Downtown District',
        estimatedCompletion: '2:30 PM',
        progress: 75,
      },
      {
        id: '2',
        type: 'pickup',
        title: 'Bulk Pickup - Warehouse A',
        status: 'pending',
        priority: 'medium',
        assignedTo: 'Sarah Johnson',
        location: 'Industrial Zone',
        estimatedCompletion: '4:00 PM',
        progress: 0,
      },
      {
        id: '3',
        type: 'maintenance',
        title: 'Vehicle Inspection - Fleet 007',
        status: 'in_progress',
        priority: 'low',
        assignedTo: 'Mike Wilson',
        location: 'Service Center',
        estimatedCompletion: '5:15 PM',
        progress: 45,
      },
      {
        id: '4',
        type: 'emergency',
        title: 'Route Deviation - Traffic Incident',
        status: 'delayed',
        priority: 'critical',
        assignedTo: 'Emergency Team',
        location: 'Highway 101',
        estimatedCompletion: 'TBD',
        progress: 20,
      },
    ];

    // Mock system alerts
    const mockAlerts: SystemAlert[] = [
      {
        id: '1',
        type: 'warning',
        title: 'High Traffic Detected',
        message: 'Route optimization recommended for downtown area',
        timestamp: '2024-01-10T14:30:00Z',
        acknowledged: false,
      },
      {
        id: '2',
        type: 'error',
        title: 'Vehicle Breakdown',
        message: 'Fleet vehicle 007 requires immediate attention',
        timestamp: '2024-01-10T13:45:00Z',
        acknowledged: false,
      },
      {
        id: '3',
        type: 'info',
        title: 'System Update',
        message: 'Scheduled maintenance window at 11:00 PM',
        timestamp: '2024-01-10T12:00:00Z',
        acknowledged: true,
      },
      {
        id: '4',
        type: 'success',
        title: 'Route Completed',
        message: 'Express route 08 completed ahead of schedule',
        timestamp: '2024-01-10T11:30:00Z',
        acknowledged: true,
      },
    ];

    setMetrics(mockMetrics);
    setOperations(mockOperations);
    setAlerts(mockAlerts);
  };

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      loadOperationsData();
      setRefreshing(false);
    }, 1000);
  };

  const acknowledgeAlert = (alertId: string) => {
    setAlerts(alerts.map(alert =>
      alert.id === alertId ? { ...alert, acknowledged: true } : alert
    ));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return theme.colors.success;
      case 'in_progress': return theme.colors.primary[500];
      case 'pending': return theme.colors.warning;
      case 'delayed': return theme.colors.error;
      default: return theme.colors.text.secondary;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return theme.colors.error;
      case 'high': return '#FF6B35';
      case 'medium': return theme.colors.warning;
      case 'low': return theme.colors.success;
      default: return theme.colors.text.secondary;
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'error': return theme.colors.error;
      case 'warning': return theme.colors.warning;
      case 'success': return theme.colors.success;
      case 'info': return theme.colors.primary[500];
      default: return theme.colors.text.secondary;
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'error': return 'alert-circle';
      case 'warning': return 'warning';
      case 'success': return 'checkmark-circle';
      case 'info': return 'information-circle';
      default: return 'help-circle';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return 'trending-up';
      case 'down': return 'trending-down';
      case 'stable': return 'remove';
      default: return 'help';
    }
  };

  const renderMetricCard = (metric: OperationMetric) => (
    <View key={metric.id} style={styles.metricCard}>
      <View style={styles.metricHeader}>
        <Ionicons name={metric.icon as any} size={24} color={metric.color} />
        <Ionicons 
          name={getTrendIcon(metric.trend) as any} 
          size={16} 
          color={metric.trend === 'up' ? theme.colors.success : metric.trend === 'down' ? theme.colors.error : theme.colors.text.secondary} 
        />
      </View>
      <Text style={styles.metricValue}>{metric.value}</Text>
      <Text style={styles.metricTitle}>{metric.title}</Text>
      <Text style={[styles.metricChange, { 
        color: metric.trend === 'up' ? theme.colors.success : metric.trend === 'down' ? theme.colors.error : theme.colors.text.secondary 
      }]}>
        {metric.change}
      </Text>
    </View>
  );

  const renderOperationCard = (operation: ActiveOperation) => (
    <View key={operation.id} style={styles.operationCard}>
      <View style={styles.operationHeader}>
        <View style={styles.operationInfo}>
          <Text style={styles.operationTitle}>{operation.title}</Text>
          <Text style={styles.operationAssignee}>Assigned to: {operation.assignedTo}</Text>
        </View>
        <View style={styles.operationBadges}>
          <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(operation.priority) }]}>
            <Text style={styles.badgeText}>{operation.priority.toUpperCase()}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(operation.status) }]}>
            <Text style={styles.badgeText}>{operation.status.replace('_', ' ').toUpperCase()}</Text>
          </View>
        </View>
      </View>
      <View style={styles.operationDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="location" size={16} color={theme.colors.text.secondary} />
          <Text style={styles.detailText}>{operation.location}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="time" size={16} color={theme.colors.text.secondary} />
          <Text style={styles.detailText}>ETA: {operation.estimatedCompletion}</Text>
        </View>
      </View>
      <View style={styles.progressContainer}>
        <Text style={styles.progressLabel}>Progress: {operation.progress}%</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${operation.progress}%` }]} />
        </View>
      </View>
    </View>
  );

  const renderAlertCard = (alert: SystemAlert) => (
    <View key={alert.id} style={[styles.alertCard, alert.acknowledged && styles.acknowledgedAlert]}>
      <View style={styles.alertHeader}>
        <Ionicons name={getAlertIcon(alert.type) as any} size={24} color={getAlertColor(alert.type)} />
        <View style={styles.alertInfo}>
          <Text style={styles.alertTitle}>{alert.title}</Text>
          <Text style={styles.alertMessage}>{alert.message}</Text>
          <Text style={styles.alertTimestamp}>
            {new Date(alert.timestamp).toLocaleString()}
          </Text>
        </View>
        {!alert.acknowledged && (
          <TouchableOpacity
            style={styles.acknowledgeButton}
            onPress={() => acknowledgeAlert(alert.id)}
          >
            <Text style={styles.acknowledgeText}>ACK</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Operations Control</Text>
        <TouchableOpacity onPress={onRefresh} style={styles.refreshButton}>
          <Ionicons name="refresh" size={24} color={theme.colors.primary[500]} />
        </TouchableOpacity>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'overview' && styles.activeTab]}
          onPress={() => setSelectedTab('overview')}
        >
          <Text style={[styles.tabText, selectedTab === 'overview' && styles.activeTabText]}>
            Overview
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'operations' && styles.activeTab]}
          onPress={() => setSelectedTab('operations')}
        >
          <Text style={[styles.tabText, selectedTab === 'operations' && styles.activeTabText]}>
            Operations ({operations.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'alerts' && styles.activeTab]}
          onPress={() => setSelectedTab('alerts')}
        >
          <Text style={[styles.tabText, selectedTab === 'alerts' && styles.activeTabText]}>
            Alerts ({alerts.filter(a => !a.acknowledged).length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {selectedTab === 'overview' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Key Metrics</Text>
            <View style={styles.metricsGrid}>
              {metrics.map(renderMetricCard)}
            </View>
          </View>
        )}

        {selectedTab === 'operations' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Active Operations</Text>
            {operations.map(renderOperationCard)}
          </View>
        )}

        {selectedTab === 'alerts' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>System Alerts</Text>
            {alerts.map(renderAlertCard)}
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
    backgroundColor: theme.colors.background.secondary,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  refreshButton: {
    padding: 8,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.primary[500],
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text.secondary,
  },
  activeTabText: {
    color: theme.colors.primary[500],
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    width: '48%',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  metricTitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  metricChange: {
    fontSize: 12,
    fontWeight: '600',
  },
  operationCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  operationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  operationInfo: {
    flex: 1,
  },
  operationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  operationAssignee: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  operationBadges: {
    gap: 4,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-end',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
  operationDetails: {
    gap: 8,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  progressContainer: {
    gap: 8,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text.primary,
  },
  progressBar: {
    height: 6,
    backgroundColor: theme.colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.primary[500],
  },
  alertCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  acknowledgedAlert: {
    opacity: 0.6,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  alertInfo: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  alertMessage: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
    marginBottom: 8,
  },
  alertTimestamp: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  acknowledgeButton: {
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  acknowledgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  accessDeniedText: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: 16,
    textAlign: 'center',
  },
  accessDeniedSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
  backButtonText: {
    color: theme.colors.primary[500],
    fontSize: 16,
    fontWeight: '600',
  },
});
