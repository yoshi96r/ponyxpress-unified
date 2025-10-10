import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { permissionService } from '../services/PermissionService';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

interface DeliveryTask {
  id: string;
  address: string;
  packageCount: number;
  priority: 'high' | 'medium' | 'low';
  estimatedTime: string;
  status: 'pending' | 'in_progress' | 'completed';
}

interface DailyStats {
  deliveriesCompleted: number;
  deliveriesRemaining: number;
  milesdriven: number;
  onTimeRate: number;
}

export default function DriverDashboard() {
  const [user, setUser] = useState<any>(null);
  const [tasks, setTasks] = useState<DeliveryTask[]>([]);
  const [stats, setStats] = useState<DailyStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAccess();
    loadDriverData();
  }, []);

  const checkAccess = async () => {
    const currentUser = await permissionService.getCurrentUser();
    if (!currentUser) {
      Alert.alert('Access Denied', 'Please log in to continue');
      router.replace('/login');
      return;
    }

    // Check if user has driver-level access
    const driverRoles = [
      'driver', 'senior_driver', 'warehouse_worker', 'dispatcher',
      'customer_service', 'customer_service_rep'
    ];

    if (!permissionService.hasAnyRole(driverRoles)) {
      Alert.alert('Access Denied', 'You do not have operational access');
      router.back();
      return;
    }

    setUser(currentUser);
  };

  const loadDriverData = () => {
    setTimeout(() => {
      setTasks([
        {
          id: '1',
          address: '123 Main St, Downtown',
          packageCount: 3,
          priority: 'high',
          estimatedTime: '10:30 AM',
          status: 'pending'
        },
        {
          id: '2',
          address: '456 Oak Ave, Midtown',
          packageCount: 1,
          priority: 'medium',
          estimatedTime: '11:15 AM',
          status: 'pending'
        },
        {
          id: '3',
          address: '789 Pine Rd, Uptown',
          packageCount: 2,
          priority: 'low',
          estimatedTime: '12:00 PM',
          status: 'pending'
        },
        {
          id: '4',
          address: '321 Elm St, Westside',
          packageCount: 4,
          priority: 'high',
          estimatedTime: '1:30 PM',
          status: 'pending'
        }
      ]);

      setStats({
        deliveriesCompleted: 12,
        deliveriesRemaining: 8,
        milesdriven: 47.3,
        onTimeRate: 94.2
      });

      setLoading(false);
    }, 1000);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#EF4444';
      case 'medium': return '#F59E0B';
      case 'low': return '#10B981';
      default: return '#6B7280';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return 'alert-circle';
      case 'medium': return 'warning';
      case 'low': return 'checkmark-circle';
      default: return 'help-circle';
    }
  };

  const renderTask = (task: DeliveryTask) => (
    <TouchableOpacity key={task.id} style={styles.taskCard}>
      <View style={styles.taskHeader}>
        <View style={styles.taskInfo}>
          <Text style={styles.taskAddress}>{task.address}</Text>
          <Text style={styles.taskTime}>{task.estimatedTime}</Text>
        </View>
        <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(task.priority) }]}>
          <Ionicons 
            name={getPriorityIcon(task.priority) as any} 
            size={16} 
            color="white" 
          />
        </View>
      </View>
      <View style={styles.taskDetails}>
        <View style={styles.taskStat}>
          <Ionicons name="cube" size={16} color="#6B7280" />
          <Text style={styles.taskStatText}>{task.packageCount} packages</Text>
        </View>
        <Text style={[styles.priorityText, { color: getPriorityColor(task.priority) }]}>
          {task.priority.toUpperCase()} PRIORITY
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderQuickActions = () => {
    const actions = [];

    if (permissionService.hasPermission('packages')) {
      actions.push({
        icon: 'scan',
        title: 'Scan Package',
        color: '#007AFF',
        onPress: () => router.push('/scanner')
      });
    }

    if (permissionService.hasPermission('routes')) {
      actions.push({
        icon: 'navigate',
        title: 'Navigation',
        color: '#10B981',
        onPress: () => router.push('/navigation')
      });
    }

    if (permissionService.hasPermission('deliveries')) {
      actions.push({
        icon: 'checkmark-done',
        title: 'Complete Delivery',
        color: '#F59E0B',
        onPress: () => router.push('/delivery-confirmation')
      });
    }

    if (permissionService.hasPermission('customer_communication')) {
      actions.push({
        icon: 'chatbubble',
        title: 'Contact Customer',
        color: '#8B5CF6',
        onPress: () => router.push('/customer-communication')
      });
    }

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionGrid}>
          {actions.map((action, index) => (
            <TouchableOpacity 
              key={index} 
              style={[styles.actionButton, { borderColor: action.color }]} 
              onPress={action.onPress}
            >
              <Ionicons name={action.icon as any} size={24} color={action.color} />
              <Text style={[styles.actionText, { color: action.color }]}>{action.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading Driver Dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Driver Dashboard</Text>
        <Text style={styles.subtitle}>
          Welcome back, {user?.name || 'Driver'}
        </Text>
        <Text style={styles.roleText}>
          {permissionService.getRoleDisplayName()}
        </Text>
      </View>

      {stats && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Progress</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Ionicons name="checkmark-circle" size={24} color="#10B981" />
              <Text style={styles.statValue}>{stats.deliveriesCompleted}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="time" size={24} color="#F59E0B" />
              <Text style={styles.statValue}>{stats.deliveriesRemaining}</Text>
              <Text style={styles.statLabel}>Remaining</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="car" size={24} color="#007AFF" />
              <Text style={styles.statValue}>{stats.milesdriven}</Text>
              <Text style={styles.statLabel}>Miles Driven</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="speedometer" size={24} color="#8B5CF6" />
              <Text style={styles.statValue}>{stats.onTimeRate}%</Text>
              <Text style={styles.statLabel}>On-Time Rate</Text>
            </View>
          </View>
        </View>
      )}

      {renderQuickActions()}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Upcoming Deliveries</Text>
        <View style={styles.tasksList}>
          {tasks.map(renderTask)}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Vehicle Status</Text>
        <View style={styles.vehicleCard}>
          <View style={styles.vehicleHeader}>
            <Ionicons name="car-sport" size={24} color="#007AFF" />
            <Text style={styles.vehicleTitle}>Vehicle #247</Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>ACTIVE</Text>
            </View>
          </View>
          <View style={styles.vehicleStats}>
            <View style={styles.vehicleStat}>
              <Text style={styles.vehicleStatLabel}>Fuel Level</Text>
              <Text style={styles.vehicleStatValue}>78%</Text>
            </View>
            <View style={styles.vehicleStat}>
              <Text style={styles.vehicleStatLabel}>Mileage</Text>
              <Text style={styles.vehicleStatValue}>47,234</Text>
            </View>
            <View style={styles.vehicleStat}>
              <Text style={styles.vehicleStatLabel}>Next Service</Text>
              <Text style={styles.vehicleStatValue}>2,766 mi</Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
    backgroundColor: '#F59E0B',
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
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
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 8,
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
    borderWidth: 2,
    padding: 16,
    width: (width - 48) / 2,
    marginBottom: 12,
    alignItems: 'center',
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  tasksList: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
  },
  taskCard: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  taskInfo: {
    flex: 1,
  },
  taskAddress: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  taskTime: {
    fontSize: 14,
    color: '#6B7280',
  },
  priorityBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  taskDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskStat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  taskStatText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 4,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  vehicleCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
  },
  vehicleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  vehicleTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginLeft: 12,
    flex: 1,
  },
  statusBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'white',
  },
  vehicleStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  vehicleStat: {
    alignItems: 'center',
  },
  vehicleStatLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  vehicleStatValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
});
