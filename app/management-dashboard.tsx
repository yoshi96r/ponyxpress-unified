import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { permissionService } from '../services/PermissionService';
import { router } from 'expo-router';
import { useTheme, useThemedStyles } from '@/providers/ThemeProvider';

const { width } = Dimensions.get('window');

interface TeamMetric {
  name: string;
  performance: number;
  tasks: number;
  status: 'excellent' | 'good' | 'needs_attention';
}

interface OperationalAlert {
  id: string;
  type: 'warning' | 'info' | 'error';
  title: string;
  message: string;
  timestamp: string;
}

export default function ManagementDashboard() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [teamMetrics, setTeamMetrics] = useState<TeamMetric[]>([]);
  const [alerts, setAlerts] = useState<OperationalAlert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAccess();
    loadManagementData();
  }, []);

  const checkAccess = async () => {
    const currentUser = await permissionService.getCurrentUser();
    if (!currentUser) {
      Alert.alert('Access Denied', 'Please log in to continue');
      router.replace('/login');
      return;
    }

    // Check if user has management-level access
    const managementRoles = [
      'operations_manager', 'logistics_manager', 'warehouse_manager',
      'fleet_manager', 'analytics_manager', 'customer_service_manager',
      'quality_manager', 'hr_manager', 'security_manager', 'finance_manager',
      'it_manager', 'inventory_manager'
    ];

    if (!permissionService.hasAnyRole(managementRoles)) {
      Alert.alert('Access Denied', 'You do not have management-level access');
      router.back();
      return;
    }

    setUser(currentUser);
  };

  const loadManagementData = () => {
    setTimeout(() => {
      setTeamMetrics([
        { name: 'Delivery Team A', performance: 94, tasks: 23, status: 'excellent' },
        { name: 'Delivery Team B', performance: 87, tasks: 19, status: 'good' },
        { name: 'Warehouse Team', performance: 91, tasks: 31, status: 'excellent' },
        { name: 'Customer Service', performance: 76, tasks: 45, status: 'needs_attention' },
        { name: 'Maintenance Team', performance: 89, tasks: 12, status: 'good' },
      ]);

      setAlerts([
        {
          id: '1',
          type: 'warning',
          title: 'Route Optimization Needed',
          message: 'Route efficiency has decreased by 8% in the last week',
          timestamp: '2 hours ago'
        },
        {
          id: '2',
          type: 'info',
          title: 'New Team Member',
          message: 'Sarah Johnson has been assigned to Delivery Team B',
          timestamp: '4 hours ago'
        },
        {
          id: '3',
          type: 'error',
          title: 'Vehicle Maintenance Required',
          message: 'Vehicle #247 requires immediate maintenance attention',
          timestamp: '6 hours ago'
        }
      ]);

      setLoading(false);
    }, 1000);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return '#10B981';
      case 'good': return '#F59E0B';
      case 'needs_attention': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'error': return '#EF4444';
      case 'warning': return '#F59E0B';
      case 'info': return '#007AFF';
      default: return '#6B7280';
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'error': return 'alert-circle';
      case 'warning': return 'warning';
      case 'info': return 'information-circle';
      default: return 'help-circle';
    }
  };

  const renderTeamMetric = (team: TeamMetric, index: number) => (
    <View key={index} style={styles.teamCard}>
      <View style={styles.teamHeader}>
        <Text style={styles.teamName}>{team.name}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(team.status) }]}>
          <Text style={styles.statusText}>
            {team.status.replace('_', ' ').toUpperCase()}
          </Text>
        </View>
      </View>
      <View style={styles.teamStats}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{team.performance}%</Text>
          <Text style={styles.statLabel}>Performance</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{team.tasks}</Text>
          <Text style={styles.statLabel}>Active Tasks</Text>
        </View>
      </View>
    </View>
  );

  const renderAlert = (alert: OperationalAlert) => (
    <View key={alert.id} style={styles.alertItem}>
      <Ionicons
        name={getAlertIcon(alert.type) as any}
        size={20}
        color={getAlertColor(alert.type)}
      />
      <View style={styles.alertContent}>
        <Text style={styles.alertTitle}>{alert.title}</Text>
        <Text style={styles.alertMessage}>{alert.message}</Text>
        <Text style={styles.alertTime}>{alert.timestamp}</Text>
      </View>
    </View>
  );

  const renderQuickActions = () => {
    const actions = [];

    if (permissionService.hasPermission('team_management')) {
      actions.push({
        icon: 'people',
        title: 'Manage Teams',
        onPress: () => router.push('/team-management')
      });
    }

    if (permissionService.hasPermission('analytics')) {
      actions.push({
        icon: 'analytics',
        title: 'View Analytics',
        onPress: () => router.push('/analytics-dashboard')
      });
    }

    if (permissionService.hasPermission('operations')) {
      actions.push({
        icon: 'settings',
        title: 'Operations',
        onPress: () => router.push('/operations-control')
      });
    }

    if (permissionService.hasPermission('reports')) {
      actions.push({
        icon: 'document-text',
        title: 'Reports',
        onPress: () => router.push('/reports')
      });
    }

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionGrid}>
          {actions.map((action, index) => (
            <TouchableOpacity key={index} style={styles.actionButton} onPress={action.onPress}>
              <Ionicons name={action.icon as any} size={24} color="#007AFF" />
              <Text style={styles.actionText}>{action.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading Management Dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Management Dashboard</Text>
        <Text style={styles.subtitle}>
          Welcome back, {user?.name || 'Manager'}
        </Text>
        <Text style={styles.roleText}>
          {permissionService.getRoleDisplayName()}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Team Performance</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.teamsContainer}>
            {teamMetrics.map((team, index) => renderTeamMetric(team, index))}
          </View>
        </ScrollView>
      </View>

      {renderQuickActions()}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Operational Alerts</Text>
        <View style={styles.alertsList}>
          {alerts.map(renderAlert)}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Today's Summary</Text>
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Deliveries</Text>
            <Text style={styles.summaryValue}>247</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>On-Time Rate</Text>
            <Text style={styles.summaryValue}>94.2%</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Active Teams</Text>
            <Text style={styles.summaryValue}>5</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Pending Issues</Text>
            <Text style={styles.summaryValue}>3</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  header: {
    backgroundColor: '#10B981',
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 4,
  },
  roleText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  section: {
    margin: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  teamsContainer: {
    flexDirection: 'row',
  },
  teamCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    width: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  teamHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  teamName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'white',
  },
  teamStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    width: (width - 48) / 2,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionText: {
    fontSize: 14,
    color: '#1F2937',
    marginTop: 8,
    textAlign: 'center',
  },
  alertsList: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
  },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  alertContent: {
    flex: 1,
    marginLeft: 12,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  alertMessage: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
  },
  alertTime: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
});
