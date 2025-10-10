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
import AsyncStorage from '@react-native-async-storage/async-storage';

interface WorkflowStep {
  id: string;
  name: string;
  type: 'action' | 'approval' | 'notification' | 'condition' | 'integration';
  description: string;
  icon: string;
  config: Record<string, any>;
  required: boolean;
  order: number;
}

interface BusinessFlow {
  id: string;
  name: string;
  description: string;
  businessType: string;
  steps: WorkflowStep[];
  triggers: string[];
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

interface StepTemplate {
  id: string;
  name: string;
  type: 'action' | 'approval' | 'notification' | 'condition' | 'integration';
  description: string;
  icon: string;
  category: 'pickup' | 'delivery' | 'verification' | 'communication' | 'payment' | 'custom';
  defaultConfig: Record<string, any>;
}

export default function FlowBuilderScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [flows, setFlows] = useState<BusinessFlow[]>([]);
  const [selectedFlow, setSelectedFlow] = useState<BusinessFlow | null>(null);
  const [showStepModal, setShowStepModal] = useState(false);
  const [showFlowModal, setShowFlowModal] = useState(false);
  const [editingStep, setEditingStep] = useState<WorkflowStep | null>(null);
  const [draggedStep, setDraggedStep] = useState<WorkflowStep | null>(null);

  const stepTemplates: StepTemplate[] = [
    {
      id: 'package_scan',
      name: 'Package Scan',
      type: 'action',
      description: 'Scan package barcode or QR code',
      icon: 'scan',
      category: 'pickup',
      defaultConfig: { required: true, barcodeType: 'any' }
    },
    {
      id: 'address_verification',
      name: 'Address Verification',
      type: 'action',
      description: 'Verify delivery address',
      icon: 'location',
      category: 'delivery',
      defaultConfig: { gpsRequired: true, tolerance: 100 }
    },
    {
      id: 'signature_capture',
      name: 'Signature Capture',
      type: 'action',
      description: 'Capture recipient signature',
      icon: 'create',
      category: 'verification',
      defaultConfig: { required: true, saveToCloud: true }
    },
    {
      id: 'photo_proof',
      name: 'Photo Proof',
      type: 'action',
      description: 'Take delivery photo',
      icon: 'camera',
      category: 'verification',
      defaultConfig: { required: false, maxPhotos: 3 }
    },
    {
      id: 'customer_notification',
      name: 'Customer Notification',
      type: 'notification',
      description: 'Send notification to customer',
      icon: 'notifications',
      category: 'communication',
      defaultConfig: { channels: ['sms', 'email'], template: 'delivery_update' }
    },
    {
      id: 'payment_collection',
      name: 'Payment Collection',
      type: 'action',
      description: 'Collect cash on delivery',
      icon: 'card',
      category: 'payment',
      defaultConfig: { methods: ['cash', 'card'], required: false }
    },
    {
      id: 'manager_approval',
      name: 'Manager Approval',
      type: 'approval',
      description: 'Require manager approval',
      icon: 'checkmark-circle',
      category: 'verification',
      defaultConfig: { roles: ['manager', 'supervisor'], timeout: 3600 }
    },
    {
      id: 'route_optimization',
      name: 'Route Optimization',
      type: 'action',
      description: 'Optimize delivery route',
      icon: 'map',
      category: 'delivery',
      defaultConfig: { algorithm: 'shortest_time', realTime: true }
    },
    {
      id: 'inventory_update',
      name: 'Inventory Update',
      type: 'integration',
      description: 'Update inventory system',
      icon: 'cube',
      category: 'pickup',
      defaultConfig: { endpoint: '', method: 'POST', realTime: true }
    },
    {
      id: 'condition_check',
      name: 'Condition Check',
      type: 'condition',
      description: 'Check package condition',
      icon: 'shield-checkmark',
      category: 'verification',
      defaultConfig: { criteria: ['damaged', 'wet', 'opened'], action: 'report' }
    }
  ];

  useEffect(() => {
    loadFlows();
  }, []);

