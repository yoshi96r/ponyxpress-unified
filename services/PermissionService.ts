import AsyncStorage from '@react-native-async-storage/async-storage';
import { userService, User } from './UserService';

export interface UserRole {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions: string[];
  businessType: string;
  server: string;
}

export interface PagePermission {
  page: string;
  requiredPermissions: string[];
  allowedRoles: string[];
  description: string;
}

export interface DashboardWidget {
  id: string;
  title: string;
  component: string;
  requiredPermissions: string[];
  allowedRoles: string[];
  priority: number;
  size: 'small' | 'medium' | 'large' | 'full';
}

class PermissionService {
  private currentUser: UserRole | null = null;
  private pagePermissions: PagePermission[] = [];
  private dashboardWidgets: DashboardWidget[] = [];

  constructor() {
    this.initializePermissions();
    this.initializeDashboardWidgets();
  }

  private initializePermissions(): void {
    this.pagePermissions = [
      // Admin Pages
      {
        page: 'admin-dashboard',
        requiredPermissions: ['admin_dashboard', 'system_config', 'admin'],
        allowedRoles: ['super_admin', 'admin', 'system_admin', 'master_admin', 'developer_admin'],
        description: 'Administrative dashboard and system management'
      },

      // Executive Pages
      {
        page: 'executive-dashboard',
        requiredPermissions: ['executive_dashboard', 'strategic_planning'],
        allowedRoles: ['ceo', 'cto', 'coo', 'super_admin', 'master_admin'],
        description: 'Executive dashboard with company-wide metrics'
      },
      {
        page: 'financial-reports',
        requiredPermissions: ['financial_reports', 'budgeting'],
        allowedRoles: ['ceo', 'coo', 'finance_manager', 'accountant'],
        description: 'Financial reporting and budget analysis'
      },
      {
        page: 'strategic-planning',
        requiredPermissions: ['strategic_planning', 'company_metrics'],
        allowedRoles: ['ceo', 'cto', 'coo'],
        description: 'Strategic planning and company direction'
      },

      // Management Pages
      {
        page: 'analytics-dashboard',
        requiredPermissions: ['analytics', 'business_intelligence'],
        allowedRoles: ['analytics_manager', 'data_scientist', 'business_analyst', 'operations_manager'],
        description: 'Advanced analytics and business intelligence'
      },
      {
        page: 'team-management',
        requiredPermissions: ['team_management', 'user_management'],
        allowedRoles: ['operations_manager', 'logistics_manager', 'warehouse_manager', 'fleet_manager', 'hr_manager'],
        description: 'Team and employee management'
      },
      {
        page: 'operations-control',
        requiredPermissions: ['operations', 'process_improvement'],
        allowedRoles: ['operations_manager', 'logistics_manager', 'quality_manager'],
        description: 'Operations monitoring and control'
      },

      // Operational Pages
      {
        page: 'package-management',
        requiredPermissions: ['packages', 'inventory'],
        allowedRoles: ['driver', 'warehouse_manager', 'warehouse_supervisor', 'warehouse_worker', 'dispatcher'],
        description: 'Package tracking and management'
      },
      {
        page: 'route-management',
        requiredPermissions: ['routes', 'route_optimization'],
        allowedRoles: ['driver', 'route_supervisor', 'logistics_manager', 'dispatcher'],
        description: 'Route planning and optimization'
      },
      {
        page: 'delivery-tracking',
        requiredPermissions: ['deliveries', 'gps_tracking'],
        allowedRoles: ['driver', 'senior_driver', 'route_supervisor', 'customer_service'],
        description: 'Real-time delivery tracking'
      },

      // Support Pages
      {
        page: 'customer-service',
        requiredPermissions: ['customer_support', 'communication'],
        allowedRoles: ['customer_service', 'customer_service_manager', 'customer_service_rep'],
        description: 'Customer support and communication'
      },
      {
        page: 'maintenance-management',
        requiredPermissions: ['maintenance', 'vehicle_maintenance'],
        allowedRoles: ['fleet_manager', 'fleet_supervisor', 'maintenance_supervisor', 'mechanic'],
        description: 'Vehicle and equipment maintenance'
      },

      // Technical Pages
      {
        page: 'system-administration',
        requiredPermissions: ['system_config', 'user_management', 'security'],
        allowedRoles: ['super_admin', 'admin', 'it_manager'],
        description: 'System configuration and administration'
      },
      {
        page: 'development-tools',
        requiredPermissions: ['development', 'api_access', 'database_access'],
        allowedRoles: ['developer', 'it_manager', 'cto'],
        description: 'Development and technical tools'
      },

      // Compliance Pages
      {
        page: 'compliance-monitoring',
        requiredPermissions: ['compliance', 'audits', 'regulatory_reporting'],
        allowedRoles: ['compliance_officer', 'quality_manager', 'security_manager'],
        description: 'Compliance monitoring and reporting'
      },
      {
        page: 'security-monitoring',
        requiredPermissions: ['security', 'monitoring', 'access_control'],
        allowedRoles: ['security_officer', 'security_manager', 'super_admin'],
        description: 'Security monitoring and access control'
      },

      // Additional Admin Pages
      {
        page: 'admin-crud',
        requiredPermissions: ['user_management', 'admin'],
        allowedRoles: ['super_admin', 'admin', 'master_admin', 'developer_admin'],
        description: 'User management and CRUD operations'
      },
      {
        page: 'business-config',
        requiredPermissions: ['business_config', 'system_config'],
        allowedRoles: ['super_admin', 'admin', 'master_admin', 'business_manager'],
        description: 'Business configuration and settings'
      },
      {
        page: 'fleet-setup',
        requiredPermissions: ['fleet_management', 'vehicle_management'],
        allowedRoles: ['fleet_manager', 'operations_manager', 'admin'],
        description: 'Fleet setup and vehicle management'
      },
      {
        page: 'rate-config',
        requiredPermissions: ['rate_management', 'pricing'],
        allowedRoles: ['finance_manager', 'admin', 'business_manager'],
        description: 'Rate configuration and pricing management'
      },
      {
        page: 'service-zones',
        requiredPermissions: ['zone_management', 'operations'],
        allowedRoles: ['operations_manager', 'logistics_manager', 'admin'],
        description: 'Service zone configuration'
      },
      {
        page: 'security-dashboard',
        requiredPermissions: ['security', 'security_monitoring'],
        allowedRoles: ['security_manager', 'admin', 'super_admin'],
        description: 'Security monitoring and management'
      },
      {
        page: 'navigation',
        requiredPermissions: ['navigation', 'gps_tracking'],
        allowedRoles: ['driver', 'senior_driver', 'dispatcher', 'operations_manager'],
        description: 'GPS navigation and routing'
      },
      {
        page: 'delivery-confirmation',
        requiredPermissions: ['delivery_confirmation', 'deliveries'],
        allowedRoles: ['driver', 'senior_driver', 'warehouse_worker', 'dispatcher'],
        description: 'Delivery confirmation and proof of delivery'
      }
    ];
  }

