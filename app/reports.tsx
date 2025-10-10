import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface Report {
  id: string;
  title: string;
  description: string;
  type: 'delivery' | 'financial' | 'performance' | 'compliance' | 'operational';
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'on_demand';
  lastGenerated: string;
  status: 'ready' | 'generating' | 'scheduled' | 'error';
  size: string;
  format: 'pdf' | 'excel' | 'csv';
}

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  color: string;
}

export default function Reports() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [reports, setReports] = useState<Report[]>([]);
  const [templates, setTemplates] = useState<ReportTemplate[]>([]);
  const [selectedTab, setSelectedTab] = useState<'reports' | 'templates'>('reports');
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null);

  // Check permissions
  if (!permissionService.hasPermission('reports')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="document-text" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Reports Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>
            You need reports permissions to access this feature.
          </Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  useEffect(() => {
    loadReportsData();
  }, []);

  const loadReportsData = () => {
    // Mock reports data
    const mockReports: Report[] = [
      {
        id: '1',
        title: 'Daily Delivery Summary',
        description: 'Summary of all deliveries completed today',
        type: 'delivery',
        frequency: 'daily',
        lastGenerated: '2024-01-10T08:00:00Z',
        status: 'ready',
        size: '2.3 MB',
        format: 'pdf',
      },
      {
        id: '2',
        title: 'Weekly Performance Report',
        description: 'Driver and fleet performance metrics for the week',
        type: 'performance',
        frequency: 'weekly',
        lastGenerated: '2024-01-08T09:00:00Z',
        status: 'ready',
        size: '5.7 MB',
        format: 'excel',
      },
      {
        id: '3',
        title: 'Monthly Financial Report',
        description: 'Revenue, costs, and profit analysis for the month',
        type: 'financial',
        frequency: 'monthly',
        lastGenerated: '2024-01-01T10:00:00Z',
        status: 'ready',
        size: '8.2 MB',
        format: 'pdf',
      },
      {
        id: '4',
        title: 'Compliance Audit Report',
        description: 'Regulatory compliance status and findings',
        type: 'compliance',
        frequency: 'quarterly',
        lastGenerated: '2023-12-31T15:00:00Z',
        status: 'scheduled',
        size: '12.1 MB',
        format: 'pdf',
      },
      {
        id: '5',
        title: 'Route Optimization Analysis',
        description: 'Analysis of route efficiency and optimization opportunities',
        type: 'operational',
        frequency: 'weekly',
        lastGenerated: '2024-01-09T14:30:00Z',
        status: 'generating',
        size: 'Generating...',
        format: 'excel',
      },
    ];

    // Mock report templates
    const mockTemplates: ReportTemplate[] = [
      {
        id: '1',
        name: 'Delivery Performance',
        description: 'Track delivery times, success rates, and customer satisfaction',
        category: 'Operations',
        icon: 'cube',
        color: theme.colors.primary[500],
      },
      {
        id: '2',
        name: 'Financial Summary',
        description: 'Revenue, expenses, and profitability analysis',
        category: 'Finance',
        icon: 'card',
        color: theme.colors.success,
      },
      {
        id: '3',
        name: 'Fleet Utilization',
        description: 'Vehicle usage, maintenance, and efficiency metrics',
        category: 'Fleet',
        icon: 'car',
        color: '#FF6B35',
      },
      {
        id: '4',
        name: 'Driver Analytics',
        description: 'Individual and team performance metrics',
        category: 'HR',
        icon: 'person',
        color: theme.colors.warning,
      },
      {
        id: '5',
        name: 'Customer Insights',
        description: 'Customer behavior, preferences, and feedback analysis',
        category: 'Customer',
        icon: 'people',
        color: '#8B5CF6',
      },
      {
        id: '6',
        name: 'Compliance Status',
        description: 'Regulatory compliance tracking and audit preparation',
        category: 'Compliance',
        icon: 'shield-checkmark',
        color: theme.colors.error,
      },
    ];

    setReports(mockReports);
    setTemplates(mockTemplates);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ready': return theme.colors.success;
      case 'generating': return theme.colors.primary[500];
      case 'scheduled': return theme.colors.warning;
      case 'error': return theme.colors.error;
      default: return theme.colors.text.secondary;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ready': return 'checkmark-circle';
      case 'generating': return 'sync';
      case 'scheduled': return 'time';
      case 'error': return 'alert-circle';
      default: return 'help-circle';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'delivery': return theme.colors.primary[500];
      case 'financial': return theme.colors.success;
      case 'performance': return '#FF6B35';
      case 'compliance': return theme.colors.error;
      case 'operational': return theme.colors.warning;
      default: return theme.colors.text.secondary;
    }
  };

  const downloadReport = (report: Report) => {
    if (report.status !== 'ready') {
      Alert.alert('Report Not Ready', 'This report is not ready for download yet.');
      return;
    }

    Alert.alert(
      'Download Report',
      `Download ${report.title} (${report.size})?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Download', onPress: () => {
          Alert.alert('Success', 'Report downloaded successfully!');
        }},
      ]
    );
  };

  const generateReport = (template: ReportTemplate) => {
    setSelectedTemplate(template);
    setShowGenerateModal(true);
  };

  const confirmGenerate = () => {
    if (!selectedTemplate) return;

    Alert.alert(
      'Generate Report',
      `Generate ${selectedTemplate.name} report?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Generate', onPress: () => {
          setShowGenerateModal(false);
          Alert.alert('Success', 'Report generation started. You will be notified when it\'s ready.');
        }},
      ]
    );
  };

  const renderReportCard = (report: Report) => (
    <View key={report.id} style={styles.reportCard}>
      <View style={styles.reportHeader}>
        <View style={styles.reportInfo}>
          <Text style={styles.reportTitle}>{report.title}</Text>
          <Text style={styles.reportDescription}>{report.description}</Text>
        </View>
        <View style={styles.reportBadges}>
          <View style={[styles.typeBadge, { backgroundColor: getTypeColor(report.type) }]}>
            <Text style={styles.badgeText}>{report.type.toUpperCase()}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(report.status) }]}>
            <Ionicons name={getStatusIcon(report.status) as any} size={12} color="#fff" />
            <Text style={styles.badgeText}>{report.status.replace('_', ' ').toUpperCase()}</Text>
          </View>
        </View>
      </View>
      <View style={styles.reportDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="calendar" size={16} color={theme.colors.text.secondary} />
          <Text style={styles.detailText}>
            Frequency: {report.frequency.replace('_', ' ')}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="time" size={16} color={theme.colors.text.secondary} />
          <Text style={styles.detailText}>
            Last Generated: {new Date(report.lastGenerated).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="document" size={16} color={theme.colors.text.secondary} />
          <Text style={styles.detailText}>
            Format: {report.format.toUpperCase()} • Size: {report.size}
          </Text>
        </View>
      </View>
      <View style={styles.reportActions}>
        <TouchableOpacity
          style={[styles.actionButton, report.status !== 'ready' && styles.disabledButton]}
          onPress={() => downloadReport(report)}
          disabled={report.status !== 'ready'}
        >
          <Ionicons name="download" size={16} color={report.status === 'ready' ? theme.colors.primary[500] : theme.colors.text.secondary} />
          <Text style={[styles.actionButtonText, report.status !== 'ready' && styles.disabledText]}>
            Download
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="eye" size={16} color={theme.colors.primary[500]} />
          <Text style={styles.actionButtonText}>Preview</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="share" size={16} color={theme.colors.primary[500]} />
          <Text style={styles.actionButtonText}>Share</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderTemplateCard = (template: ReportTemplate) => (
    <View key={template.id} style={styles.templateCard}>
      <View style={styles.templateHeader}>
        <View style={[styles.templateIcon, { backgroundColor: template.color + '20' }]}>
          <Ionicons name={template.icon as any} size={24} color={template.color} />
        </View>
        <View style={styles.templateInfo}>
          <Text style={styles.templateName}>{template.name}</Text>
          <Text style={styles.templateCategory}>{template.category}</Text>
        </View>
        <TouchableOpacity
          style={[styles.generateButton, { backgroundColor: template.color }]}
          onPress={() => generateReport(template)}
        >
          <Ionicons name="add" size={16} color="#fff" />
          <Text style={styles.generateButtonText}>Generate</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.templateDescription}>{template.description}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reports</Text>
        <TouchableOpacity style={styles.settingsButton}>
          <Ionicons name="settings" size={24} color={theme.colors.primary[500]} />
        </TouchableOpacity>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'reports' && styles.activeTab]}
          onPress={() => setSelectedTab('reports')}
        >
          <Text style={[styles.tabText, selectedTab === 'reports' && styles.activeTabText]}>
            Generated Reports ({reports.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'templates' && styles.activeTab]}
          onPress={() => setSelectedTab('templates')}
        >
          <Text style={[styles.tabText, selectedTab === 'templates' && styles.activeTabText]}>
            Templates ({templates.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {selectedTab === 'reports' ? (
          <View style={styles.section}>
            {reports.map(renderReportCard)}
          </View>
        ) : (
          <View style={styles.section}>
            {templates.map(renderTemplateCard)}
          </View>
        )}
      </ScrollView>

      {/* Generate Report Modal */}
      <Modal
        visible={showGenerateModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowGenerateModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowGenerateModal(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Generate Report</Text>
            <TouchableOpacity onPress={confirmGenerate}>
              <Text style={styles.generateText}>Generate</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalContent}>
            {selectedTemplate && (
              <>
                <View style={styles.templatePreview}>
                  <View style={[styles.templateIcon, { backgroundColor: selectedTemplate.color + '20' }]}>
                    <Ionicons name={selectedTemplate.icon as any} size={32} color={selectedTemplate.color} />
                  </View>
                  <Text style={styles.previewTitle}>{selectedTemplate.name}</Text>
                  <Text style={styles.previewDescription}>{selectedTemplate.description}</Text>
                </View>
                <View style={styles.optionsSection}>
                  <Text style={styles.optionsTitle}>Report Options</Text>

                  <View style={styles.optionGroup}>
                    <Text style={styles.optionLabel}>Date Range</Text>
                    <View style={styles.dateRangeContainer}>
                      <TouchableOpacity style={styles.dateButton}>
                        <Ionicons name="calendar" size={16} color={theme.colors.primary} />
                        <Text style={styles.dateButtonText}>Start Date</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.dateButton}>
                        <Ionicons name="calendar" size={16} color={theme.colors.primary} />
                        <Text style={styles.dateButtonText}>End Date</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.optionGroup}>
                    <Text style={styles.optionLabel}>Format</Text>
                    <View style={styles.formatOptions}>
                      {['PDF', 'Excel', 'CSV'].map((format) => (
                        <TouchableOpacity key={format} style={styles.formatButton}>
                          <Text style={styles.formatButtonText}>{format}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <View style={styles.optionGroup}>
                    <Text style={styles.optionLabel}>Filters</Text>
                    <View style={styles.filterOptions}>
                      <TouchableOpacity style={styles.filterButton}>
                        <Ionicons name="funnel" size={16} color={theme.colors.primary} />
                        <Text style={styles.filterButtonText}>Status</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.filterButton}>
                        <Ionicons name="location" size={16} color={theme.colors.primary} />
                        <Text style={styles.filterButtonText}>Location</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.filterButton}>
                        <Ionicons name="person" size={16} color={theme.colors.primary} />
                        <Text style={styles.filterButtonText}>Driver</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <TouchableOpacity style={styles.generateButton}>
                    <Ionicons name="download" size={20} color="#FFFFFF" />
                    <Text style={styles.generateButtonText}>Generate Report</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.background.secondary,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  settingsButton: {
    padding: 8,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.primary[500],
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text.secondary,
  },
  activeTabText: {
    color: theme.colors.primary[500],
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    gap: 16,
  },
  reportCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  reportInfo: {
    flex: 1,
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  reportDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
  reportBadges: {
    gap: 4,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-end',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-end',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
  reportDetails: {
    gap: 8,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  reportActions: {
    flexDirection: 'row',
    gap: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  disabledButton: {
    opacity: 0.5,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary[500],
  },
  disabledText: {
    color: theme.colors.text.secondary,
  },
  templateCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  templateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  templateIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  templateInfo: {
    flex: 1,
  },
  templateName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 2,
  },
  templateCategory: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  generateButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  templateDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  accessDeniedText: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: 16,
    textAlign: 'center',
  },
  accessDeniedSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
  backButtonText: {
    color: theme.colors.primary[500],
    fontSize: 16,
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
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  cancelText: {
    color: theme.colors.text.secondary,
    fontSize: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  generateText: {
    color: theme.colors.primary[500],
    fontSize: 16,
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  templatePreview: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    marginBottom: 24,
  },
  previewTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: 12,
    marginBottom: 8,
  },
  previewDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  optionsSection: {
    marginBottom: 24,
  },
  optionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  comingSoonText: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginTop: 40,
  },
  // Report Options Styles
  optionGroup: {
    marginBottom: 20,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  dateRangeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  dateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background.secondary,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 8,
  },
  dateButtonText: {
    fontSize: 14,
    color: theme.colors.text.primary,
    fontWeight: '500',
  },
  formatOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  formatButton: {
    flex: 1,
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  formatButtonText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.secondary,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 6,
  },
  filterButtonText: {
    fontSize: 14,
    color: theme.colors.text.primary,
    fontWeight: '500',
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    gap: 8,
    marginTop: 20,
  },
  generateButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
