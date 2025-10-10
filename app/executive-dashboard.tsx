import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { permissionService } from '../services/PermissionService';
import { router } from 'expo-router';
import { useTheme, useThemedStyles } from '@/providers/ThemeProvider';

const { width } = Dimensions.get('window');

interface MetricCard {
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  icon: string;
}

export default function ExecutiveDashboard() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [metrics, setMetrics] = useState<MetricCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAccess();
    loadExecutiveMetrics();
  }, []);

  const checkAccess = async () => {
    const currentUser = await permissionService.getCurrentUser();
    if (!currentUser) {
      Alert.alert('Access Denied', 'Please log in to continue');
      router.replace('/login');
      return;
    }

    if (!permissionService.canAccessPage('executive-dashboard')) {
      Alert.alert('Access Denied', 'You do not have permission to access the executive dashboard');
      router.back();
      return;
    }

    setUser(currentUser);
  };

  const loadExecutiveMetrics = () => {
    // Simulate loading executive metrics
    setTimeout(() => {
      setMetrics([
        {
          title: 'Total Revenue',
          value: '$2.4M',
          change: '+12.5%',
          trend: 'up',
          icon: 'trending-up'
        },
        {
          title: 'Active Deliveries',
          value: '1,247',
          change: '+8.3%',
          trend: 'up',
          icon: 'car'
        },
        {
          title: 'Customer Satisfaction',
          value: '94.2%',
          change: '+2.1%',
          trend: 'up',
          icon: 'happy'
        },
        {
          title: 'Operational Efficiency',
          value: '87.5%',
          change: '-1.2%',
          trend: 'down',
          icon: 'speedometer'
        },
        {
          title: 'Fleet Utilization',
          value: '78.9%',
          change: '+5.4%',
          trend: 'up',
          icon: 'bus'
        },
        {
          title: 'Cost per Delivery',
          value: '$4.23',
          change: '-3.7%',
          trend: 'up',
          icon: 'cash'
        }
      ]);
      setLoading(false);
    }, 1000);
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return '#10B981';
      case 'down': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return 'arrow-up';
      case 'down': return 'arrow-down';
      default: return 'remove';
    }
  };

  const renderMetricCard = (metric: MetricCard, index: number) => (
    <View key={index} style={styles.metricCard}>
      <View style={styles.metricHeader}>
        <Ionicons name={metric.icon as any} size={24} color="#007AFF" />
        <Text style={styles.metricTitle}>{metric.title}</Text>
      </View>
      <Text style={styles.metricValue}>{metric.value}</Text>
      <View style={styles.metricChange}>
        <Ionicons 
          name={getTrendIcon(metric.trend) as any} 
          size={16} 
          color={getTrendColor(metric.trend)} 
        />
        <Text style={[styles.changeText, { color: getTrendColor(metric.trend) }]}>
          {metric.change}
        </Text>
      </View>
    </View>
  );

  const renderQuickActions = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actionGrid}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push('/business-config')}
        >
          <Ionicons name="business" size={24} color="#007AFF" />
          <Text style={styles.actionText}>Business Config</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push('/logistics-lifecycle')}
        >
          <Ionicons name="git-branch" size={24} color="#007AFF" />
          <Text style={styles.actionText}>Lifecycle</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push('/admin-crud')}
        >
          <Ionicons name="settings" size={24} color="#007AFF" />
          <Text style={styles.actionText}>Admin CRUD</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push('/department-features')}
        >
          <Ionicons name="layers" size={24} color="#007AFF" />
          <Text style={styles.actionText}>Departments</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading Executive Dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Executive Dashboard</Text>
        <Text style={styles.subtitle}>
          Welcome back, {user?.name || 'Executive'}
        </Text>
        <Text style={styles.roleText}>
          {permissionService.getRoleDisplayName()}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Key Performance Indicators</Text>
        <View style={styles.metricsGrid}>
          {metrics.map((metric, index) => renderMetricCard(metric, index))}
        </View>
      </View>

      {renderQuickActions()}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <View style={styles.activityList}>
          <View style={styles.activityItem}>
            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
            <Text style={styles.activityText}>Q4 financial report completed</Text>
            <Text style={styles.activityTime}>2h ago</Text>
          </View>
          <View style={styles.activityItem}>
            <Ionicons name="alert-circle" size={20} color="#F59E0B" />
            <Text style={styles.activityText}>Fleet maintenance scheduled</Text>
            <Text style={styles.activityTime}>4h ago</Text>
          </View>
          <View style={styles.activityItem}>
            <Ionicons name="people" size={20} color="#007AFF" />
            <Text style={styles.activityText}>New team member onboarded</Text>
            <Text style={styles.activityTime}>1d ago</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const createStyles = (theme: any) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background.primary,
  },
  loadingText: {
    fontSize: 16,
    color: theme.colors.text.secondary,
  },
  header: {
    backgroundColor: theme.colors.primary[500],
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
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricCard: {
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    padding: 16,
    width: (width - 48) / 2,
    marginBottom: 16,
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: theme.colors === theme.colors ? 0.3 : 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  metricTitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginLeft: 8,
    flex: 1,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  metricChange: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  changeText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    padding: 16,
    width: (width - 48) / 2,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: theme.colors === theme.colors ? 0.3 : 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionText: {
    fontSize: 14,
    color: theme.colors.text.primary,
    marginTop: 8,
    textAlign: 'center',
  },
  activityList: {
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    padding: 16,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.secondary,
  },
  activityText: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.text.primary,
    marginLeft: 12,
  },
  activityTime: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
});
