import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface ComplianceFramework {
  id: string;
  name: string;
  description: string;
  type: 'regulatory' | 'industry' | 'internal' | 'certification';
  status: 'compliant' | 'non_compliant' | 'partial' | 'pending_review';
  lastAudit: string;
  nextAudit: string;
  requirements: number;
  completedRequirements: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  auditor: string;
}

interface AuditFinding {
  id: string;
  frameworkId: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'policy' | 'procedure' | 'technical' | 'documentation' | 'training';
  status: 'open' | 'in_progress' | 'resolved' | 'accepted_risk';
  discoveredDate: string;
  dueDate: string;
  assignedTo: string;
  evidence: string[];
  remediation: string;
}

interface ComplianceReport {
  id: string;
  title: string;
  framework: string;
  period: string;
  status: 'draft' | 'review' | 'approved' | 'submitted';
  createdBy: string;
  createdDate: string;
  submissionDate?: string;
  overallScore: number;
  findings: number;
  recommendations: number;
}

export default function ComplianceAuditing() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [frameworks, setFrameworks] = useState<ComplianceFramework[]>([]);
  const [findings, setFindings] = useState<AuditFinding[]>([]);
  const [reports, setReports] = useState<ComplianceReport[]>([]);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'frameworks' | 'findings' | 'reports'>('overview');

  useEffect(() => {
    loadUserData();
    loadComplianceData();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadComplianceData = async () => {
    // Mock compliance frameworks
    const mockFrameworks: ComplianceFramework[] = [
      {
        id: 'FW-001',
        name: 'GDPR',
        description: 'General Data Protection Regulation',
        type: 'regulatory',
        status: 'compliant',
        lastAudit: '2024-01-10',
        nextAudit: '2024-07-10',
        requirements: 25,
        completedRequirements: 25,
        riskLevel: 'low',
        auditor: 'External Auditor'
      },
      {
        id: 'FW-002',
        name: 'ISO 27001',
        description: 'Information Security Management',
        type: 'certification',
        status: 'partial',
        lastAudit: '2024-01-05',
        nextAudit: '2024-04-05',
        requirements: 114,
        completedRequirements: 98,
        riskLevel: 'medium',
        auditor: 'Internal Audit Team'
      },
      {
        id: 'FW-003',
        name: 'SOX',
        description: 'Sarbanes-Oxley Act',
        type: 'regulatory',
        status: 'non_compliant',
        lastAudit: '2023-12-15',
        nextAudit: '2024-03-15',
        requirements: 18,
        completedRequirements: 12,
        riskLevel: 'high',
        auditor: 'External Auditor'
      },
      {
        id: 'FW-004',
        name: 'PCI DSS',
        description: 'Payment Card Industry Data Security Standard',
        type: 'industry',
        status: 'pending_review',
        lastAudit: '2024-01-12',
        nextAudit: '2024-01-25',
        requirements: 12,
        completedRequirements: 11,
        riskLevel: 'medium',
        auditor: 'QSA Auditor'
      }
    ];

    // Mock audit findings
    const mockFindings: AuditFinding[] = [
      {
        id: 'FIND-001',
        frameworkId: 'FW-002',
        title: 'Incomplete Access Control Documentation',
        description: 'Access control procedures are not fully documented according to ISO 27001 requirements',
        severity: 'medium',
        category: 'documentation',
        status: 'in_progress',
        discoveredDate: '2024-01-05',
        dueDate: '2024-02-05',
        assignedTo: 'Security Team',
        evidence: ['Access control policy review', 'Documentation gap analysis'],
        remediation: 'Complete access control documentation and update procedures'
      },
      {
        id: 'FIND-002',
        frameworkId: 'FW-003',
        title: 'Missing Financial Controls',
        description: 'Several financial controls required by SOX are not implemented',
        severity: 'high',
        category: 'procedure',
        status: 'open',
        discoveredDate: '2023-12-15',
        dueDate: '2024-01-30',
        assignedTo: 'Finance Team',
        evidence: ['Control testing results', 'Process review findings'],
        remediation: 'Implement missing financial controls and establish monitoring procedures'
      },
      {
        id: 'FIND-003',
        frameworkId: 'FW-004',
        title: 'Encryption Key Management',
        description: 'Encryption key management procedures need improvement for PCI DSS compliance',
        severity: 'medium',
        category: 'technical',
        status: 'open',
        discoveredDate: '2024-01-12',
        dueDate: '2024-02-12',
        assignedTo: 'IT Security',
        evidence: ['Key management review', 'Technical assessment'],
        remediation: 'Enhance key management procedures and implement automated rotation'
      }
    ];

    // Mock compliance reports
    const mockReports: ComplianceReport[] = [
      {
        id: 'RPT-001',
        title: 'Q4 2023 GDPR Compliance Report',
        framework: 'GDPR',
        period: 'Q4 2023',
        status: 'approved',
        createdBy: 'Compliance Officer',
        createdDate: '2024-01-10',
        submissionDate: '2024-01-15',
        overallScore: 95,
        findings: 2,
        recommendations: 3
      },
      {
        id: 'RPT-002',
        title: 'ISO 27001 Annual Assessment',
        framework: 'ISO 27001',
        period: '2023',
        status: 'review',
        createdBy: 'Internal Auditor',
        createdDate: '2024-01-05',
        overallScore: 86,
        findings: 5,
        recommendations: 8
      },
      {
        id: 'RPT-003',
        title: 'SOX Controls Testing Report',
        framework: 'SOX',
        period: 'Q4 2023',
        status: 'draft',
        createdBy: 'Finance Auditor',
        createdDate: '2023-12-20',
        overallScore: 67,
        findings: 8,
        recommendations: 12
      }
    ];

    setFrameworks(mockFrameworks);
    setFindings(mockFindings);
    setReports(mockReports);
  };

  if (!permissionService.hasPermission('compliance_auditing')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="document-text" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Compliance Auditing Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires compliance auditing permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return '#34C759';
      case 'non_compliant': return '#FF3B30';
      case 'partial': return '#FF9500';
      case 'pending_review': return '#5856D6';
      case 'open': return '#FF3B30';
      case 'in_progress': return '#FF9500';
      case 'resolved': return '#34C759';
      case 'accepted_risk': return '#8E8E93';
      case 'draft': return '#8E8E93';
      case 'review': return '#FF9500';
      case 'approved': return '#34C759';
      case 'submitted': return '#5856D6';
      default: return theme.colors.text.secondary;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return '#34C759';
      case 'medium': return '#FF9500';
      case 'high': return '#FF3B30';
      case 'critical': return '#8B0000';
      default: return theme.colors.text.secondary;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'regulatory': return 'library';
      case 'industry': return 'business';
      case 'internal': return 'home';
      case 'certification': return 'ribbon';
      default: return 'document-text';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'policy': return 'document';
      case 'procedure': return 'list';
      case 'technical': return 'code';
      case 'documentation': return 'folder';
      case 'training': return 'school';
      default: return 'alert-circle';
    }
  };

  const renderOverviewTab = () => (
    <View style={styles.tabContent}>
      {/* Compliance Summary */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Compliance Overview</Text>
        <View style={styles.summaryStats}>
          <View style={styles.summaryStat}>
            <Text style={styles.summaryStatValue}>
              {frameworks.filter(f => f.status === 'compliant').length}/{frameworks.length}
            </Text>
            <Text style={styles.summaryStatLabel}>Compliant</Text>
          </View>
          <View style={styles.summaryStat}>
            <Text style={styles.summaryStatValue}>
              {findings.filter(f => f.status === 'open').length}
            </Text>
            <Text style={styles.summaryStatLabel}>Open Findings</Text>
          </View>
          <View style={styles.summaryStat}>
            <Text style={styles.summaryStatValue}>
              {frameworks.filter(f => f.riskLevel === 'high' || f.riskLevel === 'critical').length}
            </Text>
            <Text style={styles.summaryStatLabel}>High Risk</Text>
          </View>
        </View>
      </View>

      {/* Framework Status */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Framework Status</Text>
        {frameworks.map((framework) => (
          <View key={framework.id} style={styles.frameworkCard}>
            <View style={styles.frameworkHeader}>
              <View style={styles.frameworkInfo}>
                <View style={styles.frameworkIcon}>
                  <Ionicons 
                    name={getTypeIcon(framework.type) as any} 
                    size={20} 
                    color="#FFFFFF" 
                  />
                </View>
                <View style={styles.frameworkDetails}>
                  <Text style={styles.frameworkName}>{framework.name}</Text>
                  <Text style={styles.frameworkDescription}>{framework.description}</Text>
                  <Text style={styles.frameworkAuditor}>Auditor: {framework.auditor}</Text>
                </View>
              </View>
              <View style={styles.frameworkMeta}>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(framework.status) }]}>
                  <Text style={styles.statusText}>{framework.status.replace('_', ' ').toUpperCase()}</Text>
                </View>
                <View style={[styles.riskBadge, { backgroundColor: getSeverityColor(framework.riskLevel) }]}>
                  <Text style={styles.riskText}>{framework.riskLevel.toUpperCase()}</Text>
                </View>
              </View>
            </View>
            
            <View style={styles.frameworkProgress}>
              <Text style={styles.progressLabel}>
                Requirements: {framework.completedRequirements}/{framework.requirements}
              </Text>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { 
                      width: `${(framework.completedRequirements / framework.requirements) * 100}%`,
                      backgroundColor: getStatusColor(framework.status)
                    }
                  ]} 
                />
              </View>
            </View>

            <View style={styles.frameworkDates}>
              <Text style={styles.dateText}>
                Last Audit: {new Date(framework.lastAudit).toLocaleDateString()}
              </Text>
              <Text style={styles.dateText}>
                Next Audit: {new Date(framework.nextAudit).toLocaleDateString()}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* Recent Findings */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Findings</Text>
          <TouchableOpacity onPress={() => setSelectedTab('findings')}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>
        {findings.filter(f => f.status === 'open' || f.status === 'in_progress').slice(0, 3).map((finding) => (
          <View key={finding.id} style={styles.findingCard}>
            <View style={styles.findingHeader}>
              <View style={styles.findingInfo}>
                <View style={styles.findingIcon}>
                  <Ionicons 
                    name={getCategoryIcon(finding.category) as any} 
                    size={20} 
                    color="#FFFFFF" 
                  />
                </View>
                <View style={styles.findingDetails}>
                  <Text style={styles.findingTitle}>{finding.title}</Text>
                  <Text style={styles.findingDescription}>{finding.description}</Text>
                  <Text style={styles.findingAssigned}>Assigned to: {finding.assignedTo}</Text>
                </View>
              </View>
              <View style={styles.findingMeta}>
                <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(finding.severity) }]}>
                  <Text style={styles.severityText}>{finding.severity.toUpperCase()}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(finding.status) }]}>
                  <Text style={styles.statusText}>{finding.status.replace('_', ' ').toUpperCase()}</Text>
                </View>
              </View>
            </View>
            
            <Text style={styles.findingDue}>
              Due: {new Date(finding.dueDate).toLocaleDateString()}
            </Text>
          </View>
        ))}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="add" size={24} color="#007AFF" />
            <Text style={styles.actionButtonText}>New Audit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="document-text" size={24} color="#34C759" />
            <Text style={styles.actionButtonText}>Generate Report</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="analytics" size={24} color="#FF9500" />
            <Text style={styles.actionButtonText}>Compliance Dashboard</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="settings" size={24} color="#5856D6" />
            <Text style={styles.actionButtonText}>Framework Settings</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderFrameworksTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Compliance Frameworks ({frameworks.length})</Text>
        <TouchableOpacity style={styles.addButton}>
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>

      {frameworks.map((framework) => (
        <View key={framework.id} style={styles.frameworkCard}>
          <View style={styles.frameworkHeader}>
            <View style={styles.frameworkInfo}>
              <View style={styles.frameworkIcon}>
                <Ionicons 
                  name={getTypeIcon(framework.type) as any} 
                  size={20} 
                  color="#FFFFFF" 
                />
              </View>
              <View style={styles.frameworkDetails}>
                <Text style={styles.frameworkName}>{framework.name}</Text>
                <Text style={styles.frameworkDescription}>{framework.description}</Text>
                <Text style={styles.frameworkType}>Type: {framework.type.replace('_', ' ')}</Text>
                <Text style={styles.frameworkAuditor}>Auditor: {framework.auditor}</Text>
              </View>
            </View>
            <View style={styles.frameworkMeta}>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(framework.status) }]}>
                <Text style={styles.statusText}>{framework.status.replace('_', ' ').toUpperCase()}</Text>
              </View>
              <View style={[styles.riskBadge, { backgroundColor: getSeverityColor(framework.riskLevel) }]}>
                <Text style={styles.riskText}>{framework.riskLevel.toUpperCase()}</Text>
              </View>
            </View>
          </View>
          
          <View style={styles.frameworkProgress}>
            <Text style={styles.progressLabel}>
              Requirements: {framework.completedRequirements}/{framework.requirements} 
              ({Math.round((framework.completedRequirements / framework.requirements) * 100)}%)
            </Text>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { 
                    width: `${(framework.completedRequirements / framework.requirements) * 100}%`,
                    backgroundColor: getStatusColor(framework.status)
                  }
                ]} 
              />
            </View>
          </View>

          <View style={styles.frameworkDates}>
            <Text style={styles.dateText}>
              Last Audit: {new Date(framework.lastAudit).toLocaleDateString()}
            </Text>
            <Text style={styles.dateText}>
              Next Audit: {new Date(framework.nextAudit).toLocaleDateString()}
            </Text>
          </View>

          <View style={styles.frameworkActions}>
            <TouchableOpacity style={styles.frameworkActionButton}>
              <Ionicons name="eye" size={16} color="#007AFF" />
              <Text style={styles.frameworkActionText}>View</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.frameworkActionButton}>
              <Ionicons name="create" size={16} color="#34C759" />
              <Text style={styles.frameworkActionText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.frameworkActionButton}>
              <Ionicons name="analytics" size={16} color="#FF9500" />
              <Text style={styles.frameworkActionText}>Audit</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Compliance Auditing</Text>
        <TouchableOpacity style={styles.reportButton}>
          <Ionicons name="document-text" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.tabSelector}>
        {[
          { key: 'overview', label: 'Overview', icon: 'grid' },
          { key: 'frameworks', label: 'Frameworks', icon: 'library' },
          { key: 'findings', label: 'Findings', icon: 'alert-circle' },
          { key: 'reports', label: 'Reports', icon: 'document-text' }
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tabButton,
              selectedTab === tab.key && styles.tabButtonActive
            ]}
            onPress={() => setSelectedTab(tab.key as any)}
          >
            <Ionicons 
              name={tab.icon as any} 
              size={16} 
              color={selectedTab === tab.key ? '#FFFFFF' : theme.colors.text.primary} 
            />
            <Text style={[
              styles.tabButtonText,
              { color: selectedTab === tab.key ? '#FFFFFF' : theme.colors.text.primary }
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {selectedTab === 'overview' && renderOverviewTab()}
        {selectedTab === 'frameworks' && renderFrameworksTab()}
        {/* Additional tabs would be implemented here */}
      </ScrollView>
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
    padding: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  reportButton: {
    padding: 8,
  },
  tabSelector: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 4,
  },
  tabButtonActive: {
    backgroundColor: theme.colors.accent,
  },
  tabButtonText: {
    fontSize: 10,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  tabContent: {
    flex: 1,
  },
  summaryCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryStat: {
    alignItems: 'center',
  },
  summaryStatValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  summaryStatLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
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
  viewAllText: {
    fontSize: 14,
    color: theme.colors.accent,
    fontWeight: '600',
  },
  frameworkCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  frameworkHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  frameworkInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  frameworkIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#5856D6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  frameworkDetails: {
    flex: 1,
  },
  frameworkName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  frameworkDescription: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  frameworkType: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  frameworkAuditor: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  frameworkMeta: {
    alignItems: 'flex-end',
    gap: 4,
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
  riskBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  riskText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  frameworkProgress: {
    marginBottom: 12,
  },
  progressLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  progressBar: {
    height: 4,
    backgroundColor: theme.colors.border,
    borderRadius: 2,
  },
  progressFill: {
    height: 4,
    borderRadius: 2,
  },
  frameworkDates: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  dateText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  frameworkActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  frameworkActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 4,
  },
  frameworkActionText: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  findingCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  findingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  findingInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  findingIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FF9500',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  findingDetails: {
    flex: 1,
  },
  findingTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  findingDescription: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  findingAssigned: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  findingMeta: {
    alignItems: 'flex-end',
    gap: 4,
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  severityText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  findingDue: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 8,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionButton: {
    width: '48%',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: 8,
    textAlign: 'center',
  },
  tabHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  tabTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
