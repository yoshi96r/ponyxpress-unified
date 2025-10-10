import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet, TextInput, Modal, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface CustomReport {
  id: string;
  name: string;
  description: string;
  category: 'operational' | 'financial' | 'performance' | 'compliance' | 'custom';
  type: 'table' | 'chart' | 'dashboard' | 'summary';
  dataSource: string[];
  filters: ReportFilter[];
  columns: ReportColumn[];
  schedule: ReportSchedule | null;
  createdAt: string;
  lastRun?: string;
  isShared: boolean;
  createdBy: string;
}

interface ReportFilter {
  field: string;
  operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'between' | 'in';
  value: any;
  label: string;
}

interface ReportColumn {
  field: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'currency' | 'percentage';
  aggregation?: 'sum' | 'avg' | 'count' | 'min' | 'max';
  visible: boolean;
  sortable: boolean;
}

interface ReportSchedule {
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  time: string;
  recipients: string[];
  format: 'pdf' | 'excel' | 'csv';
  enabled: boolean;
}

interface DataSource {
  name: string;
  label: string;
  description: string;
  fields: DataField[];
  category: string;
}

interface DataField {
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'boolean' | 'currency';
  filterable: boolean;
  sortable: boolean;
}

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  config: Partial<CustomReport>;
  isPopular: boolean;
}

