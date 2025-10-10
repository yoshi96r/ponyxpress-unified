import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme, useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface DepartmentFeature {
  id: string;
  name: string;
  description: string;
  category: 'core' | 'advanced' | 'premium' | 'custom';
  department: string;
  roles: string[];
  enabled: boolean;
  route?: string;
  icon: string;
  permissions: string[];
}

interface Department {
  id: string;
  name: string;
  displayName: string;
  description: string;
  color: string;
  features: DepartmentFeature[];
}

export default function DepartmentFeaturesScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('operations');
  const [user, setUser] = useState<any>(null);
  const [showFeatureModal, setShowFeatureModal] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<DepartmentFeature | null>(null);

  useEffect(() => {
    checkAccess();
    loadDepartments();
  }, []);

  const checkAccess = async () => {
    const currentUser = await permissionService.getCurrentUser();
    if (!currentUser) {
      Alert.alert('Access Denied', 'Please log in to continue');
      router.replace('/login');
      return;
    }
    setUser(currentUser);
  };

  const loadDepartments = () => {
    const departmentData: Department[] = [
      {
        id: 'operations',
        name: 'operations',
        displayName: 'Operations',
        description: 'Daily delivery operations and logistics',
        color: '#10B981',
        features: [
          {
            id: 'package_management',
            name: 'Package Management',
            description: 'Track and manage package deliveries',
            category: 'core',
            department: 'operations',
            roles: ['driver', 'warehouse_worker', 'operations_manager'],
            enabled: true,
            route: '/package-management',
            icon: 'cube',
            permissions: ['packages', 'inventory']
          },
          {
            id: 'route_optimization',
            name: 'Route Optimization',
            description: 'AI-powered route planning and optimization',
            category: 'advanced',
            department: 'operations',
            roles: ['driver', 'route_supervisor', 'operations_manager'],
            enabled: true,
            route: '/route-optimization',
            icon: 'map',
            permissions: ['routes', 'route_optimization']
          },
          {
            id: 'delivery_tracking',
            name: 'Real-time Delivery Tracking',
            description: 'Live tracking of delivery progress',
            category: 'core',
            department: 'operations',
            roles: ['driver', 'customer_service', 'operations_manager'],
            enabled: true,
            route: '/delivery-tracking',
            icon: 'location',
            permissions: ['deliveries', 'gps_tracking']
          },
          {
            id: 'vehicle_management',
            name: 'Vehicle Management',
            description: 'Fleet management and maintenance tracking',
            category: 'advanced',
            department: 'operations',
            roles: ['fleet_manager', 'mechanic', 'operations_manager'],
            enabled: true,
            route: '/vehicle-management',
            icon: 'car',
            permissions: ['fleet_management', 'maintenance']
          },
          {
            id: 'warehouse_management',
            name: 'Warehouse Management',
            description: 'Inventory and warehouse operations',
            category: 'core',
            department: 'operations',
            roles: ['warehouse_manager', 'warehouse_worker', 'inventory_manager'],
            enabled: true,
            route: '/warehouse-management',
            icon: 'business',
            permissions: ['warehouse', 'inventory']
          }
        ]
      },
      {
        id: 'management',
        name: 'management',
        displayName: 'Management',
        description: 'Strategic planning and oversight',
        color: '#3B82F6',
        features: [
          {
            id: 'analytics_dashboard',
            name: 'Advanced Analytics',
            description: 'Business intelligence and performance metrics',
            category: 'premium',
            department: 'management',
            roles: ['ceo', 'coo', 'operations_manager', 'analytics_manager'],
            enabled: true,
            route: '/analytics-dashboard',
            icon: 'analytics',
            permissions: ['analytics', 'business_intelligence']
          },
          {
            id: 'team_management',
            name: 'Team Management',
            description: 'Employee management and performance tracking',
            category: 'advanced',
            department: 'management',
            roles: ['operations_manager', 'hr_manager', 'team_lead'],
            enabled: true,
            route: '/team-management',
            icon: 'people',
            permissions: ['team_management', 'user_management']
          },
          {
            id: 'financial_reporting',
            name: 'Financial Reporting',
            description: 'Financial analysis and budget management',
            category: 'premium',
            department: 'management',
            roles: ['ceo', 'coo', 'finance_manager'],
            enabled: true,
            route: '/financial-reports',
            icon: 'trending-up',
            permissions: ['financial_reports', 'budgeting']
          },
          {
            id: 'strategic_planning',
            name: 'Strategic Planning',
            description: 'Long-term planning and goal setting',
            category: 'premium',
            department: 'management',
            roles: ['ceo', 'cto', 'coo'],
            enabled: true,
            route: '/strategic-planning',
            icon: 'telescope',
            permissions: ['strategic_planning', 'company_metrics']
          }
        ]
      },
      {
        id: 'customer_service',
        name: 'customer_service',
        displayName: 'Customer Service',
        description: 'Customer support and communication',
        color: '#8B5CF6',
        features: [
          {
            id: 'customer_communication',
            name: 'Customer Communication',
            description: 'Multi-channel customer communication platform',
            category: 'core',
            department: 'customer_service',
            roles: ['customer_service', 'customer_service_manager', 'customer_service_rep'],
            enabled: true,
            route: '/customer-communication-enhanced',
            icon: 'chatbubbles',
            permissions: ['customer_support', 'communication']
          },
          {
            id: 'ticket_management',
            name: 'Ticket Management',
            description: 'Customer support ticket tracking and resolution',
            category: 'advanced',
            department: 'customer_service',
            roles: ['customer_service', 'customer_service_manager'],
            enabled: true,
            route: '/ticket-management',
            icon: 'help-circle',
            permissions: ['customer_support', 'escalations']
          },
          {
            id: 'feedback_system',
            name: 'Customer Feedback',
            description: 'Collect and analyze customer feedback',
            category: 'advanced',
            department: 'customer_service',
            roles: ['customer_service_manager', 'quality_manager'],
            enabled: true,
            route: '/customer-feedback',
            icon: 'star',
            permissions: ['customer_feedback', 'quality_assurance']
          }
        ]
      },
      {
        id: 'security',
        name: 'security',
        displayName: 'Security',
        description: 'Security monitoring and compliance',
        color: '#EF4444',
        features: [
          {
            id: 'access_control',
            name: 'Access Control',
            description: 'User access management and permissions',
            category: 'core',
            department: 'security',
            roles: ['security_manager', 'security_officer', 'super_admin'],
            enabled: true,
            route: '/access-control',
            icon: 'shield-checkmark',
            permissions: ['access_control', 'user_management']
          },
          {
            id: 'audit_logs',
            name: 'Audit Logs',
            description: 'System activity monitoring and logging',
            category: 'advanced',
            department: 'security',
            roles: ['security_manager', 'compliance_officer'],
            enabled: true,
            route: '/audit-logs',
            icon: 'document-text',
            permissions: ['audit_logs', 'monitoring']
          },
          {
            id: 'compliance_tracking',
            name: 'Compliance Tracking',
            description: 'Regulatory compliance monitoring',
            category: 'premium',
            department: 'security',
            roles: ['compliance_officer', 'security_manager', 'quality_manager'],
            enabled: true,
            route: '/compliance-tracking',
            icon: 'checkmark-circle',
            permissions: ['compliance', 'regulatory_reporting']
          }
        ]
      },
      {
        id: 'it',
        name: 'it',
        displayName: 'Information Technology',
        description: 'IT infrastructure and development',
        color: '#F59E0B',
        features: [
          {
            id: 'system_administration',
            name: 'System Administration',
            description: 'System configuration and maintenance',
            category: 'advanced',
            department: 'it',
            roles: ['it_manager', 'super_admin', 'developer'],
            enabled: true,
            route: '/admin-settings',
            icon: 'settings',
            permissions: ['system_config', 'admin']
          },
          {
            id: 'api_management',
            name: 'API Management',
            description: 'API configuration and monitoring',
            category: 'premium',
            department: 'it',
            roles: ['developer', 'it_manager', 'cto'],
            enabled: true,
            route: '/api-management',
            icon: 'code-slash',
            permissions: ['api_access', 'development']
          },
          {
            id: 'database_management',
            name: 'Database Management',
            description: 'Database administration and optimization',
            category: 'premium',
            department: 'it',
            roles: ['developer', 'it_manager', 'data_scientist'],
            enabled: true,
            route: '/database-management',
            icon: 'server',
            permissions: ['database_access', 'data_management']
          }
        ]
      }
    ];

    setDepartments(departmentData);
  };

  const getCurrentDepartment = () => {
    return departments.find(d => d.id === selectedDepartment);
  };

  const hasFeatureAccess = (feature: DepartmentFeature) => {
    if (!user) return false;
    
    // Check if user has required permissions
    const hasPermissions = feature.permissions.some(permission => 
      permissionService.hasPermission(permission)
    );
    
    // Check if user has required role
    const hasRole = feature.roles.includes(user.role);
    
    return hasPermissions && hasRole;
  };

  const navigateToFeature = (feature: DepartmentFeature) => {
    if (!hasFeatureAccess(feature)) {
      Alert.alert('Access Denied', 'You do not have permission to access this feature');
      return;
    }

    if (feature.route) {
      router.push(feature.route);
    } else {
      Alert.alert('Coming Soon', `${feature.name} feature is under development`);
    }
  };

  const renderDepartmentTabs = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabContainer}>
      {departments.map((dept) => (
        <TouchableOpacity
          key={dept.id}
          style={[
            styles.departmentTab,
            selectedDepartment === dept.id && styles.activeDepartmentTab,
            { borderBottomColor: dept.color }
          ]}
          onPress={() => setSelectedDepartment(dept.id)}
        >
          <Text style={[
            styles.departmentTabText,
            selectedDepartment === dept.id && styles.activeDepartmentTabText
          ]}>
            {dept.displayName}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderFeatureCard = (feature: DepartmentFeature) => {
    const hasAccess = hasFeatureAccess(feature);
    const currentDept = getCurrentDepartment();

    return (
      <TouchableOpacity
        key={feature.id}
        style={[
          styles.featureCard,
          !hasAccess && styles.disabledFeatureCard,
          !feature.enabled && styles.disabledFeatureCard
        ]}
        onPress={() => feature.enabled ? navigateToFeature(feature) : null}
        disabled={!feature.enabled || !hasAccess}
      >
        <View style={styles.featureHeader}>
          <View style={[styles.featureIcon, { backgroundColor: currentDept?.color + '20' }]}>
            <Ionicons 
              name={feature.icon as any} 
              size={24} 
              color={hasAccess ? currentDept?.color : theme.colors.text.tertiary} 
            />
          </View>
          <View style={styles.featureInfo}>
            <Text style={[
              styles.featureName,
              !hasAccess && styles.disabledText
            ]}>
              {feature.name}
            </Text>
            <Text style={[
              styles.featureDescription,
              !hasAccess && styles.disabledText
            ]}>
              {feature.description}
            </Text>
          </View>
          <View style={styles.featureStatus}>
            {!hasAccess && (
              <Ionicons name="lock-closed" size={16} color={theme.colors.text.tertiary} />
            )}
            {feature.enabled && hasAccess && (
              <Ionicons name="chevron-forward" size={16} color={theme.colors.text.tertiary} />
            )}
          </View>
        </View>
        
        <View style={styles.featureFooter}>
          <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(feature.category) }]}>
            <Text style={styles.categoryText}>{feature.category.toUpperCase()}</Text>
          </View>
          <Text style={styles.rolesText}>
            Roles: {feature.roles.slice(0, 2).join(', ')}{feature.roles.length > 2 ? '...' : ''}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'core': return theme.colors.status.success;
      case 'advanced': return theme.colors.status.warning;
      case 'premium': return theme.colors.primary[500];
      case 'custom': return theme.colors.text.secondary;
      default: return theme.colors.text.tertiary;
    }
  };

  const renderDepartmentOverview = () => {
    const currentDept = getCurrentDepartment();
    if (!currentDept) return null;

    const enabledFeatures = currentDept.features.filter(f => f.enabled);
    const accessibleFeatures = currentDept.features.filter(f => hasFeatureAccess(f));

    return (
      <View style={styles.overviewCard}>
        <Text style={styles.overviewTitle}>{currentDept.displayName} Overview</Text>
        <Text style={styles.overviewDescription}>{currentDept.description}</Text>
        
        <View style={styles.statsContainer}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{currentDept.features.length}</Text>
            <Text style={styles.statLabel}>Total Features</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{enabledFeatures.length}</Text>
            <Text style={styles.statLabel}>Enabled</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{accessibleFeatures.length}</Text>
            <Text style={styles.statLabel}>Accessible</Text>
          </View>
        </View>
      </View>
    );
  };

  const currentDepartment = getCurrentDepartment();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Department Features</Text>
        <Text style={styles.subtitle}>Access features based on your role and department</Text>
      </View>

      {renderDepartmentTabs()}
      
      <ScrollView style={styles.content}>
        {renderDepartmentOverview()}
        
        <View style={styles.featuresSection}>
          <Text style={styles.sectionTitle}>Available Features</Text>
          {currentDepartment?.features.map(renderFeatureCard)}
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (theme: any) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  header: {
    backgroundColor: theme.colors.primary[500],
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  tabContainer: {
    backgroundColor: theme.colors.background.card,
    paddingVertical: 12,
  },
  departmentTab: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 4,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeDepartmentTab: {
    borderBottomWidth: 2,
  },
  departmentTabText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  activeDepartmentTabText: {
    color: theme.colors.text.primary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  overviewCard: {
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  overviewTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  overviewDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  featuresSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  featureCard: {
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  disabledFeatureCard: {
    opacity: 0.5,
  },
  featureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  featureInfo: {
    flex: 1,
  },
  featureName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  disabledText: {
    color: theme.colors.text.tertiary,
  },
  featureStatus: {
    width: 24,
    alignItems: 'center',
  },
  featureFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'white',
  },
  rolesText: {
    fontSize: 12,
    color: theme.colors.text.tertiary,
  },
});
