import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';
import { SafeAreaView } from "react-native-safe-area-context";

interface AdminStats {
  totalDrivers: number;
  activeRoutes: number;
  totalPackages: number;
  deliveryRate: number;
  avgDeliveryTime: string;
  fuelEfficiency: number;
  customerSatisfaction: number;
  systemUptime: number;
}

interface AdminSection {
  id: string;
  title: string;
  description: string;
  icon: string;
  items: AdminItem[];
}

interface AdminItem {
  title: string;
  description: string;
  route: string;
  icon: string;
  color: string;
  permission?: string;
  comingSoon?: boolean;
}

export default function FairFlowAdminDashboard() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [stats, setStats] = useState<AdminStats>({
    totalDrivers: 156,
    activeRoutes: 89,
    totalPackages: 2847,
    deliveryRate: 94.2,
    avgDeliveryTime: "2.4h",
    fuelEfficiency: 87.3,
    customerSatisfaction: 4.6,
    systemUptime: 99.8,
  });
  const [refreshing, setRefreshing] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    checkAccess();
    loadAdminData();
  }, []);

  const checkAccess = async () => {
    const currentUser = await permissionService.getCurrentUser();
    if (!currentUser) {
      Alert.alert('Access Denied', 'Please log in to continue');
      router.replace('/login');
      return;
    }

    if (!permissionService.hasPermission('admin_dashboard')) {
      Alert.alert('Access Denied', 'You do not have admin permissions');
      router.back();
      return;
    }

    setUser(currentUser);
  };

  const loadAdminData = () => {
    // Load admin dashboard data
    setRefreshing(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    loadAdminData();
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const adminSections: AdminSection[] = [
    {
      id: 'user_management',
      title: 'User & Team Management',
      description: 'Manage users, roles, permissions, and team structure',
      icon: 'people',
      items: [
        {
          title: 'User Management',
          description: 'Add, edit, and manage user accounts',
          route: '/admin-crud',
          icon: 'person-add',
          color: theme.colors.primary[500],
          permission: 'user_management'
        },
        {
          title: 'Team Management',
          description: 'Organize teams and assign members',
          route: '/team-management',
          icon: 'people',
          color: '#4CAF50',
          permission: 'team_management'
        },
        {
          title: 'Access Control',
          description: 'Manage roles and permissions',
          route: '/access-control',
          icon: 'shield-checkmark',
          color: '#FF5722',
          permission: 'access_control'
        },
        {
          title: 'Employee Registration',
          description: 'Register new employees',
          route: '/employee-registration',
          icon: 'person-add',
          color: '#2196F3',
          permission: 'user_management'
        }
      ]
    },
    {
      id: 'business_config',
      title: 'Business Configuration',
      description: 'Configure business settings, rates, and operational parameters',
      icon: 'business',
      items: [
        {
          title: 'Business Configuration',
          description: 'Core business settings and preferences',
          route: '/business-config',
          icon: 'business',
          color: '#9C27B0',
          permission: 'business_config'
        },
        {
          title: 'Rate Configuration',
          description: 'Pricing and rate management',
          route: '/rate-config',
          icon: 'card',
          color: '#4CAF50',
          permission: 'rate_management'
        },
        {
          title: 'Service Zones',
          description: 'Define delivery zones and coverage areas',
          route: '/service-zones',
          icon: 'map',
          color: '#FF9800',
          permission: 'zone_management'
        },
        {
          title: 'Custom Branding',
          description: 'Customize app branding and appearance',
          route: '/custom-branding',
          icon: 'color-palette',
          color: '#E91E63',
          permission: 'branding_management'
        },
        {
          title: 'Department Features',
          description: 'Configure department-specific features',
          route: '/department-features',
          icon: 'layers',
          color: '#607D8B',
          permission: 'department_management'
        }
      ]
    },
    {
      id: 'fleet_operations',
      title: 'Fleet & Operations',
      description: 'Manage vehicles, routes, and operational workflows',
      icon: 'car',
      items: [
        {
          title: 'Fleet Setup',
          description: 'Vehicle management and configuration',
          route: '/fleet-setup',
          icon: 'car',
          color: '#2196F3',
          permission: 'fleet_management'
        },
        {
          title: 'Route Management',
          description: 'Plan and optimize delivery routes',
          route: '/route-management',
          icon: 'map',
          color: '#FF9800',
          permission: 'route_management'
        },
        {
          title: 'Operations Control',
          description: 'Monitor and control operations',
          route: '/operations-control',
          icon: 'settings',
          color: '#9C27B0',
          permission: 'operations_control'
        },
        {
          title: 'Smart Dispatch',
          description: 'Intelligent order dispatching',
          route: '/smart-dispatch',
          icon: 'flash',
          color: '#FF5722',
          permission: 'dispatch_management'
        },
        {
          title: 'Flow Builder',
          description: 'Create custom operational workflows',
          route: '/flow-builder',
          icon: 'git-branch',
          color: '#795548',
          permission: 'workflow_management'
        }
      ]
    },
    {
      id: 'security_compliance',
      title: 'Security & Compliance',
      description: 'Security management, compliance tracking, and audit controls',
      icon: 'shield-checkmark',
      items: [
        {
          title: 'Security Dashboard',
          description: 'Security monitoring and threat management',
          route: '/security-dashboard',
          icon: 'shield',
          color: '#F44336',
          permission: 'security'
        },
        {
          title: 'Security Monitoring',
          description: 'Real-time security event monitoring',
          route: '/security-monitoring',
          icon: 'eye',
          color: '#FF5722',
          permission: 'security_monitoring'
        },
        {
          title: 'Incident Management',
          description: 'Security incident response and tracking',
          route: '/incident-management',
          icon: 'warning',
          color: '#FF9800',
          permission: 'incident_management'
        },
        {
          title: 'Compliance Auditing',
          description: 'Regulatory compliance and audit trails',
          route: '/compliance-auditing',
          icon: 'document-text',
          color: '#607D8B',
          permission: 'compliance_auditing'
        },
        {
          title: 'Audit Logs',
          description: 'System audit logs and activity tracking',
          route: '/audit-logs',
          icon: 'list',
          color: '#795548',
          permission: 'audit_logs'
        }
      ]
    },
    {
      id: 'analytics_reporting',
      title: 'Analytics & Reporting',
      description: 'Business intelligence, analytics, and comprehensive reporting',
      icon: 'analytics',
      items: [
        {
          title: 'Analytics Dashboard',
          description: 'Advanced analytics and business intelligence',
          route: '/analytics-dashboard',
          icon: 'analytics',
          color: '#2196F3',
          permission: 'analytics'
        },
        {
          title: 'Reports',
          description: 'Generate and manage reports',
          route: '/reports',
          icon: 'document',
          color: '#4CAF50',
          permission: 'reports'
        },
        {
          title: 'Performance Metrics',
          description: 'KPI tracking and performance analysis',
          route: '/performance-metrics',
          icon: 'trending-up',
          color: '#FF9800',
          permission: 'performance_metrics'
        },
        {
          title: 'Financial Analytics',
          description: 'Financial reporting and cost analysis',
          route: '/financial-analytics',
          icon: 'card',
          color: '#4CAF50',
          permission: 'financial_reports'
        }
      ]
    },
    {
      id: 'system_management',
      title: 'System Management',
      description: 'System configuration, integrations, and technical administration',
      icon: 'settings',
      items: [
        {
          title: 'System Settings',
          description: 'Core system configuration',
          route: '/system-settings',
          icon: 'settings',
          color: '#9C27B0',
          permission: 'system_config'
        },
        {
          title: 'Integration Hub',
          description: 'Third-party integrations and APIs',
          route: '/integration-hub',
          icon: 'link',
          color: '#00BCD4',
          permission: 'integration_management'
        },
        {
          title: 'Disaster Recovery',
          description: 'Backup and disaster recovery management',
          route: '/disaster-recovery',
          icon: 'cloud-upload',
          color: '#E91E63',
          permission: 'disaster_recovery'
        },
        {
          title: 'Theme Settings',
          description: 'Application theme and UI customization',
          route: '/theme-settings',
          icon: 'color-palette',
          color: '#673AB7',
          permission: 'theme_management'
        }
      ]
    },
    {
      id: 'coming_soon',
      title: 'Coming Soon Features',
      description: 'Advanced features in development',
      icon: 'rocket',
      items: [
        {
          title: 'AI Configuration',
          description: 'Machine learning and AI model management',
          route: '/ai-config',
          icon: 'bulb',
          color: '#673AB7',
        },
        {
          title: 'IoT Device Management',
          description: 'Internet of Things device integration',
          route: '/iot-management',
          icon: 'hardware-chip',
          color: '#FF6F00',
        },
        {
          title: 'API Integrations',
          description: 'Third-party API management and monitoring',
          route: '/api-integration',
          icon: 'link',
          color: '#1976D2',
        },
        {
          title: 'Advanced Automation',
          description: 'Robotic process automation',
          route: '/automation',
          icon: 'cog',
          color: '#795548',
          comingSoon: true
        }
      ]
    }
  ];

  const handleItemPress = (item: AdminItem) => {
    if (item.permission && !permissionService.hasPermission(item.permission)) {
      Alert.alert(
        'Access Denied',
        `You don't have permission to access ${item.title}.`,
        [{ text: 'OK' }]
      );
      return;
    }

    router.push(item.route);
  };

  const renderAdminItem = (item: AdminItem) => (
    <TouchableOpacity
      key={item.title}
      style={[
        styles.adminItem,
        item.comingSoon && styles.comingSoonItem
      ]}
      onPress={() => handleItemPress(item)}
    >
      <View style={[styles.itemIcon, { backgroundColor: item.color + '20' }]}>
        <Ionicons name={item.icon as any} size={24} color={item.color} />
      </View>
      <View style={styles.itemContent}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemTitle}>{item.title}</Text>
          {item.comingSoon && (
            <View style={styles.comingSoonBadge}>
              <Text style={styles.comingSoonText}>Coming Soon</Text>
            </View>
          )}
        </View>
        <Text style={styles.itemDescription}>{item.description}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={theme.colors.text.secondary} />
    </TouchableOpacity>
  );

  const renderAdminSection = (section: AdminSection) => (
    <View key={section.id} style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleContainer}>
          <Ionicons name={section.icon as any} size={24} color={theme.colors.primary[500]} />
          <Text style={styles.sectionTitle}>{section.title}</Text>
        </View>
        <Text style={styles.sectionDescription}>{section.description}</Text>
      </View>
      <View style={styles.sectionContent}>
        {section.items.map(renderAdminItem)}
      </View>
    </View>
  );

  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>FairFlow Admin Dashboard</Text>
            <Text style={styles.subtitle}>Comprehensive System Management</Text>
            <Text style={styles.userInfo}>Welcome back, {user.name}</Text>
          </View>
        </View>

        {/* Key Metrics */}
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <Ionicons name="people" size={24} color="#4CAF50" />
            <Text style={styles.metricValue}>{stats.totalDrivers}</Text>
            <Text style={styles.metricLabel}>Active Drivers</Text>
          </View>

          <View style={styles.metricCard}>
            <Ionicons name="map" size={24} color="#2196F3" />
            <Text style={styles.metricValue}>{stats.activeRoutes}</Text>
            <Text style={styles.metricLabel}>Active Routes</Text>
          </View>

          <View style={styles.metricCard}>
            <Ionicons name="cube" size={24} color="#FF9800" />
            <Text style={styles.metricValue}>{stats.totalPackages}</Text>
            <Text style={styles.metricLabel}>Total Packages</Text>
          </View>

          <View style={styles.metricCard}>
            <Ionicons name="trending-up" size={24} color="#9C27B0" />
            <Text style={styles.metricValue}>{stats.deliveryRate}%</Text>
            <Text style={styles.metricLabel}>Delivery Rate</Text>
          </View>
        </View>

        {/* Admin Sections */}
        {adminSections.map(renderAdminSection)}

        {/* Quick Stats */}
        <View style={styles.quickStatsCard}>
          <Text style={styles.sectionTitle}>Quick Statistics</Text>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>2,847</Text>
              <Text style={styles.statText}>Packages Today</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>156</Text>
              <Text style={styles.statText}>Active Drivers</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>89</Text>
              <Text style={styles.statText}>Routes in Progress</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>94.2%</Text>
              <Text style={styles.statText}>On-Time Delivery</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>4.6/5</Text>
              <Text style={styles.statText}>Customer Rating</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>$12.4K</Text>
              <Text style={styles.statText}>Daily Revenue</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  scrollContent: {
    paddingBottom: 20,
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
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  greeting: {
    fontSize: 24,
    fontWeight: "bold",
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.text.secondary,
  },
  userInfo: {
    fontSize: 14,
    color: theme.colors.primary[500],
    marginTop: 4,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    marginTop: 20,
    gap: 12,
  },
  metricCard: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginTop: 8,
  },
  metricLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
    textAlign: "center",
  },
  performanceCard: {
    backgroundColor: "#fff",
    margin: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  performanceGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  performanceItem: {
    width: "48%",
    alignItems: "center",
    marginBottom: 16,
  },
  performanceLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 8,
    textAlign: "center",
  },
  performanceValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginTop: 4,
  },
  actionsSection: {
    paddingHorizontal: 20,
  },
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  actionCard: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  actionDescription: {
    fontSize: 11,
    color: "#666",
    lineHeight: 16,
  },
  quickStatsCard: {
    backgroundColor: "#fff",
    margin: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 16,
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#003F87",
  },
  statText: {
    fontSize: 11,
    color: theme.colors.text.secondary,
    marginTop: 4,
    textAlign: "center",
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: theme.colors.text.primary,
  },
  sectionDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
  sectionContent: {
    gap: 8,
  },
  adminItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  comingSoonItem: {
    opacity: 0.7,
  },
  itemIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  itemContent: {
    flex: 1,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    flex: 1,
  },
  itemDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
  comingSoonBadge: {
    backgroundColor: theme.colors.warning,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  comingSoonText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
});
