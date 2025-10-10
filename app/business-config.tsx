import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Switch,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme, useThemedStyles } from '@/providers/ThemeProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface BusinessConfig {
  id: string;
  name: string;
  displayName: string;
  description: string;
  color: string;
  logo: string;
  domain: string;
  departments: Department[];
  roles: Role[];
  features: Feature[];
  workflows: Workflow[];
  settings: BusinessSettings;
}

interface Department {
  id: string;
  name: string;
  description: string;
  manager?: string;
  features: string[];
}

interface Role {
  id: string;
  name: string;
  displayName: string;
  department: string;
  permissions: string[];
  level: 'executive' | 'management' | 'supervisor' | 'specialist' | 'worker' | 'officer';
}

interface Feature {
  id: string;
  name: string;
  description: string;
  category: 'core' | 'advanced' | 'premium' | 'custom';
  departments: string[];
  roles: string[];
  enabled: boolean;
}

interface Workflow {
  id: string;
  name: string;
  description: string;
  steps: WorkflowStep[];
  triggers: string[];
  departments: string[];
}

interface WorkflowStep {
  id: string;
  name: string;
  type: 'action' | 'approval' | 'notification' | 'condition';
  config: Record<string, any>;
}

interface BusinessSettings {
  timezone: string;
  currency: string;
  language: string;
  dateFormat: string;
  workingHours: {
    start: string;
    end: string;
    days: string[];
  };
  notifications: {
    email: boolean;
    sms: boolean;
    push: boolean;
  };
}

