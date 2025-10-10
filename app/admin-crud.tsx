import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme, useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface CRUDEntity {
  id: string;
  type: 'user' | 'role' | 'permission' | 'business' | 'department' | 'vehicle' | 'route' | 'package';
  name: string;
  description?: string;
  status: 'active' | 'inactive' | 'pending';
  createdAt: string;
  updatedAt: string;
  metadata: Record<string, any>;
}

interface BusinessConfig {
  id: string;
  name: string;
  displayName: string;
  description: string;
  color: string;
  logo: string;
  domain: string;
  departments: string[];
  roles: string[];
  features: string[];
  workflows: Record<string, any>;
}

export default function AdminCRUDScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [selectedEntity, setSelectedEntity] = useState<'user' | 'role' | 'permission' | 'business' | 'department' | 'vehicle' | 'route' | 'package'>('user');
  const [entities, setEntities] = useState<CRUDEntity[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingEntity, setEditingEntity] = useState<CRUDEntity | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    status: 'active' as 'active' | 'inactive' | 'pending',
    metadata: {} as Record<string, any>
  });

  useEffect(() => {
    checkAccess();
    loadEntities();
  }, [selectedEntity]);

  const checkAccess = async () => {
    const currentUser = await permissionService.getCurrentUser();
    if (!currentUser) {
      Alert.alert('Access Denied', 'Please log in to continue');
      router.replace('/login');
      return;
    }

    if (!permissionService.hasAnyPermission(['admin', 'super_admin', 'system_config', 'user_management'])) {
      Alert.alert('Access Denied', 'You do not have admin privileges');
      router.back();
      return;
    }
  };

  const loadEntities = async () => {
    setLoading(true);
    try {
      const stored = await AsyncStorage.getItem(`crud_${selectedEntity}`);
      if (stored) {
        setEntities(JSON.parse(stored));
      } else {
        // Load mock data based on entity type
        setEntities(getMockData(selectedEntity));
      }
    } catch (error) {
      console.error('Error loading entities:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMockData = (entityType: string): CRUDEntity[] => {
    const baseData = {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    switch (entityType) {
      case 'user':
        return [
          {
            id: '1',
            type: 'user',
            name: 'John Driver',
            description: 'Senior delivery driver',
            status: 'active',
            metadata: { email: 'john@ponyxpress.com', role: 'driver', department: 'operations' },
            ...baseData
          },
          {
            id: '2',
            type: 'user',
            name: 'Sarah Manager',
            description: 'Operations manager',
            status: 'active',
            metadata: { email: 'sarah@ponyxpress.com', role: 'operations_manager', department: 'management' },
            ...baseData
          }
        ];
      case 'business':
        return [
          {
            id: '1',
            type: 'business',
            name: 'USPS PonyXpress',
            description: 'United States Postal Service delivery platform',
            status: 'active',
            metadata: { domain: 'ponyxpress.com', color: '#003F87', logo: '🐎' },
            ...baseData
          },
          {
            id: '2',
            type: 'business',
            name: 'FedEx Express',
            description: 'Federal Express delivery services',
            status: 'active',
            metadata: { domain: 'fedex.com', color: '#4B0082', logo: '📦' },
            ...baseData
          }
        ];
      case 'department':
        return [
          {
            id: '1',
            type: 'department',
            name: 'Operations',
            description: 'Daily delivery operations and logistics',
            status: 'active',
            metadata: { manager: 'Sarah Manager', employeeCount: 45 },
            ...baseData
          },
          {
            id: '2',
            type: 'department',
            name: 'Security',
            description: 'Security monitoring and access control',
            status: 'active',
            metadata: { manager: 'Mike Security', employeeCount: 8 },
            ...baseData
          }
        ];
      default:
        return [];
    }
  };

  const saveEntities = async (newEntities: CRUDEntity[]) => {
    try {
      await AsyncStorage.setItem(`crud_${selectedEntity}`, JSON.stringify(newEntities));
      setEntities(newEntities);
    } catch (error) {
      console.error('Error saving entities:', error);
      Alert.alert('Error', 'Failed to save changes');
    }
  };

  const handleCreate = () => {
    setEditingEntity(null);
    setFormData({
      name: '',
      description: '',
      status: 'active',
      metadata: {}
    });
    setShowModal(true);
  };

  const handleEdit = (entity: CRUDEntity) => {
    setEditingEntity(entity);
    setFormData({
      name: entity.name,
      description: entity.description || '',
      status: entity.status,
      metadata: entity.metadata
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Name is required');
      return;
    }

    const now = new Date().toISOString();
    const newEntity: CRUDEntity = {
      id: editingEntity?.id || Date.now().toString(),
      type: selectedEntity,
      name: formData.name,
      description: formData.description,
      status: formData.status,
      createdAt: editingEntity?.createdAt || now,
      updatedAt: now,
      metadata: formData.metadata
    };

    let updatedEntities;
    if (editingEntity) {
      updatedEntities = entities.map(e => e.id === editingEntity.id ? newEntity : e);
    } else {
      updatedEntities = [...entities, newEntity];
    }

    await saveEntities(updatedEntities);
    setShowModal(false);
    Alert.alert('Success', `${selectedEntity} ${editingEntity ? 'updated' : 'created'} successfully`);
  };

  const handleDelete = (entity: CRUDEntity) => {
    Alert.alert(
      'Confirm Delete',
      `Are you sure you want to delete "${entity.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const updatedEntities = entities.filter(e => e.id !== entity.id);
            await saveEntities(updatedEntities);
            Alert.alert('Success', `${selectedEntity} deleted successfully`);
          }
        }
      ]
    );
  };

  const filteredEntities = entities.filter(entity =>
    entity.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    entity.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderEntityTabs = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabContainer}>
      {['user', 'role', 'permission', 'business', 'department', 'vehicle', 'route', 'package'].map((type) => (
        <TouchableOpacity
          key={type}
          style={[styles.tab, selectedEntity === type && styles.activeTab]}
          onPress={() => setSelectedEntity(type as any)}
        >
          <Text style={[styles.tabText, selectedEntity === type && styles.activeTabText]}>
            {type.charAt(0).toUpperCase() + type.slice(1)}s
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderEntityCard = (entity: CRUDEntity) => (
    <View key={entity.id} style={styles.entityCard}>
      <View style={styles.entityHeader}>
        <View style={styles.entityInfo}>
          <Text style={styles.entityName}>{entity.name}</Text>
          {entity.description && (
            <Text style={styles.entityDescription}>{entity.description}</Text>
          )}
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(entity.status) }]}>
          <Text style={styles.statusText}>{entity.status.toUpperCase()}</Text>
        </View>
      </View>
      
      <View style={styles.entityActions}>
        <TouchableOpacity style={styles.actionButton} onPress={() => handleEdit(entity)}>
          <Ionicons name="pencil" size={16} color={theme.colors.primary[500]} />
          <Text style={styles.actionButtonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={() => handleDelete(entity)}>
          <Ionicons name="trash" size={16} color={theme.colors.status.error} />
          <Text style={[styles.actionButtonText, { color: theme.colors.status.error }]}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return theme.colors.status.success;
      case 'inactive': return theme.colors.text.tertiary;
      case 'pending': return theme.colors.status.warning;
      default: return theme.colors.text.secondary;
    }
  };

  const renderModal = () => (
    <Modal visible={showModal} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>
            {editingEntity ? 'Edit' : 'Create'} {selectedEntity}
          </Text>
          
          <TextInput
            style={styles.input}
            placeholder="Name"
            value={formData.name}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
          />
          
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Description"
            value={formData.description}
            onChangeText={(text) => setFormData({ ...formData, description: text })}
            multiline
            numberOfLines={3}
          />
          
          <View style={styles.statusContainer}>
            <Text style={styles.statusLabel}>Status:</Text>
            <View style={styles.statusOptions}>
              {['active', 'inactive', 'pending'].map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.statusOption,
                    formData.status === status && styles.selectedStatus
                  ]}
                  onPress={() => setFormData({ ...formData, status: status as any })}
                >
                  <Text style={[
                    styles.statusOptionText,
                    formData.status === status && styles.selectedStatusText
                  ]}>
                    {status}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          
          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.cancelButton} onPress={() => setShowModal(false)}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Admin CRUD Management</Text>
        <TouchableOpacity style={styles.createButton} onPress={handleCreate}>
          <Ionicons name="add" size={20} color="white" />
          <Text style={styles.createButtonText}>Create</Text>
        </TouchableOpacity>
      </View>

      {renderEntityTabs()}

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={theme.colors.text.secondary} />
        <TextInput
          style={styles.searchInput}
          placeholder={`Search ${selectedEntity}s...`}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <ScrollView style={styles.content}>
        {loading ? (
          <Text style={styles.loadingText}>Loading...</Text>
        ) : filteredEntities.length === 0 ? (
          <Text style={styles.emptyText}>No {selectedEntity}s found</Text>
        ) : (
          filteredEntities.map(renderEntityCard)
        )}
      </ScrollView>

      {renderModal()}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  createButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  createButtonText: {
    color: 'white',
    marginLeft: 4,
    fontWeight: '600',
  },
  tabContainer: {
    backgroundColor: theme.colors.background.card,
    paddingVertical: 12,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 20,
    backgroundColor: theme.colors.background.secondary,
  },
  activeTab: {
    backgroundColor: theme.colors.primary[500],
  },
  tabText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  activeTabText: {
    color: 'white',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.card,
    margin: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: theme.colors.text.primary,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  loadingText: {
    textAlign: 'center',
    color: theme.colors.text.secondary,
    marginTop: 50,
  },
  emptyText: {
    textAlign: 'center',
    color: theme.colors.text.secondary,
    marginTop: 50,
  },
  entityCard: {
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
  entityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  entityInfo: {
    flex: 1,
  },
  entityName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  entityDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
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
  entityActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginLeft: 8,
    borderRadius: 6,
    backgroundColor: theme.colors.background.secondary,
  },
  actionButtonText: {
    fontSize: 12,
    marginLeft: 4,
    color: theme.colors.primary[500],
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: theme.colors.background.modal,
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: theme.colors.text.primary,
    backgroundColor: theme.colors.background.secondary,
    marginBottom: 12,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  statusContainer: {
    marginBottom: 20,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  statusOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusOption: {
    flex: 1,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 6,
    backgroundColor: theme.colors.background.secondary,
    alignItems: 'center',
  },
  selectedStatus: {
    backgroundColor: theme.colors.primary[500],
  },
  statusOptionText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  selectedStatusText: {
    color: 'white',
    fontWeight: '600',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    marginRight: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: theme.colors.text.primary,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 12,
    marginLeft: 8,
    borderRadius: 8,
    backgroundColor: theme.colors.button.primary,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontWeight: '600',
  },
});
