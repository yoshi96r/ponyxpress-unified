import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Modal,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme, useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface LifecyclePhase {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  features: LifecycleFeature[];
  status: 'not_started' | 'in_progress' | 'completed' | 'blocked';
  progress: number;
  estimatedTime: string;
}

interface LifecycleFeature {
  id: string;
  name: string;
  description: string;
  route?: string;
  implemented: boolean;
  permissions?: string[];
  actions: string[];
  status: 'not_started' | 'in_progress' | 'completed' | 'blocked';
  priority: 'low' | 'medium' | 'high' | 'critical';
  estimatedTime: string;
  automationLevel: 'manual' | 'semi_automated' | 'fully_automated';
}

interface WorkflowStep {
  id: string;
  name: string;
  description: string;
  type: 'manual' | 'automated' | 'approval' | 'notification';
  status: 'pending' | 'active' | 'completed' | 'failed' | 'skipped';
  estimatedDuration: number;
}

interface LifecycleMetrics {
  totalPhases: number;
  completedPhases: number;
  inProgressPhases: number;
  blockedPhases: number;
  overallProgress: number;
  estimatedCompletion: string;
  actualTimeSpent: number;
  efficiency: number;
}

export default function LogisticsLifecycleScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [selectedPhase, setSelectedPhase] = useState<string>('business_setup');
  const [user, setUser] = useState<any>(null);
  const [metrics, setMetrics] = useState<LifecycleMetrics | null>(null);
  const [activeWorkflows, setActiveWorkflows] = useState<WorkflowStep[]>([]);
  const [showWorkflowModal, setShowWorkflowModal] = useState(false);
  const [showMetricsModal, setShowMetricsModal] = useState(false);
  const [showAutomationModal, setShowAutomationModal] = useState(false);
  const [realTimeUpdates, setRealTimeUpdates] = useState(true);

  useEffect(() => {
    loadUser();
    loadMetrics();
    loadActiveWorkflows();
    if (realTimeUpdates) {
      const interval = setInterval(() => {
        updateRealTimeData();
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [realTimeUpdates]);

  const loadUser = async () => {
    const currentUser = await permissionService.getCurrentUser();
    setUser(currentUser);
  };

  const loadMetrics = async () => {
    const totalPhases = lifecyclePhases.length;
    const completedPhases = lifecyclePhases.filter(p => p.status === 'completed').length;
    const inProgressPhases = lifecyclePhases.filter(p => p.status === 'in_progress').length;
    const blockedPhases = lifecyclePhases.filter(p => p.status === 'blocked').length;
    
    const overallProgress = (completedPhases / totalPhases) * 100;
    
    setMetrics({
      totalPhases,
      completedPhases,
      inProgressPhases,
      blockedPhases,
      overallProgress,
      estimatedCompletion: '2 hours 30 minutes',
      actualTimeSpent: 4.5,
      efficiency: 87.5
    });
  };

  const loadActiveWorkflows = async () => {
    const workflows: WorkflowStep[] = [
      {
        id: 'wf_001',
        name: 'Business Registration Approval',
        description: 'Pending approval for new business registration',
        type: 'approval',
        status: 'active',
        estimatedDuration: 30,
      },
      {
        id: 'wf_002',
        name: 'Fleet Setup Automation',
        description: 'Automated vehicle assignment and driver onboarding',
        type: 'automated',
        status: 'active',
        estimatedDuration: 15,
      }
    ];
    setActiveWorkflows(workflows);
  };

  const updateRealTimeData = async () => {
    loadMetrics();
    loadActiveWorkflows();
  };

  const handleFeatureAction = async (feature: LifecycleFeature, action: string) => {
    if (!permissionService.hasAnyPermission(feature.permissions || [])) {
      Alert.alert('Access Denied', 'You do not have permission to perform this action.');
      return;
    }

    try {
      switch (action) {
        case 'start':
          Alert.alert('Workflow Started', `Starting workflow for ${feature.name}`);
          break;
        case 'complete':
          Alert.alert('Feature Completed', `${feature.name} has been marked as completed.`);
          break;
        case 'automate':
          setShowAutomationModal(true);
          break;
        case 'view_details':
          if (feature.route) {
            router.push(feature.route);
          }
          break;
        default:
          Alert.alert('Action', `Performing: ${action} for ${feature.name}`);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to perform action. Please try again.');
    }
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'completed': return '#10B981';
      case 'in_progress': return '#3B82F6';
      case 'blocked': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getPriorityColor = (priority: string): string => {
    switch (priority) {
      case 'critical': return '#DC2626';
      case 'high': return '#EA580C';
      case 'medium': return '#D97706';
      default: return '#059669';
    }
  };

  const getAutomationIcon = (level: string): any => {
    switch (level) {
      case 'fully_automated': return 'flash';
      case 'semi_automated': return 'flash-outline';
      default: return 'hand-left';
    }
  };

  const lifecyclePhases: LifecyclePhase[] = [
    {
      id: 'business_setup',
      title: 'Business Setup & Customization',
      description: 'Allow new businesses to onboard, configure, and shape the platform to fit their logistics model.',
      icon: 'business',
      color: '#10B981',
      status: 'in_progress',
      progress: 75,
      estimatedTime: '2-4 hours',
      features: [
        {
          id: 'business_registration',
          name: 'Business Registration & Onboarding',
          description: 'Create and verify a business account.',
          route: '/business-registration',
          implemented: true,
          permissions: ['admin', 'super_admin'],
          actions: ['Register company info', 'Upload logo and branding', 'Verify contact details'],
          status: 'completed',
          priority: 'critical',
          estimatedTime: '30 minutes',
          automationLevel: 'semi_automated'
        },
        {
          id: 'flow_builder',
          name: 'Business Type & Flow Builder',
          description: 'Choose or design a delivery model: B2B, B2C, P2P, or hybrid.',
          route: '/flow-builder',
          implemented: true,
          permissions: ['admin', 'workflow_management'],
          actions: ['Select prebuilt templates', 'Customize workflow steps'],
          status: 'completed',
          priority: 'high',
          estimatedTime: '45 minutes',
          automationLevel: 'fully_automated'
        },
        {
          id: 'service_zones',
          name: 'Service Zones & Regions',
          description: 'Define operational zones and delivery coverage areas.',
          route: '/service-zones',
          implemented: true,
          permissions: ['admin', 'operations_manager'],
          actions: ['Draw zones on map', 'Assign drivers or hubs per zone'],
          status: 'in_progress',
          priority: 'high',
          estimatedTime: '60 minutes',
          automationLevel: 'semi_automated'
        }
      ]
    },
    {
      id: 'order_dispatch',
      title: 'Order & Dispatch Lifecycle',
      description: 'Power core delivery operations from order creation to driver assignment.',
      icon: 'send',
      color: '#3B82F6',
      status: 'not_started',
      progress: 0,
      estimatedTime: '3-5 hours',
      features: [
        {
          id: 'order_creation',
          name: 'Order Creation & Import',
          description: 'Generate orders manually or via API/upload.',
          route: '/order-creation',
          implemented: false,
          permissions: ['orders', 'customer_service'],
          actions: ['Manual order entry', 'Bulk CSV upload', 'API integration'],
          status: 'not_started',
          priority: 'critical',
          estimatedTime: '45 minutes',
          automationLevel: 'manual'
        }
      ]
    }
  ];

  const renderPhaseCard = (phase: LifecyclePhase) => {
    const isSelected = selectedPhase === phase.id;
    
    return (
      <TouchableOpacity
        key={phase.id}
        style={[
          styles.phaseCard,
          isSelected && styles.selectedPhaseCard,
          { borderLeftColor: phase.color }
        ]}
        onPress={() => setSelectedPhase(phase.id)}
      >
        <View style={styles.phaseHeader}>
          <View style={[styles.phaseIcon, { backgroundColor: phase.color }]}>
            <Ionicons name={phase.icon as any} size={24} color="#FFFFFF" />
          </View>
          <View style={styles.phaseInfo}>
            <Text style={styles.phaseTitle}>{phase.title}</Text>
            <Text style={styles.phaseDescription}>{phase.description}</Text>
            <View style={styles.phaseMetrics}>
              <Text style={styles.phaseStatus}>Status: {phase.status.replace('_', ' ')}</Text>
              <Text style={styles.phaseProgress}>Progress: {phase.progress}%</Text>
              <Text style={styles.phaseTime}>Est. Time: {phase.estimatedTime}</Text>
            </View>
          </View>
          <View style={styles.phaseActions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => setShowWorkflowModal(true)}
            >
              <Ionicons name="play-circle" size={20} color={theme.colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => setShowMetricsModal(true)}
            >
              <Ionicons name="analytics" size={20} color={theme.colors.primary} />
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              { width: `${phase.progress}%`, backgroundColor: phase.color }
            ]} 
          />
        </View>
      </TouchableOpacity>
    );
  };

  const renderFeatureCard = (feature: LifecycleFeature) => {
    const hasPermission = permissionService.hasAnyPermission(feature.permissions || []);

    return (
      <View key={feature.id} style={styles.featureCard}>
        <View style={styles.featureHeader}>
          <View style={styles.featureInfo}>
            <Text style={styles.featureName}>{feature.name}</Text>
            <Text style={styles.featureDescription}>{feature.description}</Text>
            <View style={styles.featureMetrics}>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(feature.status) }]}>
                <Text style={styles.statusText}>{feature.status.replace('_', ' ')}</Text>
              </View>
              <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(feature.priority) }]}>
                <Text style={styles.priorityText}>{feature.priority}</Text>
              </View>
              <View style={styles.automationBadge}>
                <Ionicons
                  name={getAutomationIcon(feature.automationLevel)}
                  size={16}
                  color={theme.colors.primary}
                />
                <Text style={styles.automationText}>{feature.automationLevel.replace('_', ' ')}</Text>
              </View>
            </View>
          </View>
          <View style={styles.featureActions}>
            {hasPermission && (
              <>
                <TouchableOpacity
                  style={[styles.actionBtn, styles.primaryAction]}
                  onPress={() => handleFeatureAction(feature, 'start')}
                >
                  <Ionicons name="play" size={16} color="#FFFFFF" />
                  <Text style={styles.actionBtnText}>Start</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, styles.secondaryAction]}
                  onPress={() => handleFeatureAction(feature, 'automate')}
                >
                  <Ionicons name="settings" size={16} color={theme.colors.primary} />
                  <Text style={[styles.actionBtnText, { color: theme.colors.primary }]}>Automate</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        <View style={styles.featureDetails}>
          <Text style={styles.detailsTitle}>Actions:</Text>
          {feature.actions.map((action, index) => (
            <Text key={index} style={styles.actionItem}>• {action}</Text>
          ))}
        </View>

        <View style={styles.featureFooter}>
          <Text style={styles.timeInfo}>Est: {feature.estimatedTime}</Text>
        </View>
      </View>
    );
  };

  const currentPhase = lifecyclePhases.find(p => p.id === selectedPhase);
  const implementedCount = currentPhase?.features.filter(f => f.implemented).length || 0;
  const totalCount = currentPhase?.features.length || 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.title}>FairFlow Logistics Lifecycle</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setShowMetricsModal(true)}
          >
            <Ionicons name="analytics" size={20} color="white" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setShowWorkflowModal(true)}
          >
            <Ionicons name="play-circle" size={20} color="white" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setRealTimeUpdates(!realTimeUpdates)}
          >
            <Ionicons
              name={realTimeUpdates ? "pause" : "play"}
              size={20}
              color="white"
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content}>
        {/* Real-time Status Banner */}
        <View style={styles.statusBanner}>
          <View style={styles.statusIndicator}>
            <View style={[styles.statusDot, { backgroundColor: realTimeUpdates ? '#10B981' : '#6B7280' }]} />
            <Text style={styles.statusText}>
              {realTimeUpdates ? 'Live Updates Active' : 'Updates Paused'}
            </Text>
          </View>
          {metrics && (
            <Text style={styles.overallProgress}>
              Overall Progress: {metrics.overallProgress.toFixed(1)}%
            </Text>
          )}
        </View>

        {/* Phase Cards */}
        <View style={styles.phasesContainer}>
          <Text style={styles.sectionTitle}>Lifecycle Phases</Text>
          {lifecyclePhases.map(renderPhaseCard)}
        </View>

        {/* Selected Phase Details */}
        {currentPhase && (
          <View style={styles.phaseDetails}>
            <Text style={styles.sectionTitle}>
              {currentPhase.title} - Features ({implementedCount}/{totalCount})
            </Text>
            {currentPhase.features.map(renderFeatureCard)}
          </View>
        )}

        {/* Active Workflows Summary */}
        {activeWorkflows.length > 0 && (
          <View style={styles.workflowSummary}>
            <Text style={styles.sectionTitle}>Active Workflows ({activeWorkflows.length})</Text>
            {activeWorkflows.slice(0, 3).map(workflow => (
              <View key={workflow.id} style={styles.workflowSummaryCard}>
                <Text style={styles.workflowSummaryName}>{workflow.name}</Text>
                <View style={[styles.workflowSummaryStatus, { backgroundColor: getStatusColor(workflow.status) }]}>
                  <Text style={styles.workflowSummaryStatusText}>{workflow.status}</Text>
                </View>
              </View>
            ))}
            {activeWorkflows.length > 3 && (
              <TouchableOpacity
                style={styles.viewAllButton}
                onPress={() => setShowWorkflowModal(true)}
              >
                <Text style={styles.viewAllText}>View All Workflows</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>

      {/* Modals */}
      <Modal
        visible={showWorkflowModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Active Workflows</Text>
            <TouchableOpacity onPress={() => setShowWorkflowModal(false)}>
              <Ionicons name="close" size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {activeWorkflows.map(workflow => (
              <View key={workflow.id} style={styles.workflowCard}>
                <View style={styles.workflowHeader}>
                  <Text style={styles.workflowName}>{workflow.name}</Text>
                  <View style={[styles.workflowStatus, { backgroundColor: getStatusColor(workflow.status) }]}>
                    <Text style={styles.workflowStatusText}>{workflow.status}</Text>
                  </View>
                </View>
                <Text style={styles.workflowDescription}>{workflow.description}</Text>
                <View style={styles.workflowMetrics}>
                  <Text style={styles.workflowMetric}>Type: {workflow.type}</Text>
                  <Text style={styles.workflowMetric}>Duration: {workflow.estimatedDuration}min</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </Modal>

      <Modal
        visible={showMetricsModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Lifecycle Metrics</Text>
            <TouchableOpacity onPress={() => setShowMetricsModal(false)}>
              <Ionicons name="close" size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {metrics && (
              <View style={styles.metricsContainer}>
                <View style={styles.metricCard}>
                  <Text style={styles.metricTitle}>Overall Progress</Text>
                  <Text style={styles.metricValue}>{metrics.overallProgress.toFixed(1)}%</Text>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${metrics.overallProgress}%`, backgroundColor: theme.colors.primary }
                      ]}
                    />
                  </View>
                </View>

                <View style={styles.metricCard}>
                  <Text style={styles.metricTitle}>Phase Status</Text>
                  <View style={styles.statusGrid}>
                    <View style={styles.statusItem}>
                      <Text style={styles.statusCount}>{metrics.completedPhases}</Text>
                      <Text style={styles.statusLabel}>Completed</Text>
                    </View>
                    <View style={styles.statusItem}>
                      <Text style={styles.statusCount}>{metrics.inProgressPhases}</Text>
                      <Text style={styles.statusLabel}>In Progress</Text>
                    </View>
                    <View style={styles.statusItem}>
                      <Text style={styles.statusCount}>{metrics.blockedPhases}</Text>
                      <Text style={styles.statusLabel}>Blocked</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.metricCard}>
                  <Text style={styles.metricTitle}>Time & Efficiency</Text>
                  <Text style={styles.metricDetail}>Estimated Completion: {metrics.estimatedCompletion}</Text>
                  <Text style={styles.metricDetail}>Time Spent: {metrics.actualTimeSpent} hours</Text>
                  <Text style={styles.metricDetail}>Efficiency: {metrics.efficiency}%</Text>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>

      <Modal
        visible={showAutomationModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Automation Setup</Text>
            <TouchableOpacity onPress={() => setShowAutomationModal(false)}>
              <Ionicons name="close" size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.automationContainer}>
              <Text style={styles.automationTitle}>Configure Automation</Text>

              <View style={styles.automationOption}>
                <Text style={styles.optionLabel}>Automation Level</Text>
                <View style={styles.optionButtons}>
                  <TouchableOpacity style={styles.optionButton}>
                    <Text style={styles.optionButtonText}>Manual</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.optionButton, styles.selectedOption]}>
                    <Text style={[styles.optionButtonText, styles.selectedOptionText]}>Semi-Auto</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.optionButton}>
                    <Text style={styles.optionButtonText}>Full Auto</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.automationOption}>
                <Text style={styles.optionLabel}>Notifications</Text>
                <View style={styles.switchContainer}>
                  <Text style={styles.switchLabel}>Email Notifications</Text>
                  <Switch value={true} onValueChange={() => {}} />
                </View>
                <View style={styles.switchContainer}>
                  <Text style={styles.switchLabel}>SMS Notifications</Text>
                  <Switch value={false} onValueChange={() => {}} />
                </View>
              </View>

              <TouchableOpacity
                style={styles.saveButton}
                onPress={() => setShowAutomationModal(false)}
              >
                <Text style={styles.saveButtonText}>Save Automation Settings</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  header: {
    backgroundColor: theme.colors.primary,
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    marginLeft: 12,
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  statusBanner: {
    backgroundColor: theme.colors.background.card,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  overallProgress: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  phasesContainer: {
    marginBottom: 24,
  },
  phaseCard: {
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedPhaseCard: {
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
  phaseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  phaseIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  phaseInfo: {
    flex: 1,
  },
  phaseTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  phaseDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 18,
  },
  phaseMetrics: {
    flexDirection: 'row',
    marginTop: 8,
    flexWrap: 'wrap',
  },
  phaseStatus: {
    fontSize: 12,
    color: theme.colors.text.tertiary,
    marginRight: 16,
    textTransform: 'capitalize',
  },
  phaseProgress: {
    fontSize: 12,
    color: theme.colors.text.tertiary,
    marginRight: 16,
  },
  phaseTime: {
    fontSize: 12,
    color: theme.colors.text.tertiary,
  },
  phaseActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  phaseDetails: {
    marginBottom: 24,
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
  featureHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  featureInfo: {
    flex: 1,
    marginRight: 12,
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
    lineHeight: 18,
    marginBottom: 8,
  },
  featureMetrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
  },
  statusText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
  },
  priorityText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  automationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: theme.colors.background.secondary,
    marginBottom: 4,
  },
  automationText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginLeft: 4,
    textTransform: 'capitalize',
  },
  featureActions: {
    flexDirection: 'column',
    alignItems: 'flex-end',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 8,
  },
  primaryAction: {
    backgroundColor: theme.colors.primary,
  },
  secondaryAction: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
    color: 'white',
  },
  featureDetails: {
    marginBottom: 12,
  },
  detailsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  actionItem: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 2,
    paddingLeft: 8,
  },
  featureFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.secondary,
  },
  timeInfo: {
    fontSize: 12,
    color: theme.colors.text.tertiary,
  },
  workflowSummary: {
    marginBottom: 24,
  },
  workflowSummaryCard: {
    backgroundColor: theme.colors.background.card,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  workflowSummaryName: {
    fontSize: 14,
    color: theme.colors.text.primary,
    flex: 1,
  },
  workflowSummaryStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  workflowSummaryStatusText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '500',
  },
  viewAllButton: {
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border.secondary,
    borderRadius: 8,
    borderStyle: 'dashed',
  },
  viewAllText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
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
    backgroundColor: theme.colors.primary,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  workflowCard: {
    backgroundColor: theme.colors.background.card,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  workflowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  workflowName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    flex: 1,
  },
  workflowStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  workflowStatusText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '500',
  },
  workflowDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
  workflowMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  workflowMetric: {
    fontSize: 12,
    color: theme.colors.text.tertiary,
  },
  metricsContainer: {
    padding: 16,
  },
  metricCard: {
    backgroundColor: theme.colors.background.card,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  metricTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: 8,
  },
  statusGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statusItem: {
    alignItems: 'center',
  },
  statusCount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  statusLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  metricDetail: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  automationContainer: {
    padding: 16,
  },
  automationTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  automationOption: {
    marginBottom: 24,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  optionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border.secondary,
  },
  selectedOption: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  optionButtonText: {
    fontSize: 14,
    color: theme.colors.text.primary,
  },
  selectedOptionText: {
    color: 'white',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  switchLabel: {
    fontSize: 14,
    color: theme.colors.text.primary,
  },
  saveButton: {
    backgroundColor: theme.colors.primary,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
});