  private initializeDashboardWidgets(): void {
    this.dashboardWidgets = [
      // Executive Widgets
      {
        id: 'company-metrics',
        title: 'Company Performance',
        component: 'CompanyMetricsWidget',
        requiredPermissions: ['company_metrics', 'executive_dashboard'],
        allowedRoles: ['ceo', 'cto', 'coo'],
        priority: 1,
        size: 'large'
      },
      {
        id: 'financial-overview',
        title: 'Financial Overview',
        component: 'FinancialOverviewWidget',
        requiredPermissions: ['financial_reports', 'budgeting'],
        allowedRoles: ['ceo', 'coo', 'finance_manager'],
        priority: 2,
        size: 'medium'
      },

      // Management Widgets
      {
        id: 'operations-summary',
        title: 'Operations Summary',
        component: 'OperationsSummaryWidget',
        requiredPermissions: ['operations', 'analytics'],
        allowedRoles: ['operations_manager', 'logistics_manager', 'warehouse_manager'],
        priority: 1,
        size: 'large'
      },
      {
        id: 'team-performance',
        title: 'Team Performance',
        component: 'TeamPerformanceWidget',
        requiredPermissions: ['team_management', 'performance_monitoring'],
        allowedRoles: ['operations_manager', 'logistics_manager', 'hr_manager'],
        priority: 2,
        size: 'medium'
      },

      // Operational Widgets
      {
        id: 'active-deliveries',
        title: 'Active Deliveries',
        component: 'ActiveDeliveriesWidget',
        requiredPermissions: ['deliveries', 'routes'],
        allowedRoles: ['driver', 'dispatcher', 'route_supervisor'],
        priority: 1,
        size: 'large'
      },
      {
        id: 'package-status',
        title: 'Package Status',
        component: 'PackageStatusWidget',
        requiredPermissions: ['packages', 'inventory'],
        allowedRoles: ['driver', 'warehouse_worker', 'warehouse_supervisor'],
        priority: 2,
        size: 'medium'
      },

      // Support Widgets
      {
        id: 'customer-tickets',
        title: 'Customer Support Tickets',
        component: 'CustomerTicketsWidget',
        requiredPermissions: ['customer_support', 'escalations'],
        allowedRoles: ['customer_service', 'customer_service_manager'],
        priority: 1,
        size: 'medium'
      },
      {
        id: 'maintenance-alerts',
        title: 'Maintenance Alerts',
        component: 'MaintenanceAlertsWidget',
        requiredPermissions: ['maintenance', 'vehicle_maintenance'],
        allowedRoles: ['fleet_manager', 'maintenance_supervisor', 'mechanic'],
        priority: 1,
        size: 'medium'
      },

      // Analytics Widgets
      {
        id: 'performance-analytics',
        title: 'Performance Analytics',
        component: 'PerformanceAnalyticsWidget',
        requiredPermissions: ['analytics', 'business_intelligence'],
        allowedRoles: ['analytics_manager', 'data_scientist', 'business_analyst'],
        priority: 1,
        size: 'large'
      },

      // Security Widgets
      {
        id: 'security-alerts',
        title: 'Security Alerts',
        component: 'SecurityAlertsWidget',
        requiredPermissions: ['security', 'monitoring'],
        allowedRoles: ['security_officer', 'security_manager', 'super_admin'],
        priority: 1,
        size: 'medium'
      }
    ];
  }