export default function CustomReports() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [reports, setReports] = useState<CustomReport[]>([]);
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [templates, setTemplates] = useState<ReportTemplate[]>([]);
  const [activeTab, setActiveTab] = useState<'reports' | 'builder' | 'templates' | 'scheduled'>('reports');
  const [selectedReport, setSelectedReport] = useState<CustomReport | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  useEffect(() => {
    loadUserData();
    loadReports();
    loadDataSources();
    loadTemplates();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadReports = async () => {
    // Mock custom reports data
    const mockReports: CustomReport[] = [
      {
        id: 'RPT-001',
        name: 'Daily Operations Summary',
        description: 'Comprehensive daily operations overview with key metrics',
        category: 'operational',
        type: 'dashboard',
        dataSource: ['orders', 'deliveries', 'drivers'],
        filters: [
          { field: 'date', operator: 'equals', value: 'today', label: 'Date' },
          { field: 'status', operator: 'in', value: ['completed', 'in_progress'], label: 'Status' }
        ],
        columns: [
          { field: 'total_orders', label: 'Total Orders', type: 'number', aggregation: 'count', visible: true, sortable: true },
          { field: 'completed_deliveries', label: 'Completed Deliveries', type: 'number', aggregation: 'count', visible: true, sortable: true },
          { field: 'revenue', label: 'Revenue', type: 'currency', aggregation: 'sum', visible: true, sortable: true },
          { field: 'avg_delivery_time', label: 'Avg Delivery Time', type: 'number', aggregation: 'avg', visible: true, sortable: true }
        ],
        schedule: {
          frequency: 'daily',
          time: '08:00',
          recipients: ['manager@ponyxpress.com', 'ops@ponyxpress.com'],
          format: 'pdf',
          enabled: true
        },
        createdAt: '2024-01-01T00:00:00Z',
        lastRun: '2024-01-15T08:00:00Z',
        isShared: true,
        createdBy: 'admin@ponyxpress.com'
      },
      {
        id: 'RPT-002',
        name: 'Driver Performance Analysis',
        description: 'Detailed analysis of driver performance metrics and KPIs',
        category: 'performance',
        type: 'table',
        dataSource: ['drivers', 'deliveries', 'ratings'],
        filters: [
          { field: 'date_range', operator: 'between', value: ['2024-01-01', '2024-01-31'], label: 'Date Range' },
          { field: 'driver_status', operator: 'equals', value: 'active', label: 'Driver Status' }
        ],
        columns: [
          { field: 'driver_name', label: 'Driver Name', type: 'text', visible: true, sortable: true },
          { field: 'total_deliveries', label: 'Total Deliveries', type: 'number', aggregation: 'count', visible: true, sortable: true },
          { field: 'on_time_rate', label: 'On-Time Rate', type: 'percentage', visible: true, sortable: true },
          { field: 'customer_rating', label: 'Customer Rating', type: 'number', aggregation: 'avg', visible: true, sortable: true },
          { field: 'total_revenue', label: 'Total Revenue', type: 'currency', aggregation: 'sum', visible: true, sortable: true }
        ],
        schedule: null,
        createdAt: '2024-01-05T00:00:00Z',
        lastRun: '2024-01-14T10:30:00Z',
        isShared: false,
        createdBy: 'manager@ponyxpress.com'
      },
      {
        id: 'RPT-003',
        name: 'Monthly Financial Report',
        description: 'Comprehensive monthly financial analysis and trends',
        category: 'financial',
        type: 'chart',
        dataSource: ['orders', 'payments', 'expenses'],
        filters: [
          { field: 'month', operator: 'equals', value: 'current', label: 'Month' },
          { field: 'payment_status', operator: 'equals', value: 'completed', label: 'Payment Status' }
        ],
        columns: [
          { field: 'total_revenue', label: 'Total Revenue', type: 'currency', aggregation: 'sum', visible: true, sortable: true },
          { field: 'total_expenses', label: 'Total Expenses', type: 'currency', aggregation: 'sum', visible: true, sortable: true },
          { field: 'net_profit', label: 'Net Profit', type: 'currency', visible: true, sortable: true },
          { field: 'profit_margin', label: 'Profit Margin', type: 'percentage', visible: true, sortable: true }
        ],
        schedule: {
          frequency: 'monthly',
          time: '09:00',
          recipients: ['ceo@ponyxpress.com', 'finance@ponyxpress.com'],
          format: 'excel',
          enabled: true
        },
        createdAt: '2024-01-03T00:00:00Z',
        lastRun: '2024-01-01T09:00:00Z',
        isShared: true,
        createdBy: 'finance@ponyxpress.com'
      }
    ];
    setReports(mockReports);
  };

  const loadDataSources = async () => {
    // Mock data sources
    const mockDataSources: DataSource[] = [
      {
        name: 'orders',
        label: 'Orders',
        description: 'Order data including status, customer, and financial information',
        category: 'core',
        fields: [
          { name: 'order_id', label: 'Order ID', type: 'text', filterable: true, sortable: true },
          { name: 'customer_name', label: 'Customer Name', type: 'text', filterable: true, sortable: true },
          { name: 'order_date', label: 'Order Date', type: 'date', filterable: true, sortable: true },
          { name: 'status', label: 'Status', type: 'text', filterable: true, sortable: true },
          { name: 'total_amount', label: 'Total Amount', type: 'currency', filterable: true, sortable: true },
          { name: 'delivery_address', label: 'Delivery Address', type: 'text', filterable: true, sortable: false }
        ]
      },
      {
        name: 'deliveries',
        label: 'Deliveries',
        description: 'Delivery tracking and performance data',
        category: 'operations',
        fields: [
          { name: 'delivery_id', label: 'Delivery ID', type: 'text', filterable: true, sortable: true },
          { name: 'order_id', label: 'Order ID', type: 'text', filterable: true, sortable: true },
          { name: 'driver_id', label: 'Driver ID', type: 'text', filterable: true, sortable: true },
          { name: 'pickup_time', label: 'Pickup Time', type: 'date', filterable: true, sortable: true },
          { name: 'delivery_time', label: 'Delivery Time', type: 'date', filterable: true, sortable: true },
          { name: 'delivery_status', label: 'Delivery Status', type: 'text', filterable: true, sortable: true },
          { name: 'distance', label: 'Distance (km)', type: 'number', filterable: true, sortable: true }
        ]
      },
      {
        name: 'drivers',
        label: 'Drivers',
        description: 'Driver information and performance metrics',
        category: 'personnel',
        fields: [
          { name: 'driver_id', label: 'Driver ID', type: 'text', filterable: true, sortable: true },
          { name: 'driver_name', label: 'Driver Name', type: 'text', filterable: true, sortable: true },
          { name: 'email', label: 'Email', type: 'text', filterable: true, sortable: true },
          { name: 'phone', label: 'Phone', type: 'text', filterable: true, sortable: true },
          { name: 'status', label: 'Status', type: 'text', filterable: true, sortable: true },
          { name: 'rating', label: 'Rating', type: 'number', filterable: true, sortable: true },
          { name: 'total_deliveries', label: 'Total Deliveries', type: 'number', filterable: true, sortable: true }
        ]
      },
      {
        name: 'customers',
        label: 'Customers',
        description: 'Customer information and order history',
        category: 'customers',
        fields: [
          { name: 'customer_id', label: 'Customer ID', type: 'text', filterable: true, sortable: true },
          { name: 'customer_name', label: 'Customer Name', type: 'text', filterable: true, sortable: true },
          { name: 'email', label: 'Email', type: 'text', filterable: true, sortable: true },
          { name: 'registration_date', label: 'Registration Date', type: 'date', filterable: true, sortable: true },
          { name: 'total_orders', label: 'Total Orders', type: 'number', filterable: true, sortable: true },
          { name: 'lifetime_value', label: 'Lifetime Value', type: 'currency', filterable: true, sortable: true }
        ]
      }
    ];
    setDataSources(mockDataSources);
  };

  const loadTemplates = async () => {
    // Mock report templates
    const mockTemplates: ReportTemplate[] = [
      {
        id: 'TPL-001',
        name: 'Daily Operations Dashboard',
        description: 'Standard daily operations overview',
        category: 'operational',
        isPopular: true,
        config: {
          type: 'dashboard',
          dataSource: ['orders', 'deliveries'],
          filters: [
            { field: 'date', operator: 'equals', value: 'today', label: 'Date' }
          ]
        }
      },
      {
        id: 'TPL-002',
        name: 'Driver Performance Report',
        description: 'Standard driver performance analysis',
        category: 'performance',
        isPopular: true,
        config: {
          type: 'table',
          dataSource: ['drivers', 'deliveries'],
          filters: [
            { field: 'date_range', operator: 'between', value: ['last_30_days'], label: 'Date Range' }
          ]
        }
      },
      {
        id: 'TPL-003',
        name: 'Customer Analysis Report',
        description: 'Customer behavior and order patterns',
        category: 'customer',
        isPopular: false,
        config: {
          type: 'chart',
          dataSource: ['customers', 'orders'],
          filters: [
            { field: 'registration_date', operator: 'greater_than', value: 'last_90_days', label: 'Registration Date' }
          ]
        }
      }
    ];
    setTemplates(mockTemplates);
  };

  if (!permissionService.hasPermission('custom_reports')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="document-text" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Custom Reports Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires custom reports permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'operational': return '#007AFF';
      case 'financial': return '#34C759';
      case 'performance': return '#FF9500';
      case 'compliance': return '#5856D6';
      case 'custom': return '#8E8E93';
      default: return theme.colors.text.secondary;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'table': return 'list';
      case 'chart': return 'bar-chart';
      case 'dashboard': return 'grid';
      case 'summary': return 'document-text';
      default: return 'document';
    }
  };

  const handleReportAction = (reportId: string, action: 'run' | 'edit' | 'duplicate' | 'share' | 'delete' | 'schedule') => {
    const report = reports.find(r => r.id === reportId);
    if (!report) return;

    switch (action) {
      case 'run':
        Alert.alert('Running Report', `Generating ${report.name}...`);
        // Simulate report generation
        setTimeout(() => {
          setReports(prev => prev.map(r => 
            r.id === reportId ? { ...r, lastRun: new Date().toISOString() } : r
          ));
          Alert.alert('Report Generated', `${report.name} has been generated successfully`);
        }, 2000);
        break;
      case 'edit':
        setSelectedReport(report);
        setActiveTab('builder');
        break;
      case 'duplicate':
        const duplicatedReport = {
          ...report,
          id: `RPT-${Date.now()}`,
          name: `${report.name} (Copy)`,
          createdAt: new Date().toISOString(),
          lastRun: undefined,
          createdBy: user?.email || 'current_user'
        };
        setReports(prev => [...prev, duplicatedReport]);
        Alert.alert('Report Duplicated', `Created a copy of ${report.name}`);
        break;
      case 'share':
        setReports(prev => prev.map(r => 
          r.id === reportId ? { ...r, isShared: !r.isShared } : r
        ));
        Alert.alert('Sharing Updated', `${report.name} sharing has been ${report.isShared ? 'disabled' : 'enabled'}`);
        break;
      case 'schedule':
        setSelectedReport(report);
        setShowScheduleModal(true);
        break;
      case 'delete':
        Alert.alert(
          'Delete Report',
          `Are you sure you want to delete ${report.name}?`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: () => {
                setReports(prev => prev.filter(r => r.id !== reportId));
                Alert.alert('Report Deleted', `${report.name} has been deleted`);
              }
            }
          ]
        );
        break;
    }
  };

  const renderReports = () => (
    <ScrollView style={styles.reportsContainer}>
      <View style={styles.reportsHeader}>
        <Text style={styles.sectionTitle}>My Reports</Text>
        <TouchableOpacity 
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.createButtonText}>Create Report</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.reportStats}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{reports.length}</Text>
          <Text style={styles.statLabel}>Total Reports</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{reports.filter(r => r.schedule?.enabled).length}</Text>
          <Text style={styles.statLabel}>Scheduled</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{reports.filter(r => r.isShared).length}</Text>
          <Text style={styles.statLabel}>Shared</Text>
        </View>
      </View>

      {reports.map((report) => (
        <View key={report.id} style={styles.reportCard}>
          <View style={styles.reportHeader}>
            <View style={styles.reportInfo}>
              <Text style={styles.reportName}>{report.name}</Text>
              <Text style={styles.reportDescription}>{report.description}</Text>
              <View style={styles.reportMeta}>
                <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(report.category) }]}>
                  <Text style={styles.categoryText}>{report.category.toUpperCase()}</Text>
                </View>
                <View style={styles.typeBadge}>
                  <Ionicons name={getTypeIcon(report.type) as any} size={12} color={theme.colors.text.secondary} />
                  <Text style={styles.typeText}>{report.type}</Text>
                </View>
                {report.isShared && (
                  <View style={styles.sharedBadge}>
                    <Ionicons name="share" size={12} color="#FFFFFF" />
                    <Text style={styles.sharedText}>SHARED</Text>
                  </View>
                )}
              </View>
            </View>
            <TouchableOpacity
              style={styles.runButton}
              onPress={() => handleReportAction(report.id, 'run')}
            >
              <Ionicons name="play" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.reportDetails}>
            <Text style={styles.reportDetail}>
              Data Sources: {report.dataSource.join(', ')}
            </Text>
            <Text style={styles.reportDetail}>
              Filters: {report.filters.length} active
            </Text>
            <Text style={styles.reportDetail}>
              Columns: {report.columns.filter(c => c.visible).length} visible
            </Text>
            {report.lastRun && (
              <Text style={styles.reportDetail}>
                Last run: {new Date(report.lastRun).toLocaleString()}
              </Text>
            )}
            {report.schedule?.enabled && (
              <Text style={styles.reportDetail}>
                Scheduled: {report.schedule.frequency} at {report.schedule.time}
              </Text>
            )}
          </View>

          <View style={styles.reportActions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.editButton]}
              onPress={() => handleReportAction(report.id, 'edit')}
            >
              <Ionicons name="pencil" size={16} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.duplicateButton]}
              onPress={() => handleReportAction(report.id, 'duplicate')}
            >
              <Ionicons name="copy" size={16} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Duplicate</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.scheduleButton]}
              onPress={() => handleReportAction(report.id, 'schedule')}
            >
              <Ionicons name="time" size={16} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Schedule</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.shareButton]}
              onPress={() => handleReportAction(report.id, 'share')}
            >
              <Ionicons name="share" size={16} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Share</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton]}
              onPress={() => handleReportAction(report.id, 'delete')}
            >
              <Ionicons name="trash" size={16} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {reports.length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="document-text-outline" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.emptyStateText}>No Custom Reports</Text>
          <Text style={styles.emptyStateSubtext}>Create your first custom report to analyze your data</Text>
        </View>
      )}
    </ScrollView>
  );

  const renderBuilder = () => (
    <View style={styles.builderContainer}>
      <View style={styles.builderHeader}>
        <Text style={styles.sectionTitle}>
          {selectedReport ? `Editing: ${selectedReport.name}` : 'Report Builder'}
        </Text>
        <View style={styles.builderActions}>
          <TouchableOpacity style={styles.saveButton}>
            <Ionicons name="save" size={20} color="#FFFFFF" />
            <Text style={styles.saveButtonText}>Save</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.previewButton}>
            <Ionicons name="eye" size={20} color="#FFFFFF" />
            <Text style={styles.previewButtonText}>Preview</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.builderContent}>
        <View style={styles.builderSection}>
          <Text style={styles.builderSectionTitle}>Data Sources</Text>
          <View style={styles.dataSourcesList}>
            {dataSources.map((source) => (
              <TouchableOpacity key={source.name} style={styles.dataSourceItem}>
                <Ionicons name="database" size={20} color={theme.colors.accent} />
                <View style={styles.dataSourceInfo}>
                  <Text style={styles.dataSourceName}>{source.label}</Text>
                  <Text style={styles.dataSourceDescription}>{source.description}</Text>
                  <Text style={styles.dataSourceFields}>{source.fields.length} fields available</Text>
                </View>
                <Ionicons 
                  name={selectedReport?.dataSource.includes(source.name) ? "checkbox" : "square-outline"} 
                  size={20} 
                  color={theme.colors.accent} 
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.builderSection}>
          <Text style={styles.builderSectionTitle}>Report Configuration</Text>
          <View style={styles.configForm}>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Report Name</Text>
              <TextInput
                style={styles.formInput}
                placeholder="Enter report name"
                defaultValue={selectedReport?.name}
              />
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Description</Text>
              <TextInput
                style={[styles.formInput, styles.textArea]}
                placeholder="Describe your report"
                multiline
                numberOfLines={3}
                defaultValue={selectedReport?.description}
              />
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Report Type</Text>
              <View style={styles.typeOptions}>
                {['table', 'chart', 'dashboard', 'summary'].map((type) => (
                  <TouchableOpacity key={type} style={styles.typeOption}>
                    <Ionicons 
                      name={selectedReport?.type === type ? "radio-button-on" : "radio-button-off"} 
                      size={20} 
                      color={theme.colors.accent} 
                    />
                    <Text style={styles.typeOptionText}>{type}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </View>

        <View style={styles.builderSection}>
          <Text style={styles.builderSectionTitle}>Filters & Columns</Text>
          <View style={styles.filtersColumns}>
            <Text style={styles.subsectionTitle}>Active Filters</Text>
            {selectedReport?.filters.map((filter, index) => (
              <View key={index} style={styles.filterItem}>
                <Text style={styles.filterText}>
                  {filter.label} {filter.operator} {filter.value}
                </Text>
                <TouchableOpacity>
                  <Ionicons name="close" size={16} color="#FF3B30" />
                </TouchableOpacity>
              </View>
            )) || (
              <Text style={styles.noFiltersText}>No filters configured</Text>
            )}

            <TouchableOpacity style={styles.addFilterButton}>
              <Ionicons name="add" size={16} color={theme.colors.accent} />
              <Text style={styles.addFilterText}>Add Filter</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );

  const renderTemplates = () => (
    <ScrollView style={styles.templatesContainer}>
      <View style={styles.templatesHeader}>
        <Text style={styles.sectionTitle}>Report Templates</Text>
        <Text style={styles.templatesSubtitle}>Start with pre-built report templates</Text>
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

  const renderScheduled = () => (
    <ScrollView style={styles.scheduledContainer}>
      <View style={styles.scheduledHeader}>
        <Text style={styles.sectionTitle}>Scheduled Reports</Text>
        <Text style={styles.scheduledSubtitle}>Automatically generated reports</Text>
      </View>

      {reports.filter(r => r.schedule?.enabled).map((report) => (
        <View key={report.id} style={styles.scheduledReportCard}>
          <View style={styles.scheduledReportHeader}>
            <View style={styles.scheduledReportInfo}>
              <Text style={styles.scheduledReportName}>{report.name}</Text>
              <Text style={styles.scheduledReportFrequency}>
                {report.schedule?.frequency} at {report.schedule?.time}
              </Text>
              <Text style={styles.scheduledReportRecipients}>
                Recipients: {report.schedule?.recipients.join(', ')}
              </Text>
            </View>
            <View style={styles.scheduledReportStatus}>
              <View style={styles.enabledBadge}>
                <Text style={styles.enabledText}>ENABLED</Text>
              </View>
            </View>
          </View>

          <View style={styles.scheduledReportActions}>
            <TouchableOpacity style={styles.runNowButton}>
              <Ionicons name="play" size={16} color="#FFFFFF" />
              <Text style={styles.runNowButtonText}>Run Now</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.editScheduleButton}>
              <Ionicons name="pencil" size={16} color="#FFFFFF" />
              <Text style={styles.editScheduleButtonText}>Edit Schedule</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.disableButton}>
              <Ionicons name="pause" size={16} color="#FFFFFF" />
              <Text style={styles.disableButtonText}>Disable</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {reports.filter(r => r.schedule?.enabled).length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="time-outline" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.emptyStateText}>No Scheduled Reports</Text>
          <Text style={styles.emptyStateSubtext}>Set up automatic report generation by scheduling your reports</Text>
        </View>
      )}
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
          <Text style={styles.modalTitle}>Create New Report</Text>
          <TouchableOpacity onPress={() => setShowCreateModal(false)}>
            <Ionicons name="close" size={24} color={theme.colors.text.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <View style={styles.createOptions}>
            <TouchableOpacity style={styles.createOption}>
              <Ionicons name="construct" size={32} color={theme.colors.accent} />
              <Text style={styles.createOptionTitle}>Build from Scratch</Text>
              <Text style={styles.createOptionDescription}>Create a custom report with full control</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.createOption}>
              <Ionicons name="library" size={32} color={theme.colors.accent} />
              <Text style={styles.createOptionTitle}>Use Template</Text>
              <Text style={styles.createOptionDescription}>Start with a pre-built template</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.createOption}>
              <Ionicons name="copy" size={32} color={theme.colors.accent} />
              <Text style={styles.createOptionTitle}>Duplicate Existing</Text>
              <Text style={styles.createOptionDescription}>Copy and modify an existing report</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Custom Reports</Text>
        <TouchableOpacity style={styles.helpButton}>
          <Ionicons name="help-circle" size={20} color="#FFFFFF" />
          <Text style={styles.helpButtonText}>Help</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabContainer}>
        {[
          { key: 'reports', label: 'Reports', icon: 'document-text' },
          { key: 'builder', label: 'Builder', icon: 'construct' },
          { key: 'templates', label: 'Templates', icon: 'library' },
          { key: 'scheduled', label: 'Scheduled', icon: 'time' }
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

      {activeTab === 'reports' && renderReports()}
      {activeTab === 'builder' && renderBuilder()}
      {activeTab === 'templates' && renderTemplates()}
      {activeTab === 'scheduled' && renderScheduled()}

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
  reportsContainer: {
    flex: 1,
    padding: 16,
  },
  reportsHeader: {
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
  reportStats: {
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
  reportCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  reportInfo: {
    flex: 1,
  },
  reportName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  reportDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
    lineHeight: 20,
  },
  reportMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    flexWrap: 'wrap',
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
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 4,
    gap: 2,
  },
  typeText: {
    fontSize: 8,
    color: theme.colors.text.secondary,
    textTransform: 'uppercase',
  },
  sharedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: '#5856D6',
    borderRadius: 4,
    gap: 2,
  },
  sharedText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  runButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#34C759',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportDetails: {
    marginBottom: 16,
  },
  reportDetail: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  reportActions: {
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
  duplicateButton: {
    backgroundColor: '#5856D6',
  },
  scheduleButton: {
    backgroundColor: '#FF9500',
  },
  shareButton: {
    backgroundColor: '#34C759',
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
  builderContainer: {
    flex: 1,
  },
  builderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  builderActions: {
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
  previewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    gap: 4,
  },
  previewButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  builderContent: {
    flex: 1,
    padding: 16,
  },
  builderSection: {
    marginBottom: 32,
  },
  builderSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  dataSourcesList: {
    gap: 12,
  },
  dataSourceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 12,
  },
  dataSourceInfo: {
    flex: 1,
  },
  dataSourceName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  dataSourceDescription: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  dataSourceFields: {
    fontSize: 10,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  configForm: {
    gap: 16,
  },
  formGroup: {
    gap: 8,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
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
  typeOptions: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  typeOptionText: {
    fontSize: 14,
    color: theme.colors.text.primary,
    textTransform: 'capitalize',
  },
  filtersColumns: {
    gap: 16,
  },
  subsectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  filterItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 6,
    padding: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  filterText: {
    fontSize: 12,
    color: theme.colors.text.primary,
  },
  noFiltersText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    fontStyle: 'italic',
  },
  addFilterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
  },
  addFilterText: {
    fontSize: 14,
    color: theme.colors.accent,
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
  scheduledContainer: {
    flex: 1,
    padding: 16,
  },
  scheduledHeader: {
    marginBottom: 24,
  },
  scheduledSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  scheduledReportCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  scheduledReportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  scheduledReportInfo: {
    flex: 1,
  },
  scheduledReportName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  scheduledReportFrequency: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  scheduledReportRecipients: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  scheduledReportStatus: {
    alignItems: 'flex-end',
  },
  enabledBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#34C759',
    borderRadius: 4,
  },
  enabledText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  scheduledReportActions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  runNowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#34C759',
    borderRadius: 6,
    gap: 4,
  },
  runNowButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  editScheduleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#007AFF',
    borderRadius: 6,
    gap: 4,
  },
  editScheduleButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  disableButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FF9500',
    borderRadius: 6,
    gap: 4,
  },
  disableButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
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
  createOptions: {
    gap: 16,
  },
  createOption: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  createOptionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 12,
  },
  createOptionDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
    textAlign: 'center',
  },
});
