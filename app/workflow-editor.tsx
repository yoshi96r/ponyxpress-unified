import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet, TextInput, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface WorkflowNode {
  id: string;
  type: 'trigger' | 'condition' | 'action' | 'delay';
  name: string;
  description: string;
  config: { [key: string]: any };
  position: { x: number; y: number };
  connections: string[];
}

interface Workflow {
  id: string;
  name: string;
  description: string;
  category: 'order' | 'delivery' | 'notification' | 'automation' | 'custom';
  status: 'active' | 'inactive' | 'draft' | 'error';
  trigger: string;
  nodes: WorkflowNode[];
  createdAt: string;
  lastModified: string;
  executionCount: number;
  successRate: number;
}

interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  nodes: WorkflowNode[];
  isPopular: boolean;
}

interface NodeType {
  type: string;
  name: string;
  description: string;
  icon: string;
  category: 'trigger' | 'condition' | 'action' | 'utility';
  configFields: { [key: string]: any };
}

export default function WorkflowEditor() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [templates, setTemplates] = useState<WorkflowTemplate[]>([]);
  const [nodeTypes, setNodeTypes] = useState<NodeType[]>([]);
  const [activeTab, setActiveTab] = useState<'workflows' | 'editor' | 'templates' | 'analytics'>('workflows');
  const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);

  useEffect(() => {
    loadUserData();
    loadWorkflows();
    loadTemplates();
    loadNodeTypes();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadWorkflows = async () => {
    // Mock workflows data
    const mockWorkflows: Workflow[] = [
      {
        id: 'WF-001',
        name: 'Order Confirmation Automation',
        description: 'Automatically send confirmation emails and SMS when orders are created',
        category: 'order',
        status: 'active',
        trigger: 'order.created',
        nodes: [
          {
            id: 'node-1',
            type: 'trigger',
            name: 'Order Created',
            description: 'Triggers when a new order is created',
            config: { event: 'order.created' },
            position: { x: 100, y: 100 },
            connections: ['node-2']
          },
          {
            id: 'node-2',
            type: 'condition',
            name: 'Check Order Value',
            description: 'Check if order value is above threshold',
            config: { field: 'total', operator: '>', value: 50 },
            position: { x: 300, y: 100 },
            connections: ['node-3', 'node-4']
          },
          {
            id: 'node-3',
            type: 'action',
            name: 'Send Premium Email',
            description: 'Send premium confirmation email',
            config: { template: 'premium_confirmation', recipient: 'customer' },
            position: { x: 500, y: 50 },
            connections: []
          },
          {
            id: 'node-4',
            type: 'action',
            name: 'Send Standard Email',
            description: 'Send standard confirmation email',
            config: { template: 'standard_confirmation', recipient: 'customer' },
            position: { x: 500, y: 150 },
            connections: []
          }
        ],
        createdAt: '2024-01-01T00:00:00Z',
        lastModified: '2024-01-10T00:00:00Z',
        executionCount: 1250,
        successRate: 98.4
      },
      {
        id: 'WF-002',
        name: 'Delivery Status Updates',
        description: 'Send real-time updates to customers during delivery process',
        category: 'delivery',
        status: 'active',
        trigger: 'delivery.status_changed',
        nodes: [
          {
            id: 'node-1',
            type: 'trigger',
            name: 'Delivery Status Changed',
            description: 'Triggers when delivery status changes',
            config: { event: 'delivery.status_changed' },
            position: { x: 100, y: 100 },
            connections: ['node-2']
          },
          {
            id: 'node-2',
            type: 'condition',
            name: 'Check Status Type',
            description: 'Check the type of status change',
            config: { field: 'status', operator: 'in', value: ['picked_up', 'in_transit', 'delivered'] },
            position: { x: 300, y: 100 },
            connections: ['node-3']
          },
          {
            id: 'node-3',
            type: 'action',
            name: 'Send SMS Update',
            description: 'Send SMS notification to customer',
            config: { template: 'delivery_update', recipient: 'customer' },
            position: { x: 500, y: 100 },
            connections: []
          }
        ],
        createdAt: '2024-01-05T00:00:00Z',
        lastModified: '2024-01-12T00:00:00Z',
        executionCount: 890,
        successRate: 96.7
      },
      {
        id: 'WF-003',
        name: 'Late Delivery Alert',
        description: 'Alert management when deliveries are running late',
        category: 'notification',
        status: 'inactive',
        trigger: 'delivery.delayed',
        nodes: [
          {
            id: 'node-1',
            type: 'trigger',
            name: 'Delivery Delayed',
            description: 'Triggers when delivery is delayed',
            config: { event: 'delivery.delayed', delay_threshold: 30 },
            position: { x: 100, y: 100 },
            connections: ['node-2']
          },
          {
            id: 'node-2',
            type: 'delay',
            name: 'Wait 15 Minutes',
            description: 'Wait before sending alert',
            config: { duration: 15, unit: 'minutes' },
            position: { x: 300, y: 100 },
            connections: ['node-3']
          },
          {
            id: 'node-3',
            type: 'action',
            name: 'Alert Manager',
            description: 'Send alert to delivery manager',
            config: { recipient: 'manager', channel: 'slack' },
            position: { x: 500, y: 100 },
            connections: []
          }
        ],
        createdAt: '2024-01-08T00:00:00Z',
        lastModified: '2024-01-08T00:00:00Z',
        executionCount: 45,
        successRate: 100
      }
    ];
    setWorkflows(mockWorkflows);
  };

  const loadTemplates = async () => {
    // Mock workflow templates
    const mockTemplates: WorkflowTemplate[] = [
      {
        id: 'TPL-001',
        name: 'Customer Onboarding',
        description: 'Welcome new customers with automated email sequence',
        category: 'customer',
        isPopular: true,
        nodes: [
          {
            id: 'node-1',
            type: 'trigger',
            name: 'Customer Registered',
            description: 'New customer registration',
            config: { event: 'customer.registered' },
            position: { x: 100, y: 100 },
            connections: ['node-2']
          },
          {
            id: 'node-2',
            type: 'action',
            name: 'Send Welcome Email',
            description: 'Send welcome email',
            config: { template: 'welcome_email' },
            position: { x: 300, y: 100 },
            connections: ['node-3']
          },
          {
            id: 'node-3',
            type: 'delay',
            name: 'Wait 1 Day',
            description: 'Wait before follow-up',
            config: { duration: 1, unit: 'days' },
            position: { x: 500, y: 100 },
            connections: ['node-4']
          },
          {
            id: 'node-4',
            type: 'action',
            name: 'Send Getting Started Guide',
            description: 'Send helpful guide',
            config: { template: 'getting_started' },
            position: { x: 700, y: 100 },
            connections: []
          }
        ]
      },
      {
        id: 'TPL-002',
        name: 'Order Fulfillment',
        description: 'Complete order processing workflow',
        category: 'order',
        isPopular: true,
        nodes: [
          {
            id: 'node-1',
            type: 'trigger',
            name: 'Order Placed',
            description: 'Order placement trigger',
            config: { event: 'order.placed' },
            position: { x: 100, y: 100 },
            connections: ['node-2']
          },
          {
            id: 'node-2',
            type: 'action',
            name: 'Validate Inventory',
            description: 'Check inventory availability',
            config: { action: 'inventory.check' },
            position: { x: 300, y: 100 },
            connections: ['node-3']
          },
          {
            id: 'node-3',
            type: 'condition',
            name: 'Items Available?',
            description: 'Check if all items are available',
            config: { field: 'inventory_status', operator: '==', value: 'available' },
            position: { x: 500, y: 100 },
            connections: ['node-4', 'node-5']
          },
          {
            id: 'node-4',
            type: 'action',
            name: 'Process Order',
            description: 'Process the order',
            config: { action: 'order.process' },
            position: { x: 700, y: 50 },
            connections: []
          },
          {
            id: 'node-5',
            type: 'action',
            name: 'Notify Backorder',
            description: 'Notify customer of backorder',
            config: { template: 'backorder_notification' },
            position: { x: 700, y: 150 },
            connections: []
          }
        ]
      }
    ];
    setTemplates(mockTemplates);
  };

  const loadNodeTypes = async () => {
    // Mock node types
    const mockNodeTypes: NodeType[] = [
      {
        type: 'order.created',
        name: 'Order Created',
        description: 'Triggers when a new order is created',
        icon: 'receipt',
        category: 'trigger',
        configFields: {}
      },
      {
        type: 'delivery.status_changed',
        name: 'Delivery Status Changed',
        description: 'Triggers when delivery status changes',
        icon: 'car',
        category: 'trigger',
        configFields: {}
      },
      {
        type: 'condition.value',
        name: 'Value Condition',
        description: 'Check if a value meets certain criteria',
        icon: 'git-branch',
        category: 'condition',
        configFields: {
          field: 'string',
          operator: 'select',
          value: 'any'
        }
      },
      {
        type: 'action.email',
        name: 'Send Email',
        description: 'Send an email notification',
        icon: 'mail',
        category: 'action',
        configFields: {
          template: 'select',
          recipient: 'string'
        }
      },
      {
        type: 'action.sms',
        name: 'Send SMS',
        description: 'Send an SMS notification',
        icon: 'chatbubble',
        category: 'action',
        configFields: {
          message: 'text',
          recipient: 'string'
        }
      },
      {
        type: 'delay',
        name: 'Delay',
        description: 'Wait for a specified amount of time',
        icon: 'time',
        category: 'utility',
        configFields: {
          duration: 'number',
          unit: 'select'
        }
      }
    ];
    setNodeTypes(mockNodeTypes);
  };

  if (!permissionService.hasPermission('workflow_editor')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="git-network" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Workflow Editor Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires workflow editor permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#34C759';
      case 'inactive': return '#8E8E93';
      case 'draft': return '#FF9500';
      case 'error': return '#FF3B30';
      default: return theme.colors.text.secondary;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'order': return '#007AFF';
      case 'delivery': return '#34C759';
      case 'notification': return '#FF9500';
      case 'automation': return '#5856D6';
      case 'custom': return '#8E8E93';
      default: return theme.colors.text.secondary;
    }
  };

  const getNodeTypeIcon = (type: string) => {
    switch (type) {
      case 'trigger': return 'play';
      case 'condition': return 'git-branch';
      case 'action': return 'flash';
      case 'delay': return 'time';
      default: return 'ellipse';
    }
  };

  const handleWorkflowAction = (workflowId: string, action: 'activate' | 'deactivate' | 'duplicate' | 'delete') => {
    const workflow = workflows.find(w => w.id === workflowId);
    if (!workflow) return;

    switch (action) {
      case 'activate':
        setWorkflows(prev => prev.map(w => 
          w.id === workflowId ? { ...w, status: 'active' } : w
        ));
        Alert.alert('Workflow Activated', `${workflow.name} is now active`);
        break;
      case 'deactivate':
        setWorkflows(prev => prev.map(w => 
          w.id === workflowId ? { ...w, status: 'inactive' } : w
        ));
        Alert.alert('Workflow Deactivated', `${workflow.name} has been deactivated`);
        break;
      case 'duplicate':
        const duplicatedWorkflow = {
          ...workflow,
          id: `WF-${Date.now()}`,
          name: `${workflow.name} (Copy)`,
          status: 'draft' as const,
          createdAt: new Date().toISOString(),
          lastModified: new Date().toISOString(),
          executionCount: 0,
          successRate: 0
        };
        setWorkflows(prev => [...prev, duplicatedWorkflow]);
        Alert.alert('Workflow Duplicated', `Created a copy of ${workflow.name}`);
        break;
      case 'delete':
        Alert.alert(
          'Delete Workflow',
          `Are you sure you want to delete ${workflow.name}?`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: () => {
                setWorkflows(prev => prev.filter(w => w.id !== workflowId));
                Alert.alert('Workflow Deleted', `${workflow.name} has been deleted`);
              }
            }
          ]
        );
        break;
    }
  };

  const renderWorkflows = () => (
    <ScrollView style={styles.workflowsContainer}>
      <View style={styles.workflowsHeader}>
        <Text style={styles.sectionTitle}>My Workflows</Text>
        <TouchableOpacity 
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.createButtonText}>Create Workflow</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.workflowStats}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{workflows.filter(w => w.status === 'active').length}</Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{workflows.reduce((sum, w) => sum + w.executionCount, 0)}</Text>
          <Text style={styles.statLabel}>Total Executions</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {workflows.length > 0 ? (workflows.reduce((sum, w) => sum + w.successRate, 0) / workflows.length).toFixed(1) : 0}%
          </Text>
          <Text style={styles.statLabel}>Avg Success Rate</Text>
        </View>
      </View>

      {workflows.map((workflow) => (
        <View key={workflow.id} style={styles.workflowCard}>
          <View style={styles.workflowHeader}>
            <View style={styles.workflowInfo}>
              <Text style={styles.workflowName}>{workflow.name}</Text>
              <Text style={styles.workflowDescription}>{workflow.description}</Text>
              <View style={styles.workflowMeta}>
                <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(workflow.category) }]}>
                  <Text style={styles.categoryText}>{workflow.category.toUpperCase()}</Text>
                </View>
                <Text style={styles.workflowTrigger}>Trigger: {workflow.trigger}</Text>
              </View>
            </View>
            <View style={styles.workflowStatus}>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(workflow.status) }]}>
                <Text style={styles.statusText}>{workflow.status.toUpperCase()}</Text>
              </View>
            </View>
          </View>

          <View style={styles.workflowMetrics}>
            <View style={styles.workflowMetric}>
              <Text style={styles.workflowMetricValue}>{workflow.executionCount}</Text>
              <Text style={styles.workflowMetricLabel}>Executions</Text>
            </View>
            <View style={styles.workflowMetric}>
              <Text style={styles.workflowMetricValue}>{workflow.successRate}%</Text>
              <Text style={styles.workflowMetricLabel}>Success Rate</Text>
            </View>
            <View style={styles.workflowMetric}>
              <Text style={styles.workflowMetricValue}>{workflow.nodes.length}</Text>
              <Text style={styles.workflowMetricLabel}>Nodes</Text>
            </View>
          </View>

          <Text style={styles.lastModified}>
            Last modified: {new Date(workflow.lastModified).toLocaleDateString()}
          </Text>

          <View style={styles.workflowActions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.editButton]}
              onPress={() => {
                setSelectedWorkflow(workflow);
                setActiveTab('editor');
              }}
            >
              <Ionicons name="pencil" size={16} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Edit</Text>
            </TouchableOpacity>
            {workflow.status === 'inactive' || workflow.status === 'draft' ? (
              <TouchableOpacity
                style={[styles.actionButton, styles.activateButton]}
                onPress={() => handleWorkflowAction(workflow.id, 'activate')}
              >
                <Ionicons name="play" size={16} color="#FFFFFF" />
                <Text style={styles.actionButtonText}>Activate</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.actionButton, styles.deactivateButton]}
                onPress={() => handleWorkflowAction(workflow.id, 'deactivate')}
              >
                <Ionicons name="pause" size={16} color="#FFFFFF" />
                <Text style={styles.actionButtonText}>Deactivate</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.actionButton, styles.duplicateButton]}
              onPress={() => handleWorkflowAction(workflow.id, 'duplicate')}
            >
              <Ionicons name="copy" size={16} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Duplicate</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton]}
              onPress={() => handleWorkflowAction(workflow.id, 'delete')}
            >
              <Ionicons name="trash" size={16} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {workflows.length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="git-network-outline" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.emptyStateText}>No Workflows Created</Text>
          <Text style={styles.emptyStateSubtext}>Create your first workflow to automate your logistics processes</Text>
        </View>
      )}
    </ScrollView>
  );

  const renderAnalytics = () => {
    const analyticsData = {
      totalExecutions: 1247,
      successRate: 94.2,
      avgExecutionTime: 2.3,
      errorRate: 5.8,
      topWorkflows: [
        { name: 'Order Processing', executions: 456, successRate: 96.1 },
        { name: 'Delivery Notification', executions: 342, successRate: 98.5 },
        { name: 'Inventory Update', executions: 289, successRate: 91.7 },
        { name: 'Customer Alert', executions: 160, successRate: 89.4 },
      ],
      recentErrors: [
        { workflow: 'Order Processing', error: 'API timeout', timestamp: '2 hours ago' },
        { workflow: 'Inventory Update', error: 'Database connection failed', timestamp: '4 hours ago' },
        { workflow: 'Customer Alert', error: 'Email service unavailable', timestamp: '6 hours ago' },
      ],
      performanceMetrics: {
        daily: [
          { date: '2024-01-01', executions: 45, errors: 2 },
          { date: '2024-01-02', executions: 52, errors: 1 },
          { date: '2024-01-03', executions: 48, errors: 3 },
          { date: '2024-01-04', executions: 61, errors: 2 },
          { date: '2024-01-05', executions: 55, errors: 4 },
          { date: '2024-01-06', executions: 58, errors: 1 },
          { date: '2024-01-07', executions: 67, errors: 2 },
        ],
      },
    };

    return (
      <ScrollView style={styles.analyticsContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.analyticsHeader}>
          <Text style={styles.sectionTitle}>Workflow Analytics</Text>
          <Text style={styles.analyticsSubtitle}>Performance insights and metrics</Text>
        </View>

        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <Ionicons name="flash" size={24} color="#34C759" />
            <Text style={styles.metricValue}>{analyticsData.totalExecutions.toLocaleString()}</Text>
            <Text style={styles.metricLabel}>Total Executions</Text>
          </View>

          <View style={styles.metricCard}>
            <Ionicons name="checkmark-circle" size={24} color="#007AFF" />
            <Text style={styles.metricValue}>{analyticsData.successRate}%</Text>
            <Text style={styles.metricLabel}>Success Rate</Text>
          </View>

          <View style={styles.metricCard}>
            <Ionicons name="time" size={24} color="#FF9500" />
            <Text style={styles.metricValue}>{analyticsData.avgExecutionTime}s</Text>
            <Text style={styles.metricLabel}>Avg Execution Time</Text>
          </View>

          <View style={styles.metricCard}>
            <Ionicons name="warning" size={24} color="#FF3B30" />
            <Text style={styles.metricValue}>{analyticsData.errorRate}%</Text>
            <Text style={styles.metricLabel}>Error Rate</Text>
          </View>
        </View>

        <View style={styles.analyticsSection}>
          <Text style={styles.analyticsSectionTitle}>Performance Trends</Text>
          <View style={styles.chartContainer}>
            <View style={styles.chartPlaceholder}>
              <Ionicons name="bar-chart" size={48} color={theme.colors.text.secondary} />
              <Text style={styles.chartPlaceholderText}>Execution Trends Chart</Text>
              <Text style={styles.chartPlaceholderSubtext}>
                Daily workflow executions and error rates over time
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.analyticsSection}>
          <Text style={styles.analyticsSectionTitle}>Top Performing Workflows</Text>
          {analyticsData.topWorkflows.map((workflow, index) => (
            <View key={index} style={styles.workflowPerformanceCard}>
              <View style={styles.workflowPerformanceHeader}>
                <Text style={styles.workflowPerformanceName}>{workflow.name}</Text>
                <Text style={[
                  styles.workflowPerformanceRate,
                  { color: workflow.successRate > 95 ? '#34C759' : workflow.successRate > 90 ? '#FF9500' : '#FF3B30' }
                ]}>
                  {workflow.successRate}%
                </Text>
              </View>
              <View style={styles.workflowPerformanceStats}>
                <Text style={styles.workflowPerformanceExecutions}>
                  {workflow.executions} executions
                </Text>
                <View style={styles.workflowPerformanceBar}>
                  <View
                    style={[
                      styles.workflowPerformanceBarFill,
                      {
                        width: `${workflow.successRate}%`,
                        backgroundColor: workflow.successRate > 95 ? '#34C759' : workflow.successRate > 90 ? '#FF9500' : '#FF3B30'
                      }
                    ]}
                  />
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.analyticsSection}>
          <Text style={styles.analyticsSectionTitle}>Recent Errors</Text>
          {analyticsData.recentErrors.map((error, index) => (
            <View key={index} style={styles.errorCard}>
              <View style={styles.errorHeader}>
                <Ionicons name="warning" size={20} color="#FF3B30" />
                <Text style={styles.errorWorkflow}>{error.workflow}</Text>
                <Text style={styles.errorTimestamp}>{error.timestamp}</Text>
              </View>
              <Text style={styles.errorMessage}>{error.error}</Text>
            </View>
          ))}
        </View>

        <View style={styles.analyticsSection}>
          <Text style={styles.analyticsSectionTitle}>Optimization Recommendations</Text>

          <View style={styles.recommendationCard}>
            <View style={styles.recommendationHeader}>
              <Ionicons name="bulb" size={20} color="#FF9500" />
              <Text style={styles.recommendationTitle}>Reduce API Timeouts</Text>
            </View>
            <Text style={styles.recommendationDescription}>
              Consider increasing timeout values for external API calls in the Order Processing workflow to reduce failures.
            </Text>
          </View>

          <View style={styles.recommendationCard}>
            <View style={styles.recommendationHeader}>
              <Ionicons name="speedometer" size={20} color="#007AFF" />
              <Text style={styles.recommendationTitle}>Optimize Database Queries</Text>
            </View>
            <Text style={styles.recommendationDescription}>
              The Inventory Update workflow could benefit from query optimization to improve execution speed.
            </Text>
          </View>

          <View style={styles.recommendationCard}>
            <View style={styles.recommendationHeader}>
              <Ionicons name="shield-checkmark" size={20} color="#34C759" />
              <Text style={styles.recommendationTitle}>Add Error Handling</Text>
            </View>
            <Text style={styles.recommendationDescription}>
              Implement retry logic and better error handling in the Customer Alert workflow.
            </Text>
          </View>
        </View>
      </ScrollView>
    );
  };

  const renderEditor = () => (
    <View style={styles.editorContainer}>
      <View style={styles.editorHeader}>
        <Text style={styles.sectionTitle}>
          {selectedWorkflow ? `Editing: ${selectedWorkflow.name}` : 'Workflow Editor'}
        </Text>
        <View style={styles.editorActions}>
          <TouchableOpacity style={styles.saveButton}>
            <Ionicons name="save" size={20} color="#FFFFFF" />
            <Text style={styles.saveButtonText}>Save</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.testButton}>
            <Ionicons name="play" size={20} color="#FFFFFF" />
            <Text style={styles.testButtonText}>Test</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.editorContent}>
        <View style={styles.nodeToolbox}>
          <Text style={styles.toolboxTitle}>Node Types</Text>
          <ScrollView style={styles.nodeTypesList}>
            {nodeTypes.map((nodeType) => (
              <TouchableOpacity key={nodeType.type} style={styles.nodeTypeItem}>
                <Ionicons name={nodeType.icon as any} size={20} color={theme.colors.accent} />
                <View style={styles.nodeTypeInfo}>
                  <Text style={styles.nodeTypeName}>{nodeType.name}</Text>
                  <Text style={styles.nodeTypeDescription}>{nodeType.description}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.canvas}>
          <View style={styles.canvasHeader}>
            <Text style={styles.canvasTitle}>Workflow Canvas</Text>
            <View style={styles.canvasControls}>
              <TouchableOpacity style={styles.canvasControl}>
                <Ionicons name="add" size={20} color={theme.colors.text.primary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.canvasControl}>
                <Ionicons name="remove" size={20} color={theme.colors.text.primary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.canvasControl}>
                <Ionicons name="refresh" size={20} color={theme.colors.text.primary} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.canvasArea}>
            {selectedWorkflow ? (
              <View style={styles.workflowNodes}>
                {selectedWorkflow.nodes.map((node) => (
                  <View key={node.id} style={[
                    styles.workflowNode,
                    { 
                      left: node.position.x / 4, 
                      top: node.position.y / 4,
                      backgroundColor: node.type === 'trigger' ? '#34C759' : 
                                     node.type === 'condition' ? '#FF9500' :
                                     node.type === 'action' ? '#007AFF' : '#8E8E93'
                    }
                  ]}>
                    <Ionicons 
                      name={getNodeTypeIcon(node.type) as any} 
                      size={16} 
                      color="#FFFFFF" 
                    />
                    <Text style={styles.workflowNodeText}>{node.name}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.canvasPlaceholder}>
                <Ionicons name="git-network" size={64} color={theme.colors.text.secondary} />
                <Text style={styles.canvasPlaceholderText}>Select a workflow to edit</Text>
                <Text style={styles.canvasPlaceholderSubtext}>
                  Choose a workflow from the list or create a new one to start building
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </View>
  );

  const renderTemplates = () => (
    <ScrollView style={styles.templatesContainer}>
      <View style={styles.templatesHeader}>
        <Text style={styles.sectionTitle}>Workflow Templates</Text>
        <Text style={styles.templatesSubtitle}>Start with pre-built workflow templates</Text>
      </View>

      <View style={styles.popularTemplates}>
        <Text style={styles.popularTitle}>Popular Templates</Text>
        {templates.filter(t => t.isPopular).map((template) => (
          <View key={template.id} style={styles.templateCard}>
            <View style={styles.templateHeader}>
              <View style={styles.templateInfo}>
                <Text style={styles.templateName}>{template.name}</Text>
                <Text style={styles.templateDescription}>{template.description}</Text>
                <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(template.category) }]}>
                  <Text style={styles.categoryText}>{template.category.toUpperCase()}</Text>
                </View>
              </View>
              <View style={styles.popularBadge}>
                <Ionicons name="star" size={12} color="#FFFFFF" />
                <Text style={styles.popularText}>POPULAR</Text>
              </View>
            </View>

            <View style={styles.templateNodes}>
              <Text style={styles.templateNodesTitle}>Workflow Steps:</Text>
              <View style={styles.templateNodesList}>
                {template.nodes.slice(0, 4).map((node, index) => (
                  <View key={node.id} style={styles.templateNode}>
                    <Ionicons 
                      name={getNodeTypeIcon(node.type) as any} 
                      size={12} 
                      color={theme.colors.text.secondary} 
                    />
                    <Text style={styles.templateNodeText}>{node.name}</Text>
                  </View>
                ))}
                {template.nodes.length > 4 && (
                  <Text style={styles.moreNodes}>+{template.nodes.length - 4} more</Text>
                )}
              </View>
            </View>

            <View style={styles.templateActions}>
              <TouchableOpacity style={styles.useTemplateButton}>
                <Ionicons name="add" size={16} color="#FFFFFF" />
                <Text style={styles.useTemplateButtonText}>Use Template</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.previewTemplateButton}>
                <Ionicons name="eye" size={16} color={theme.colors.accent} />
                <Text style={styles.previewTemplateButtonText}>Preview</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.allTemplates}>
        <Text style={styles.allTemplatesTitle}>All Templates</Text>
        {templates.filter(t => !t.isPopular).map((template) => (
          <View key={template.id} style={styles.templateCard}>
            <View style={styles.templateHeader}>
              <View style={styles.templateInfo}>
                <Text style={styles.templateName}>{template.name}</Text>
                <Text style={styles.templateDescription}>{template.description}</Text>
                <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(template.category) }]}>
                  <Text style={styles.categoryText}>{template.category.toUpperCase()}</Text>
                </View>
              </View>
            </View>

            <View style={styles.templateActions}>
              <TouchableOpacity style={styles.useTemplateButton}>
                <Ionicons name="add" size={16} color="#FFFFFF" />
                <Text style={styles.useTemplateButtonText}>Use Template</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.previewTemplateButton}>
                <Ionicons name="eye" size={16} color={theme.colors.accent} />
                <Text style={styles.previewTemplateButtonText}>Preview</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const renderCreateModal = () => (
    <Modal
      visible={showCreateModal}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowCreateModal(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Create New Workflow</Text>
          <TouchableOpacity onPress={() => setShowCreateModal(false)}>
            <Ionicons name="close" size={24} color={theme.colors.text.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Workflow Name</Text>
            <TextInput
              style={styles.formInput}
              placeholder="Enter workflow name"
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Description</Text>
            <TextInput
              style={[styles.formInput, styles.textArea]}
              placeholder="Describe what this workflow does"
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Category</Text>
            <View style={styles.categoryOptions}>
              {['order', 'delivery', 'notification', 'automation', 'custom'].map((category) => (
                <TouchableOpacity key={category} style={styles.categoryOption}>
                  <Ionicons name="radio-button-off" size={20} color={theme.colors.accent} />
                  <Text style={styles.categoryOptionText}>{category}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Trigger Event</Text>
            <View style={styles.triggerOptions}>
              {nodeTypes.filter(nt => nt.category === 'trigger').map((trigger) => (
                <TouchableOpacity key={trigger.type} style={styles.triggerOption}>
                  <Ionicons name="radio-button-off" size={20} color={theme.colors.accent} />
                  <Text style={styles.triggerOptionText}>{trigger.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>

        <View style={styles.modalActions}>
          <TouchableOpacity style={styles.createWorkflowButton}>
            <Text style={styles.createWorkflowButtonText}>Create Workflow</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Workflow Editor</Text>
        <TouchableOpacity style={styles.helpButton}>
          <Ionicons name="help-circle" size={20} color="#FFFFFF" />
          <Text style={styles.helpButtonText}>Help</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabContainer}>
        {[
          { key: 'workflows', label: 'Workflows', icon: 'list' },
          { key: 'editor', label: 'Editor', icon: 'git-network' },
          { key: 'templates', label: 'Templates', icon: 'library' },
          { key: 'analytics', label: 'Analytics', icon: 'analytics' }
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key as any)}
          >
            <Ionicons 
              name={tab.icon as any} 
              size={20} 
              color={activeTab === tab.key ? theme.colors.accent : theme.colors.text.secondary} 
            />
            <Text style={[
              styles.tabText,
              { color: activeTab === tab.key ? theme.colors.accent : theme.colors.text.secondary }
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 'workflows' && renderWorkflows()}
      {activeTab === 'editor' && renderEditor()}
      {activeTab === 'templates' && renderTemplates()}
      {activeTab === 'analytics' && renderAnalytics()}

      {renderCreateModal()}
    </View>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  accessDeniedText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 16,
    textAlign: 'center',
  },
  accessDeniedSubtext: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
  backButton: {
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: theme.colors.accent,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  helpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    gap: 4,
  },
  helpButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.accent,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  workflowsContainer: {
    flex: 1,
    padding: 16,
  },
  workflowsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#34C759',
    borderRadius: 8,
    gap: 4,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  workflowStats: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  workflowCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  workflowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  workflowInfo: {
    flex: 1,
  },
  workflowName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  workflowDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
    lineHeight: 20,
  },
  workflowMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  categoryBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  categoryText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  workflowTrigger: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  workflowStatus: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  workflowMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  workflowMetric: {
    alignItems: 'center',
  },
  workflowMetricValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  workflowMetricLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  lastModified: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 16,
  },
  workflowActions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  editButton: {
    backgroundColor: '#007AFF',
  },
  activateButton: {
    backgroundColor: '#34C759',
  },
  deactivateButton: {
    backgroundColor: '#FF9500',
  },
  duplicateButton: {
    backgroundColor: '#5856D6',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 16,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
  editorContainer: {
    flex: 1,
  },
  editorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  editorActions: {
    flexDirection: 'row',
    gap: 8,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#34C759',
    borderRadius: 8,
    gap: 4,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FF9500',
    borderRadius: 8,
    gap: 4,
  },
  testButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  editorContent: {
    flex: 1,
    flexDirection: 'row',
  },
  nodeToolbox: {
    width: 200,
    backgroundColor: theme.colors.background.secondary,
    borderRightWidth: 1,
    borderRightColor: theme.colors.border,
    padding: 16,
  },
  toolboxTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  nodeTypesList: {
    flex: 1,
  },
  nodeTypeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 8,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 8,
  },
  nodeTypeInfo: {
    flex: 1,
  },
  nodeTypeName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  nodeTypeDescription: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  canvas: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  canvasHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  canvasTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  canvasControls: {
    flexDirection: 'row',
    gap: 8,
  },
  canvasControl: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  canvasArea: {
    flex: 1,
    position: 'relative',
  },
  workflowNodes: {
    flex: 1,
    position: 'relative',
  },
  workflowNode: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
    minWidth: 120,
  },
  workflowNodeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  canvasPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  canvasPlaceholderText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 16,
    textAlign: 'center',
  },
  canvasPlaceholderSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
  templatesContainer: {
    flex: 1,
    padding: 16,
  },
  templatesHeader: {
    marginBottom: 24,
  },
  templatesSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  popularTemplates: {
    marginBottom: 32,
  },
  popularTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  templateCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  templateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  templateInfo: {
    flex: 1,
  },
  templateName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  templateDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
    lineHeight: 20,
  },
  popularBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: '#FF9500',
    borderRadius: 4,
    gap: 2,
  },
  popularText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  templateNodes: {
    marginBottom: 16,
  },
  templateNodesTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  templateNodesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  templateNode: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 4,
  },
  templateNodeText: {
    fontSize: 10,
    color: theme.colors.text.secondary,
  },
  moreNodes: {
    fontSize: 10,
    color: theme.colors.text.secondary,
    fontStyle: 'italic',
  },
  templateActions: {
    flexDirection: 'row',
    gap: 8,
  },
  useTemplateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    backgroundColor: '#34C759',
    borderRadius: 6,
    gap: 4,
  },
  useTemplateButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  previewTemplateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 6,
    gap: 4,
  },
  previewTemplateButtonText: {
    color: theme.colors.accent,
    fontSize: 14,
    fontWeight: '600',
  },
  allTemplates: {
    marginBottom: 24,
  },
  allTemplatesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  analyticsContainer: {
    flex: 1,
  },
  comingSoon: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  comingSoonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 16,
    textAlign: 'center',
  },
  comingSoonSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  formSection: {
    marginBottom: 24,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  formInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: theme.colors.text.primary,
    backgroundColor: theme.colors.background.secondary,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  categoryOptions: {
    gap: 12,
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryOptionText: {
    fontSize: 14,
    color: theme.colors.text.primary,
    textTransform: 'capitalize',
  },
  triggerOptions: {
    gap: 12,
  },
  triggerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  triggerOptionText: {
    fontSize: 14,
    color: theme.colors.text.primary,
  },
  modalActions: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  createWorkflowButton: {
    paddingVertical: 16,
    backgroundColor: '#34C759',
    borderRadius: 8,
    alignItems: 'center',
  },
  createWorkflowButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  // Analytics Styles
  analyticsHeader: {
    marginBottom: 24,
  },
  analyticsSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  metricCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 8,
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  analyticsSection: {
    marginBottom: 24,
  },
  analyticsSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  chartContainer: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  chartPlaceholder: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  chartPlaceholderText: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text.primary,
    marginTop: 12,
    marginBottom: 4,
  },
  chartPlaceholderSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  workflowPerformanceCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  workflowPerformanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  workflowPerformanceName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  workflowPerformanceRate: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  workflowPerformanceStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  workflowPerformanceExecutions: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    minWidth: 100,
  },
  workflowPerformanceBar: {
    flex: 1,
    height: 6,
    backgroundColor: theme.colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  workflowPerformanceBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  errorCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderLeftWidth: 4,
    borderLeftColor: '#FF3B30',
  },
  errorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  errorWorkflow: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    flex: 1,
  },
  errorTimestamp: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  errorMessage: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    fontStyle: 'italic',
  },
  recommendationCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  recommendationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  recommendationDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
});