  async setCurrentUser(user: UserRole): Promise<void> {
    this.currentUser = user;
    await AsyncStorage.setItem('currentUser', JSON.stringify(user));
  }

  async getCurrentUser(): Promise<UserRole | null> {
    // Use UserService for user management
    const user = await userService.getCurrentUser();
    if (user) {
      // Convert User to UserRole format for compatibility
      this.currentUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        permissions: user.permissions,
        businessType: user.department,
        server: user.company
      };
      return this.currentUser;
    }
    return null;
  }

  hasPermission(permission: string): boolean {
    // Use UserService for permission checking
    return userService.hasPermission(permission);
  }

  hasAnyPermission(permissions: string[]): boolean {
    // Use UserService for permission checking
    return userService.hasAnyPermission(permissions);
  }

  hasRole(role: string): boolean {
    // Use UserService for role checking
    return userService.hasRole(role);
  }

  hasAnyRole(roles: string[]): boolean {
    // Use UserService for role checking
    return userService.hasAnyRole(roles);
  }

  canAccessPage(pageId: string): boolean {
    const pagePermission = this.pagePermissions.find(p => p.page === pageId);
    if (!pagePermission) return false;

    return this.hasAnyRole(pagePermission.allowedRoles) && 
           this.hasAnyPermission(pagePermission.requiredPermissions);
  }

  canAccessWidget(widgetId: string): boolean {
    const widget = this.dashboardWidgets.find(w => w.id === widgetId);
    if (!widget) return false;

    return this.hasAnyRole(widget.allowedRoles) && 
           this.hasAnyPermission(widget.requiredPermissions);
  }

  getAccessiblePages(): PagePermission[] {
    return this.pagePermissions.filter(page => this.canAccessPage(page.page));
  }

  getAccessibleWidgets(): DashboardWidget[] {
    return this.dashboardWidgets
      .filter(widget => this.canAccessWidget(widget.id))
      .sort((a, b) => a.priority - b.priority);
  }

  getRoleDisplayName(): string {
    if (!this.currentUser) return 'Unknown';
    
    const roleNames: { [key: string]: string } = {
      'ceo': 'Chief Executive Officer',
      'cto': 'Chief Technology Officer', 
      'coo': 'Chief Operations Officer',
      'super_admin': 'Super Administrator',
      'operations_manager': 'Operations Manager',
      'logistics_manager': 'Logistics Manager',
      'warehouse_manager': 'Warehouse Manager',
      'fleet_manager': 'Fleet Manager',
      'analytics_manager': 'Analytics Manager',
      'customer_service_manager': 'Customer Service Manager',
      'quality_manager': 'Quality Manager',
      'hr_manager': 'HR Manager',
      'security_manager': 'Security Manager',
      'finance_manager': 'Finance Manager',
      'it_manager': 'IT Manager',
      'inventory_manager': 'Inventory Manager',
      'route_supervisor': 'Route Supervisor',
      'warehouse_supervisor': 'Warehouse Supervisor',
      'fleet_supervisor': 'Fleet Supervisor',
      'maintenance_supervisor': 'Maintenance Supervisor',
      'data_scientist': 'Data Scientist',
      'business_analyst': 'Business Analyst',
      'hr_specialist': 'HR Specialist',
      'customer_service_rep': 'Customer Service Representative',
      'it_support': 'IT Support Specialist',
      'developer': 'Software Developer',
      'accountant': 'Accountant',
      'mechanic': 'Fleet Mechanic',
      'warehouse_worker': 'Warehouse Worker',
      'senior_driver': 'Senior Driver',
      'driver_trainer': 'Driver Trainer',
      'training_coordinator': 'Training Coordinator',
      'security_officer': 'Security Officer',
      'compliance_officer': 'Compliance Officer',
      'quality_assurance': 'Quality Assurance',
      'customer_service': 'Customer Service',
      'admin': 'Administrator',
      'driver': 'Driver',
      'dispatcher': 'Dispatcher',
      'supervisor': 'Supervisor'
    };

    return roleNames[this.currentUser.role] || this.currentUser.role;
  }

  async clearUser(): Promise<void> {
    this.currentUser = null;
    await AsyncStorage.removeItem('currentUser');
  }
}

export const permissionService = new PermissionService();
export default PermissionService;