  const loadFlows = async () => {
    try {
      const stored = await AsyncStorage.getItem('business_flows');
      if (stored) {
        setFlows(JSON.parse(stored));
      } else {
        // Load default flows
        const defaultFlows = getDefaultFlows();
        setFlows(defaultFlows);
        await AsyncStorage.setItem('business_flows', JSON.stringify(defaultFlows));
      }
    } catch (error) {
      console.error('Error loading flows:', error);
    }
  };

  const getDefaultFlows = (): BusinessFlow[] => [
    {
      id: 'standard_delivery',
      name: 'Standard Delivery Flow',
      description: 'Basic package pickup and delivery process',
      businessType: 'courier',
      steps: [
        {
          id: '1',
          name: 'Package Scan',
          type: 'action',
          description: 'Scan package at pickup',
          icon: 'scan',
          config: { required: true },
          required: true,
          order: 1
        },
        {
          id: '2',
          name: 'Route Optimization',
          type: 'action',
          description: 'Optimize delivery route',
          icon: 'map',
          config: { algorithm: 'shortest_time' },
          required: false,
          order: 2
        },
        {
          id: '3',
          name: 'Address Verification',
          type: 'action',
          description: 'Verify delivery address',
          icon: 'location',
          config: { gpsRequired: true },
          required: true,
          order: 3
        },
        {
          id: '4',
          name: 'Signature Capture',
          type: 'action',
          description: 'Get recipient signature',
          icon: 'create',
          config: { required: true },
          required: true,
          order: 4
        },
        {
          id: '5',
          name: 'Customer Notification',
          type: 'notification',
          description: 'Notify customer of delivery',
          icon: 'notifications',
          config: { channels: ['sms', 'email'] },
          required: false,
          order: 5
        }
      ],
      triggers: ['package_assigned'],
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  const saveFlows = async (newFlows: BusinessFlow[]) => {
    try {
      await AsyncStorage.setItem('business_flows', JSON.stringify(newFlows));
      setFlows(newFlows);
    } catch (error) {
      console.error('Error saving flows:', error);
      Alert.alert('Error', 'Failed to save workflow');
    }
  };

  const createNewFlow = () => {
    const newFlow: BusinessFlow = {
      id: `flow_${Date.now()}`,
      name: 'New Workflow',
      description: 'Custom business workflow',
      businessType: 'custom',
      steps: [],
      triggers: [],
      active: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setSelectedFlow(newFlow);
    setShowFlowModal(true);
  };

  const addStepToFlow = (template: StepTemplate) => {
    if (!selectedFlow) return;

    const newStep: WorkflowStep = {
      id: `step_${Date.now()}`,
      name: template.name,
      type: template.type,
      description: template.description,
      icon: template.icon,
      config: { ...template.defaultConfig },
      required: false,
      order: selectedFlow.steps.length + 1
    };

    const updatedFlow = {
      ...selectedFlow,
      steps: [...selectedFlow.steps, newStep],
      updatedAt: new Date().toISOString()
    };

    setSelectedFlow(updatedFlow);
    setShowStepModal(false);
  };

  const removeStepFromFlow = (stepId: string) => {
    if (!selectedFlow) return;

    Alert.alert(
      'Remove Step',
      'Are you sure you want to remove this step?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            const updatedFlow = {
              ...selectedFlow,
              steps: selectedFlow.steps.filter(step => step.id !== stepId),
              updatedAt: new Date().toISOString()
            };
            setSelectedFlow(updatedFlow);
          }
        }
      ]
    );
  };

  const saveFlow = async () => {
    if (!selectedFlow) return;

    if (!selectedFlow.name.trim()) {
      Alert.alert('Error', 'Please enter a workflow name');
      return;
    }

    const updatedFlows = selectedFlow.name === 'New Workflow' && !flows.find(f => f.id === selectedFlow.id)
      ? [...flows, selectedFlow]
      : flows.map(f => f.id === selectedFlow.id ? selectedFlow : f);

    await saveFlows(updatedFlows);
    setShowFlowModal(false);
    Alert.alert('Success', 'Workflow saved successfully');
  };

  const renderFlowCard = (flow: BusinessFlow) => (
    <TouchableOpacity
      key={flow.id}
      style={styles.flowCard}
      onPress={() => {
        setSelectedFlow(flow);
        setShowFlowModal(true);
      }}
    >
      <View style={styles.flowHeader}>
        <View style={styles.flowInfo}>
          <Text style={styles.flowName}>{flow.name}</Text>
          <Text style={styles.flowDescription}>{flow.description}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: flow.active ? theme.colors.status.success : theme.colors.text.tertiary }]}>
          <Text style={styles.statusText}>{flow.active ? 'ACTIVE' : 'INACTIVE'}</Text>
        </View>
      </View>
      
      <View style={styles.flowStats}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{flow.steps.length}</Text>
          <Text style={styles.statLabel}>Steps</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{flow.triggers.length}</Text>
          <Text style={styles.statLabel}>Triggers</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{flow.businessType}</Text>
          <Text style={styles.statLabel}>Type</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderStepCard = (step: WorkflowStep, index: number) => (
    <View key={step.id} style={styles.stepCard}>
      <View style={styles.stepHeader}>
        <View style={styles.stepOrder}>
          <Text style={styles.stepOrderText}>{index + 1}</Text>
        </View>
        <View style={styles.stepIcon}>
          <Ionicons name={step.icon as any} size={20} color={theme.colors.primary[500]} />
        </View>
        <View style={styles.stepInfo}>
          <Text style={styles.stepName}>{step.name}</Text>
          <Text style={styles.stepDescription}>{step.description}</Text>
          <Text style={styles.stepType}>{step.type.toUpperCase()}</Text>
        </View>
        <TouchableOpacity
          style={styles.removeStepButton}
          onPress={() => removeStepFromFlow(step.id)}
        >
          <Ionicons name="close" size={16} color={theme.colors.status.error} />
        </TouchableOpacity>
      </View>
      
      {step.required && (
        <View style={styles.requiredBadge}>
          <Text style={styles.requiredText}>REQUIRED</Text>
        </View>
      )}
    </View>
  );

  const renderStepTemplates = () => (
    <ScrollView style={styles.templatesContainer}>
      <Text style={styles.templatesTitle}>Available Steps</Text>
      {stepTemplates.map((template) => (
        <TouchableOpacity
          key={template.id}
          style={styles.templateCard}
          onPress={() => addStepToFlow(template)}
        >
          <View style={styles.templateIcon}>
            <Ionicons name={template.icon as any} size={24} color={theme.colors.primary[500]} />
          </View>
          <View style={styles.templateInfo}>
            <Text style={styles.templateName}>{template.name}</Text>
            <Text style={styles.templateDescription}>{template.description}</Text>
            <Text style={styles.templateCategory}>{template.category}</Text>
          </View>
          <Ionicons name="add" size={20} color={theme.colors.text.tertiary} />
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderFlowModal = () => (
    <Modal visible={showFlowModal} animationType="slide">
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setShowFlowModal(false)}>
            <Ionicons name="close" size={24} color={theme.colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>
            {selectedFlow?.name === 'New Workflow' ? 'Create Workflow' : 'Edit Workflow'}
          </Text>
          <TouchableOpacity onPress={saveFlow}>
            <Text style={styles.saveText}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <View style={styles.flowEditor}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Workflow Name</Text>
              <TextInput
                style={styles.input}
                value={selectedFlow?.name || ''}
                onChangeText={(text) => setSelectedFlow(prev => prev ? { ...prev, name: text } : null)}
                placeholder="Enter workflow name"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={selectedFlow?.description || ''}
                onChangeText={(text) => setSelectedFlow(prev => prev ? { ...prev, description: text } : null)}
                placeholder="Describe this workflow"
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.stepsSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Workflow Steps</Text>
                <TouchableOpacity
                  style={styles.addStepButton}
                  onPress={() => setShowStepModal(true)}
                >
                  <Ionicons name="add" size={20} color="white" />
                  <Text style={styles.addStepText}>Add Step</Text>
                </TouchableOpacity>
              </View>

              {selectedFlow?.steps.length === 0 ? (
                <View style={styles.emptySteps}>
                  <Ionicons name="layers-outline" size={48} color={theme.colors.text.tertiary} />
                  <Text style={styles.emptyStepsText}>No steps added yet</Text>
                  <Text style={styles.emptyStepsSubtext}>Tap "Add Step" to build your workflow</Text>
                </View>
              ) : (
                selectedFlow?.steps.map((step, index) => renderStepCard(step, index))
              )}
            </View>
          </View>
        </ScrollView>
      </View>

      <Modal visible={showStepModal} animationType="slide">
        <View style={styles.stepModalContainer}>
          <View style={styles.stepModalHeader}>
            <TouchableOpacity onPress={() => setShowStepModal(false)}>
              <Ionicons name="close" size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
            <Text style={styles.stepModalTitle}>Add Step</Text>
            <View style={styles.headerSpacer} />
          </View>
          {renderStepTemplates()}
        </View>
      </Modal>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.title}>Business Flow Builder</Text>
        <TouchableOpacity style={styles.createButton} onPress={createNewFlow}>
          <Ionicons name="add" size={20} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.description}>
          <Text style={styles.descriptionTitle}>Create Custom Workflows</Text>
          <Text style={styles.descriptionText}>
            Design step-by-step processes that match your business operations. 
            Drag and drop components to build the perfect workflow for your team.
          </Text>
        </View>

        {flows.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="git-branch-outline" size={64} color={theme.colors.text.tertiary} />
            <Text style={styles.emptyStateTitle}>No Workflows Yet</Text>
            <Text style={styles.emptyStateText}>
              Create your first custom workflow to get started
            </Text>
            <TouchableOpacity style={styles.createFirstButton} onPress={createNewFlow}>
              <Text style={styles.createFirstButtonText}>Create First Workflow</Text>
            </TouchableOpacity>
          </View>
        ) : (
          flows.map(renderFlowCard)
        )}
      </ScrollView>

      {renderFlowModal()}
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
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
    textAlign: 'center',
  },
  createButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  description: {
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  descriptionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  createFirstButton: {
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createFirstButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  flowCard: {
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
  flowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  flowInfo: {
    flex: 1,
  },
  flowName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  flowDescription: {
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
  flowStats: {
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
    fontSize: 16,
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
  modalContent: {
    flex: 1,
  },
  flowEditor: {
    padding: 16,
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
  stepsSection: {
    marginTop: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  addStepButton: {
    backgroundColor: theme.colors.primary[500],
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addStepText: {
    color: 'white',
    marginLeft: 4,
    fontWeight: '600',
  },
  emptySteps: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStepsText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    marginTop: 12,
  },
  emptyStepsSubtext: {
    fontSize: 14,
    color: theme.colors.text.tertiary,
    marginTop: 4,
  },
  stepCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary[500],
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepOrder: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.primary[500],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepOrderText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'white',
  },
  stepIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepInfo: {
    flex: 1,
  },
  stepName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 2,
  },
  stepDescription: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 2,
  },
  stepType: {
    fontSize: 10,
    color: theme.colors.text.tertiary,
    fontWeight: '500',
  },
  removeStepButton: {
    padding: 4,
  },
  requiredBadge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.status.warning,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 8,
  },
  requiredText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: 'white',
  },
  stepModalContainer: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  stepModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: theme.colors.primary[500],
  },
  stepModalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  headerSpacer: {
    width: 24,
  },
  templatesContainer: {
    flex: 1,
    padding: 16,
  },
  templatesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  templateCard: {
    backgroundColor: theme.colors.background.card,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  templateIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  templateInfo: {
    flex: 1,
  },
  templateName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 2,
  },
  templateDescription: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 2,
  },
  templateCategory: {
    fontSize: 10,
    color: theme.colors.text.tertiary,
    textTransform: 'uppercase',
  },
});
