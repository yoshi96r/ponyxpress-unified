import AsyncStorage from '@react-native-async-storage/async-storage';

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  department: string;
  permissions: string[];
  company: string;
  systemLevel?: boolean;
  canCreateAdmins?: boolean;
  canModifyPermissions?: boolean;
  canAccessAllCompanies?: boolean;
  isDeveloper?: boolean;
  isActive?: boolean;
  lastLogin?: string;
  createdAt?: string;
}

// Mock user database - in a real app, this would come from your backend
const mockUsers: { [email: string]: User } = {
  // MASTER ADMINISTRATOR - Ultimate system control
  'master@ponyxpress.com': {
    id: 'user-master',
    email: 'master@ponyxpress.com',
    name: 'Master Administrator',
    role: 'master_admin',
    department: 'system',
    permissions: ['*'], // All permissions including system-level
    company: 'PonyXpress System',
    systemLevel: true,
    canCreateAdmins: true,
    canModifyPermissions: true,
    canAccessAllCompanies: true,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z'
  },

  // DEVELOPER ADMINISTRATOR - Development and technical control
  'dev@ponyxpress.com': {
    id: 'user-dev',
    email: 'dev@ponyxpress.com',
    name: 'Developer Administrator',
    role: 'developer_admin',
    department: 'development',
    permissions: ['*'], // All permissions for development
    company: 'PonyXpress Development',
    systemLevel: true,
    canCreateAdmins: false,
    canModifyPermissions: true,
    canAccessAllCompanies: true,
    isDeveloper: true,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z'
  },

  // COMPANY CEO - Full company control
  'ceo@ponyxpress.com': {
    id: 'user-001',
    email: 'ceo@ponyxpress.com',
    name: 'John CEO',
    role: 'ceo',
    department: 'executive',
    permissions: ['*'], // All permissions for their company
    company: 'PonyXpress HQ',
    canCreateAdmins: false,
    canModifyPermissions: false,
    canAccessAllCompanies: false,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z'
  },

  // OPERATIONS MANAGER - Business operations control
  'manager@ponyxpress.com': {
    id: 'user-002',
    email: 'manager@ponyxpress.com',
    name: 'Jane Manager',
    role: 'manager',
    department: 'operations',
    permissions: [
      'logistics_lifecycle', 'business_config', 'department_features',
      'flow_builder', 'service_zones', 'fleet_setup', 'rate_config',
      'custom_branding', 'order_creation', 'order_validation',
      'smart_dispatch', 'driver_notifications', 'admin_crud',
      'driver_mobile', 'package_scanning', 'proof_of_delivery'
    ],
    company: 'PonyXpress HQ',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z'
  },

  // DRIVER - Field operations
  'driver@ponyxpress.com': {
    id: 'user-003',
    email: 'driver@ponyxpress.com',
    name: 'Mike Driver',
    role: 'driver',
    department: 'delivery',
    permissions: [
      'driver_mobile', 'package_scanning', 'proof_of_delivery',
      'driver_notifications'
    ],
    company: 'PonyXpress HQ',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z'
  },

  // IT ADMINISTRATOR - System administration
  'admin@ponyxpress.com': {
    id: 'user-004',
    email: 'admin@ponyxpress.com',
    name: 'Sarah Admin',
    role: 'admin',
    department: 'it',
    permissions: [
      'disaster_recovery', 'access_control', 'audit_logs',
      'admin_crud', 'business_config', 'department_features'
    ],
    company: 'PonyXpress HQ',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z'
  },

  // CUSTOMER SERVICE REPRESENTATIVE
  'support@ponyxpress.com': {
    id: 'user-005',
    email: 'support@ponyxpress.com',
    name: 'Lisa Support',
    role: 'customer_service',
    department: 'customer_service',
    permissions: [
      'customer_communication', 'order_tracking', 'customer_feedback',
      'package_search', 'delivery_tracking'
    ],
    company: 'PonyXpress HQ',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z'
  },

  // WAREHOUSE SUPERVISOR
  'warehouse@ponyxpress.com': {
    id: 'user-006',
    email: 'warehouse@ponyxpress.com',
    name: 'Tom Warehouse',
    role: 'warehouse_supervisor',
    department: 'warehouse',
    permissions: [
      'package_scanning', 'inventory_management', 'package_sorting',
      'package_management', 'load_planning'
    ],
    company: 'PonyXpress HQ',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z'
  },

  // FLEET MANAGER
  'fleet@ponyxpress.com': {
    id: 'user-007',
    email: 'fleet@ponyxpress.com',
    name: 'Carlos Fleet',
    role: 'fleet_manager',
    department: 'fleet',
    permissions: [
      'fleet_setup', 'fleet_management', 'vehicle_management',
      'vehicle_inspection', 'fuel_tracking', 'driver_performance_dashboard'
    ],
    company: 'PonyXpress HQ',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z'
  }
};

