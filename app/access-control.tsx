import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  userCount: number;
  isSystem: boolean;
}

interface Permission {
  id: string;
  name: string;
  description: string;
  category: string;
}

export default function AccessControlScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [selectedTab, setSelectedTab] = useState<'roles' | 'permissions'>('roles');
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
    loadRoles();
    loadPermissions();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadRoles = () => {
    // Mock data - replace with actual API call
    setRoles([
      {
        id: '1',
        name: 'Super Admin',
        description: 'Full system access with all permissions',
        permissions: ['all'],
        userCount: 2,
        isSystem: true
      },
      {
        id: '2',
        name: 'Operations Manager',
        description: 'Manage daily operations and team coordination',
        permissions: ['operations', 'team_management', 'reporting'],
        userCount: 5,
        isSystem: false
      },
      {
        id: '3',
        name: 'Driver',
        description: 'Basic driver access for mobile app',
        permissions: ['driver_app', 'package_scanning', 'delivery_updates'],
        userCount: 45,
        isSystem: false
      },
      {
        id: '4',
        name: 'Customer Service',
        description: 'Handle customer inquiries and support',
        permissions: ['customer_support', 'order_tracking', 'basic_reporting'],
        userCount: 12,
        isSystem: false
      }
    ]);
  };

  const loadPermissions = () => {
    // Mock data - replace with actual API call
    setPermissions([
      { id: '1', name: 'all', description: 'Full system access', category: 'System' },
      { id: '2', name: 'operations', description: 'Operations management', category: 'Operations' },
      { id: '3', name: 'team_management', description: 'Manage team members', category: 'Management' },
      { id: '4', name: 'reporting', description: 'View and generate reports', category: 'Analytics' },
      { id: '5', name: 'driver_app', description: 'Access driver mobile app', category: 'Mobile' },
      { id: '6', name: 'package_scanning', description: 'Scan packages', category: 'Operations' },
      { id: '7', name: 'delivery_updates', description: 'Update delivery status', category: 'Operations' },
      { id: '8', name: 'customer_support', description: 'Customer service tools', category: 'Support' },
      { id: '9', name: 'order_tracking', description: 'Track customer orders', category: 'Support' },
      { id: '10', name: 'basic_reporting', description: 'Basic reports access', category: 'Analytics' },
      { id: '11', name: 'user_management', description: 'Manage system users', category: 'Administration' },
      { id: '12', name: 'security', description: 'Security settings access', category: 'Security' },
      { id: '13', name: 'access_control', description: 'Role and permission management', category: 'Security' }
    ]);
    setLoading(false);
  };

  const handleCreateRole = () => {
    setEditingRole(null);
    setShowRoleModal(true);
  };

  const handleEditRole = (role: Role) => {
    if (role.isSystem) {
      Alert.alert('Cannot Edit', 'System roles cannot be modified.');
      return;
    }
    setEditingRole(role);
    setShowRoleModal(true);
  };

  const handleDeleteRole = (role: Role) => {
    if (role.isSystem) {
      Alert.alert('Cannot Delete', 'System roles cannot be deleted.');
      return;
    }
    
    Alert.alert(
      'Delete Role',
      `Are you sure you want to delete the "${role.name}" role? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => {
          setRoles(roles.filter(r => r.id !== role.id));
          Alert.alert('Success', 'Role deleted successfully.');
        }}
      ]
    );
  };

  const getPermissionsByCategory = () => {
    const categories: { [key: string]: Permission[] } = {};
    permissions.forEach(permission => {
      if (!categories[permission.category]) {
        categories[permission.category] = [];
      }
      categories[permission.category].push(permission);
    });
    return categories;
  };

  if (!permissionService.hasPermission('access_control') && !permissionService.hasPermission('user_management')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="lock-closed-outline" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Access Denied</Text>
          <Text style={styles.accessDeniedSubtext}>
            You don't have permission to access role and permission management.
          </Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Access Control</Text>
        {selectedTab === 'roles' && (
          <TouchableOpacity onPress={handleCreateRole} style={styles.addButton}>
            <Ionicons name="add" size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Add Role</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'roles' && styles.activeTab]}
          onPress={() => setSelectedTab('roles')}
        >
          <Text style={[styles.tabText, selectedTab === 'roles' && styles.activeTabText]}>
            Roles
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'permissions' && styles.activeTab]}
          onPress={() => setSelectedTab('permissions')}
        >
          <Text style={[styles.tabText, selectedTab === 'permissions' && styles.activeTabText]}>
            Permissions
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {selectedTab === 'roles' ? (
          // Roles Tab
          <View>
            {roles.map((role) => (
              <View key={role.id} style={styles.roleItem}>
                <View style={styles.roleHeader}>
                  <View style={styles.roleInfo}>
                    <Text style={styles.roleName}>{role.name}</Text>
                    {role.isSystem && (
                      <View style={styles.systemBadge}>
                        <Text style={styles.systemBadgeText}>SYSTEM</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.roleActions}>
                    <TouchableOpacity
                      onPress={() => handleEditRole(role)}
                      style={styles.actionButton}
                    >
                      <Ionicons name="pencil" size={16} color="#007AFF" />
                    </TouchableOpacity>
                    {!role.isSystem && (
                      <TouchableOpacity
                        onPress={() => handleDeleteRole(role)}
                        style={styles.actionButton}
                      >
                        <Ionicons name="trash" size={16} color="#EF4444" />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
                <Text style={styles.roleDescription}>{role.description}</Text>
                <View style={styles.roleStats}>
                  <Text style={styles.roleStat}>{role.userCount} users</Text>
                  <Text style={styles.roleStat}>{role.permissions.length} permissions</Text>
                </View>
                <View style={styles.permissionsList}>
                  {role.permissions.slice(0, 3).map((permission, index) => (
                    <View key={index} style={styles.permissionTag}>
                      <Text style={styles.permissionTagText}>{permission}</Text>
                    </View>
                  ))}
                  {role.permissions.length > 3 && (
                    <Text style={styles.morePermissions}>
                      +{role.permissions.length - 3} more
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        ) : (
          // Permissions Tab
          <View>
            {Object.entries(getPermissionsByCategory()).map(([category, categoryPermissions]) => (
              <View key={category} style={styles.permissionCategory}>
                <Text style={styles.categoryTitle}>{category}</Text>
                {categoryPermissions.map((permission) => (
                  <View key={permission.id} style={styles.permissionItem}>
                    <View style={styles.permissionInfo}>
                      <Text style={styles.permissionName}>{permission.name}</Text>
                      <Text style={styles.permissionDescription}>{permission.description}</Text>
                    </View>
                  </View>
                ))}
              </View>
            ))}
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
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    margin: 20,
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: theme.colors.background.primary,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text.secondary,
  },
  activeTabText: {
    color: theme.colors.text.primary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  roleItem: {
    backgroundColor: theme.colors.background.secondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  roleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  roleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  roleName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginRight: 8,
  },
  systemBadge: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  systemBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  roleActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 4,
  },
  roleDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
  roleStats: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  roleStat: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginRight: 16,
  },
  permissionsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  permissionTag: {
    backgroundColor: '#007AFF20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 6,
    marginBottom: 4,
  },
  permissionTagText: {
    color: '#007AFF',
    fontSize: 12,
    fontWeight: '500',
  },
  morePermissions: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    alignSelf: 'center',
  },
  permissionCategory: {
    marginBottom: 24,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  permissionItem: {
    backgroundColor: theme.colors.background.secondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  permissionInfo: {
    flex: 1,
  },
  permissionName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  permissionDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  accessDeniedText: {
    fontSize: 24,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  accessDeniedSubtext: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