export default function BusinessConfigScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [businesses, setBusinesses] = useState<BusinessConfig[]>([]);
  const [selectedBusiness, setSelectedBusiness] = useState<BusinessConfig | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'departments' | 'roles' | 'features' | 'workflows'>('overview');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadBusinesses();
  }, []);

  const loadBusinesses = async () => {
    setLoading(true);
    try {
      const stored = await AsyncStorage.getItem('business_configs');
      if (stored) {
        setBusinesses(JSON.parse(stored));
      } else {
        // Load default businesses
        const defaultBusinesses = getDefaultBusinesses();
        setBusinesses(defaultBusinesses);
        await AsyncStorage.setItem('business_configs', JSON.stringify(defaultBusinesses));
      }
    } catch (error) {
      console.error('Error loading businesses:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDefaultBusinesses = (): BusinessConfig[] => [
    {
      id: 'usps',
      name: 'usps',
      displayName: 'FairFlow Logistics',
      description: 'Advanced logistics and delivery management platform',
      color: '#003F87',
      logo: '🐎',
      domain: 'fairflow.com',
      departments: [
        {
          id: 'operations',
          name: 'Operations',
          description: 'Daily delivery operations and logistics',
          features: ['package_management', 'route_optimization', 'delivery_tracking']
        },
        {
          id: 'management',
          name: 'Management',
          description: 'Strategic planning and oversight',
          features: ['analytics', 'team_management', 'performance_monitoring']
        },
        {
          id: 'security',
          name: 'Security',
          description: 'Security monitoring and compliance',
          features: ['access_control', 'audit_logs', 'compliance_tracking']
        }
      ],
      roles: [
        {
          id: 'ceo',
          name: 'ceo',
          displayName: 'Chief Executive Officer',
          department: 'management',
          permissions: ['all'],
          level: 'executive'
        },
        {
          id: 'operations_manager',
          name: 'operations_manager',
          displayName: 'Operations Manager',
          department: 'operations',
          permissions: ['operations', 'team_management', 'analytics'],
          level: 'management'
        },
        {
          id: 'driver',
          name: 'driver',
          displayName: 'Delivery Driver',
          department: 'operations',
          permissions: ['packages', 'routes', 'deliveries'],
          level: 'worker'
        }
      ],
      features: [
        {
          id: 'package_management',
          name: 'Package Management',
          description: 'Track and manage package deliveries',
          category: 'core',
          departments: ['operations'],
          roles: ['driver', 'operations_manager'],
          enabled: true
        },
        {
          id: 'route_optimization',
          name: 'Route Optimization',
          description: 'AI-powered route planning',
          category: 'advanced',
          departments: ['operations'],
          roles: ['operations_manager', 'driver'],
          enabled: true
        },
        {
          id: 'analytics',
          name: 'Advanced Analytics',
          description: 'Business intelligence and reporting',
          category: 'premium',
          departments: ['management'],
          roles: ['ceo', 'operations_manager'],
          enabled: true
        }
      ],
      workflows: [
        {
          id: 'delivery_workflow',
          name: 'Standard Delivery Workflow',
          description: 'Complete package delivery process',
          steps: [
            { id: '1', name: 'Package Scan', type: 'action', config: { required: true } },
            { id: '2', name: 'Route Assignment', type: 'action', config: { automatic: true } },
            { id: '3', name: 'Delivery Confirmation', type: 'action', config: { signature: true } }
          ],
          triggers: ['package_received'],
          departments: ['operations']
        }
      ],
      settings: {
        timezone: 'America/New_York',
        currency: 'USD',
        language: 'en',
        dateFormat: 'MM/DD/YYYY',
        workingHours: {
          start: '08:00',
          end: '18:00',
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
        },
        notifications: {
          email: true,
          sms: true,
          push: true
        }
      }
    }
  ];

  const saveBusinesses = async (newBusinesses: BusinessConfig[]) => {
    try {
      await AsyncStorage.setItem('business_configs', JSON.stringify(newBusinesses));
      setBusinesses(newBusinesses);
    } catch (error) {
      console.error('Error saving businesses:', error);
      Alert.alert('Error', 'Failed to save business configuration');
    }
  };

  const createNewBusiness = () => {
    const newBusiness: BusinessConfig = {
      id: `business_${Date.now()}`,
      name: '',
      displayName: '',
      description: '',
      color: '#007AFF',
      logo: '🏢',
      domain: '',
      departments: [],
      roles: [],
      features: [],
      workflows: [],
      settings: {
        timezone: 'America/New_York',
        currency: 'USD',
        language: 'en',
        dateFormat: 'MM/DD/YYYY',
        workingHours: {
          start: '09:00',
          end: '17:00',
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
        },
        notifications: {
          email: true,
          sms: false,
          push: true
        }
      }
    };
    setSelectedBusiness(newBusiness);
    setShowModal(true);
  };

  const renderBusinessCard = (business: BusinessConfig) => (
    <TouchableOpacity
      key={business.id}
      style={styles.businessCard}
      onPress={() => {
        setSelectedBusiness(business);
        setShowModal(true);
      }}
    >
      <View style={styles.businessHeader}>
        <View style={[styles.businessLogo, { backgroundColor: business.color }]}>
          <Text style={styles.businessLogoText}>{business.logo}</Text>
        </View>
        <View style={styles.businessInfo}>
          <Text style={styles.businessName}>{business.displayName}</Text>
          <Text style={styles.businessDescription}>{business.description}</Text>
          <Text style={styles.businessDomain}>{business.domain}</Text>
        </View>
      </View>
      <View style={styles.businessStats}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{business.departments.length}</Text>
          <Text style={styles.statLabel}>Departments</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{business.roles.length}</Text>
          <Text style={styles.statLabel}>Roles</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{business.features.filter(f => f.enabled).length}</Text>
          <Text style={styles.statLabel}>Features</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderConfigModal = () => {
    if (!selectedBusiness) return null;

    return (
      <Modal visible={showModal} animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowModal(false)}>
              <Ionicons name="close" size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {selectedBusiness.name ? 'Edit Business' : 'New Business'}
            </Text>
            <TouchableOpacity onPress={() => saveBusiness()}>
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.tabContainer}>
            {['overview', 'departments', 'roles', 'features', 'workflows'].map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[styles.tab, activeTab === tab && styles.activeTab]}
                onPress={() => setActiveTab(tab as any)}
              >
                <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView style={styles.modalContent}>
            {renderTabContent()}
          </ScrollView>
        </View>
      </Modal>
    );
  };

  const renderTabContent = () => {
    if (!selectedBusiness) return null;

    switch (activeTab) {
      case 'overview':
        return renderOverviewTab();
      case 'departments':
        return renderDepartmentsTab();
      case 'roles':
        return renderRolesTab();
      case 'features':
        return renderFeaturesTab();
      case 'workflows':
        return renderWorkflowsTab();
      default:
        return null;
    }
  };

  const renderOverviewTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Basic Information</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Business Name</Text>
        <TextInput
          style={styles.input}
          value={selectedBusiness?.displayName || ''}
          onChangeText={(text) => updateBusiness({ displayName: text })}
          placeholder="Enter business name"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={selectedBusiness?.description || ''}
          onChangeText={(text) => updateBusiness({ description: text })}
          placeholder="Enter business description"
          multiline
          numberOfLines={3}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Domain</Text>
        <TextInput
          style={styles.input}
          value={selectedBusiness?.domain || ''}
          onChangeText={(text) => updateBusiness({ domain: text })}
          placeholder="company.com"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Brand Color</Text>
        <TextInput
          style={styles.input}
          value={selectedBusiness?.color || ''}
          onChangeText={(text) => updateBusiness({ color: text })}
          placeholder="#007AFF"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Logo Emoji</Text>
        <TextInput
          style={styles.input}
          value={selectedBusiness?.logo || ''}
          onChangeText={(text) => updateBusiness({ logo: text })}
          placeholder="🏢"
        />
      </View>
    </View>
  );

  const renderDepartmentsTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Departments</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => addDepartment()}>
          <Ionicons name="add" size={20} color="white" />
        </TouchableOpacity>
      </View>
      
      {selectedBusiness?.departments.map((dept, index) => (
        <View key={dept.id} style={styles.itemCard}>
          <Text style={styles.itemName}>{dept.name}</Text>
          <Text style={styles.itemDescription}>{dept.description}</Text>
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => removeDepartment(index)}
          >
            <Ionicons name="trash" size={16} color={theme.colors.status.error} />
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );

  const renderRolesTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Roles</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => addRole()}>
          <Ionicons name="add" size={20} color="white" />
        </TouchableOpacity>
      </View>
      
      {selectedBusiness?.roles.map((role, index) => (
        <View key={role.id} style={styles.itemCard}>
          <Text style={styles.itemName}>{role.displayName}</Text>
          <Text style={styles.itemDescription}>Department: {role.department}</Text>
          <Text style={styles.itemDescription}>Level: {role.level}</Text>
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => removeRole(index)}
          >
            <Ionicons name="trash" size={16} color={theme.colors.status.error} />
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );

  const renderFeaturesTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Features</Text>
      
      {selectedBusiness?.features.map((feature, index) => (
        <View key={feature.id} style={styles.featureCard}>
          <View style={styles.featureInfo}>
            <Text style={styles.featureName}>{feature.name}</Text>
            <Text style={styles.featureDescription}>{feature.description}</Text>
            <Text style={styles.featureCategory}>Category: {feature.category}</Text>
          </View>
          <Switch
            value={feature.enabled}
            onValueChange={(value) => toggleFeature(index, value)}
            trackColor={{ 
              false: theme.colors.gray[300], 
              true: theme.colors.primary[200] 
            }}
            thumbColor={feature.enabled ? theme.colors.primary[500] : theme.colors.gray[50]}
          />
        </View>
      ))}
    </View>
  );

  const renderWorkflowsTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Workflows</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => addWorkflow()}>
          <Ionicons name="add" size={20} color="white" />
        </TouchableOpacity>
      </View>
      
      {selectedBusiness?.workflows.map((workflow, index) => (
        <View key={workflow.id} style={styles.itemCard}>
          <Text style={styles.itemName}>{workflow.name}</Text>
          <Text style={styles.itemDescription}>{workflow.description}</Text>
          <Text style={styles.itemDescription}>Steps: {workflow.steps.length}</Text>
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => removeWorkflow(index)}
          >
            <Ionicons name="trash" size={16} color={theme.colors.status.error} />
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );

  const updateBusiness = (updates: Partial<BusinessConfig>) => {
    if (selectedBusiness) {
      setSelectedBusiness({ ...selectedBusiness, ...updates });
    }
  };

  const saveBusiness = async () => {
    if (!selectedBusiness) return;

    if (!selectedBusiness.displayName || !selectedBusiness.domain) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const updatedBusinesses = selectedBusiness.name
      ? businesses.map(b => b.id === selectedBusiness.id ? selectedBusiness : b)
      : [...businesses, { ...selectedBusiness, name: selectedBusiness.domain.split('.')[0] }];

    await saveBusinesses(updatedBusinesses);
    setShowModal(false);
    Alert.alert('Success', 'Business configuration saved successfully');
  };

  const addDepartment = () => {
    if (!selectedBusiness) return;
    
    const newDept: Department = {
      id: `dept_${Date.now()}`,
      name: 'New Department',
      description: 'Department description',
      features: []
    };
    
    updateBusiness({
      departments: [...selectedBusiness.departments, newDept]
    });
  };

  const removeDepartment = (index: number) => {
    if (!selectedBusiness) return;
    
    const departments = [...selectedBusiness.departments];
    departments.splice(index, 1);
    updateBusiness({ departments });
  };

  const addRole = () => {
    if (!selectedBusiness) return;
    
    const newRole: Role = {
      id: `role_${Date.now()}`,
      name: 'new_role',
      displayName: 'New Role',
      department: selectedBusiness.departments[0]?.name || 'operations',
      permissions: [],
      level: 'worker'
    };
    
    updateBusiness({
      roles: [...selectedBusiness.roles, newRole]
    });
  };

  const removeRole = (index: number) => {
    if (!selectedBusiness) return;
    
    const roles = [...selectedBusiness.roles];
    roles.splice(index, 1);
    updateBusiness({ roles });
  };

  const toggleFeature = (index: number, enabled: boolean) => {
    if (!selectedBusiness) return;
    
    const features = [...selectedBusiness.features];
    features[index] = { ...features[index], enabled };
    updateBusiness({ features });
  };

  const addWorkflow = () => {
    if (!selectedBusiness) return;
    
    const newWorkflow: Workflow = {
      id: `workflow_${Date.now()}`,
      name: 'New Workflow',
      description: 'Workflow description',
      steps: [],
      triggers: [],
      departments: []
    };
    
    updateBusiness({
      workflows: [...selectedBusiness.workflows, newWorkflow]
    });
  };

  const removeWorkflow = (index: number) => {
    if (!selectedBusiness) return;
    
    const workflows = [...selectedBusiness.workflows];
    workflows.splice(index, 1);
    updateBusiness({ workflows });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Business Configuration</Text>
        <TouchableOpacity style={styles.createButton} onPress={createNewBusiness}>
          <Ionicons name="add" size={20} color="white" />
          <Text style={styles.createButtonText}>New Business</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {loading ? (
          <Text style={styles.loadingText}>Loading businesses...</Text>
        ) : (
          businesses.map(renderBusinessCard)
        )}
      </ScrollView>

      {renderConfigModal()}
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
  content: {
    flex: 1,
    padding: 16,
  },
  loadingText: {
    textAlign: 'center',
    color: theme.colors.text.secondary,
    marginTop: 50,
  },
  businessCard: {
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  businessHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  businessLogo: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  businessLogoText: {
    fontSize: 24,
  },
  businessInfo: {
    flex: 1,
  },
  businessName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  businessDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 2,
  },
  businessDomain: {
    fontSize: 12,
    color: theme.colors.text.tertiary,
  },
  businessStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.secondary,
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: theme.colors.primary[500],
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  saveText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.card,
    paddingVertical: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.primary[500],
  },
  tabText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  activeTabText: {
    color: theme.colors.primary[500],
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
  },
  tabContent: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  addButton: {
    backgroundColor: theme.colors.primary[500],
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    marginBottom: 8,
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
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  itemCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    flex: 1,
  },
  itemDescription: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    flex: 2,
  },
  removeButton: {
    padding: 8,
  },
  featureCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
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
    marginBottom: 2,
  },
  featureCategory: {
    fontSize: 12,
    color: theme.colors.text.tertiary,
  },
});