class UserService {
  private currentUser: User | null = null;

  constructor() {
    this.loadCurrentUser();
  }

  private async loadCurrentUser(): Promise<void> {
    try {
      const userData = await AsyncStorage.getItem('currentUser');
      if (userData) {
        this.currentUser = JSON.parse(userData);
      }
    } catch (error) {
      console.error('Error loading current user:', error);
    }
  }

  async authenticateUser(email: string, password: string): Promise<User | null> {
    // In a real app, this would validate against a secure backend
    const user = mockUsers[email.toLowerCase()];
    
    if (user && user.isActive) {
      // Update last login
      user.lastLogin = new Date().toISOString();
      
      // Set as current user
      await this.setCurrentUser(user);
      return user;
    }
    
    return null;
  }

  async setCurrentUser(user: User): Promise<void> {
    this.currentUser = user;
    await AsyncStorage.setItem('currentUser', JSON.stringify(user));
  }

  async getCurrentUser(): Promise<User | null> {
    if (this.currentUser) {
      return this.currentUser;
    }

    try {
      const userData = await AsyncStorage.getItem('currentUser');
      if (userData) {
        this.currentUser = JSON.parse(userData);
        return this.currentUser;
      }
    } catch (error) {
      console.error('Error loading current user:', error);
    }

    return null;
  }

  async clearCurrentUser(): Promise<void> {
    this.currentUser = null;
    await AsyncStorage.removeItem('currentUser');
  }

  // Permission checking methods
  hasPermission(permission: string): boolean {
    if (!this.currentUser) return false;
    
    // Master admin and developer admin have all permissions
    if (this.currentUser.permissions.includes('*')) return true;
    
    return this.currentUser.permissions.includes(permission);
  }

  hasAnyPermission(permissions: string[]): boolean {
    if (!this.currentUser) return false;
    
    // Master admin and developer admin have all permissions
    if (this.currentUser.permissions.includes('*')) return true;
    
    return permissions.some(permission => this.currentUser!.permissions.includes(permission));
  }

  hasRole(role: string): boolean {
    if (!this.currentUser) return false;
    return this.currentUser.role === role;
  }

  hasAnyRole(roles: string[]): boolean {
    if (!this.currentUser) return false;
    return roles.includes(this.currentUser.role);
  }

  isSystemAdmin(): boolean {
    if (!this.currentUser) return false;
    return this.currentUser.systemLevel === true;
  }

  canCreateAdmins(): boolean {
    if (!this.currentUser) return false;
    return this.currentUser.canCreateAdmins === true;
  }

  canModifyPermissions(): boolean {
    if (!this.currentUser) return false;
    return this.currentUser.canModifyPermissions === true;
  }

  canAccessAllCompanies(): boolean {
    if (!this.currentUser) return false;
    return this.currentUser.canAccessAllCompanies === true;
  }

  isDeveloper(): boolean {
    if (!this.currentUser) return false;
    return this.currentUser.isDeveloper === true;
  }

  // User management methods (for admins)
  async getAllUsers(): Promise<User[]> {
    if (!this.canAccessAllCompanies() && !this.canModifyPermissions()) {
      throw new Error('Insufficient permissions to access all users');
    }
    
    return Object.values(mockUsers);
  }

  async getUsersByCompany(company: string): Promise<User[]> {
    if (!this.currentUser) return [];
    
    // System admins can access all companies
    if (this.canAccessAllCompanies()) {
      return Object.values(mockUsers).filter(user => user.company === company);
    }
    
    // Regular users can only see users from their own company
    if (this.currentUser.company === company) {
      return Object.values(mockUsers).filter(user => user.company === company);
    }
    
    return [];
  }

  async createUser(userData: Omit<User, 'id' | 'createdAt'>): Promise<User | null> {
    if (!this.canCreateAdmins() && !this.canModifyPermissions()) {
      throw new Error('Insufficient permissions to create users');
    }
    
    const newUser: User = {
      ...userData,
      id: 'user-' + Date.now(),
      createdAt: new Date().toISOString(),
      isActive: true
    };
    
    // Add to mock database
    mockUsers[newUser.email.toLowerCase()] = newUser;
    
    return newUser;
  }

  async updateUser(userId: string, updates: Partial<User>): Promise<User | null> {
    if (!this.canModifyPermissions()) {
      throw new Error('Insufficient permissions to update users');
    }
    
    const user = Object.values(mockUsers).find(u => u.id === userId);
    if (!user) return null;
    
    // Update user data
    Object.assign(user, updates);
    
    return user;
  }

  async deactivateUser(userId: string): Promise<boolean> {
    if (!this.canModifyPermissions()) {
      throw new Error('Insufficient permissions to deactivate users');
    }
    
    const user = Object.values(mockUsers).find(u => u.id === userId);
    if (!user) return false;
    
    user.isActive = false;
    return true;
  }

  // Get role display name
  getRoleDisplayName(role?: string): string {
    const targetRole = role || this.currentUser?.role;
    if (!targetRole) return 'Unknown';
    
    const roleNames: { [key: string]: string } = {
      'master_admin': 'Master Administrator',
      'developer_admin': 'Developer Administrator',
      'ceo': 'Chief Executive Officer',
      'cto': 'Chief Technology Officer', 
      'coo': 'Chief Operations Officer',
      'manager': 'Operations Manager',
      'admin': 'Administrator',
      'driver': 'Driver',
      'customer_service': 'Customer Service Representative',
      'warehouse_supervisor': 'Warehouse Supervisor',
      'fleet_manager': 'Fleet Manager',
      'dispatcher': 'Dispatcher',
      'supervisor': 'Supervisor'
    };

    return roleNames[targetRole] || targetRole.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  // Get available test credentials for login screen
  getTestCredentials(): Array<{ email: string; password: string; role: string; name: string }> {
    return [
      { email: 'master@ponyxpress.com', password: 'master123', role: 'Master Admin', name: 'Master Administrator' },
      { email: 'dev@ponyxpress.com', password: 'dev123', role: 'Developer Admin', name: 'Developer Administrator' },
      { email: 'ceo@ponyxpress.com', password: 'ceo123', role: 'CEO', name: 'John CEO' },
      { email: 'manager@ponyxpress.com', password: 'manager123', role: 'Manager', name: 'Jane Manager' },
      { email: 'driver@ponyxpress.com', password: 'driver123', role: 'Driver', name: 'Mike Driver' },
      { email: 'admin@ponyxpress.com', password: 'admin123', role: 'IT Admin', name: 'Sarah Admin' },
      { email: 'support@ponyxpress.com', password: 'support123', role: 'Support', name: 'Lisa Support' },
      { email: 'warehouse@ponyxpress.com', password: 'warehouse123', role: 'Warehouse', name: 'Tom Warehouse' },
      { email: 'fleet@ponyxpress.com', password: 'fleet123', role: 'Fleet Manager', name: 'Carlos Fleet' }
    ];
  }
}

export const userService = new UserService();
export default UserService;
