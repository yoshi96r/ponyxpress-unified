import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface ComplianceItem {
  id: string;
  category: 'safety' | 'regulatory' | 'environmental' | 'quality' | 'security';
  title: string;
  description: string;
  status: 'compliant' | 'warning' | 'violation' | 'pending';
  lastChecked: string;
  nextDue: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  responsible: string;
  actions?: string[];
}

interface ComplianceStats {
  total: number;
  compliant: number;
  warnings: number;
  violations: number;
  pending: number;
  overdue: number;
}

export default function BasicComplianceTracking() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [complianceItems, setComplianceItems] = useState<ComplianceItem[]>([]);
  const [stats, setStats] = useState<ComplianceStats>({
    total: 0,
    compliant: 0,
    warnings: 0,
    violations: 0,
    pending: 0,
    overdue: 0
  });
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  useEffect(() => {
    loadUserData();
    loadComplianceData();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadComplianceData = async () => {
    // Mock compliance data
    const mockItems: ComplianceItem[] = [
      {
        id: 'DOT-001',
        category: 'regulatory',
        title: 'DOT Vehicle Inspections',
        description: 'Annual Department of Transportation vehicle safety inspections',
        status: 'compliant',
        lastChecked: '2024-01-10',
        nextDue: '2025-01-10',
        priority: 'high',
        responsible: 'Fleet Manager',
        actions: ['Schedule inspection', 'Update records', 'Submit compliance report']
      },
      {
        id: 'OSHA-001',
        category: 'safety',
        title: 'Driver Safety Training',
        description: 'OSHA-required safety training for all drivers',
        status: 'warning',
        lastChecked: '2023-12-15',
        nextDue: '2024-01-20',
        priority: 'critical',
        responsible: 'Safety Officer',
        actions: ['Schedule training sessions', 'Update training materials', 'Track completion']
      },
      {
        id: 'EPA-001',
        category: 'environmental',
        title: 'Emissions Testing',
        description: 'EPA-mandated vehicle emissions testing',
        status: 'compliant',
        lastChecked: '2024-01-05',
        nextDue: '2024-07-05',
        priority: 'medium',
        responsible: 'Environmental Coordinator'
      },
      {
        id: 'ISO-001',
        category: 'quality',
        title: 'ISO 9001 Certification',
        description: 'Quality management system certification',
        status: 'pending',
        lastChecked: '2023-11-30',
        nextDue: '2024-02-01',
        priority: 'high',
        responsible: 'Quality Manager',
        actions: ['Prepare documentation', 'Schedule audit', 'Address findings']
      },
      {
        id: 'SEC-001',
        category: 'security',
        title: 'Background Checks',
        description: 'Annual background checks for all drivers',
        status: 'violation',
        lastChecked: '2023-10-15',
        nextDue: '2024-01-15',
        priority: 'critical',
        responsible: 'HR Manager',
        actions: ['Initiate background checks', 'Review results', 'Update employee files']
      },
      {
        id: 'DOT-002',
        category: 'regulatory',
        title: 'Hours of Service Compliance',
        description: 'Driver hours of service tracking and compliance',
        status: 'compliant',
        lastChecked: '2024-01-15',
        nextDue: '2024-01-16',
        priority: 'critical',
        responsible: 'Operations Manager'
      },
      {
        id: 'SAFETY-001',
        category: 'safety',
        title: 'Vehicle Maintenance Records',
        description: 'Preventive maintenance and safety inspection records',
        status: 'warning',
        lastChecked: '2024-01-12',
        nextDue: '2024-01-18',
        priority: 'high',
        responsible: 'Maintenance Supervisor'
      },
      {
        id: 'ENV-001',
        category: 'environmental',
        title: 'Hazmat Handling Certification',
        description: 'Hazardous materials handling and transport certification',
        status: 'compliant',
        lastChecked: '2024-01-08',
        nextDue: '2024-04-08',
        priority: 'high',
        responsible: 'Safety Officer'
      }
    ];

    // Calculate stats
    const newStats: ComplianceStats = {
      total: mockItems.length,
      compliant: mockItems.filter(item => item.status === 'compliant').length,
      warnings: mockItems.filter(item => item.status === 'warning').length,
      violations: mockItems.filter(item => item.status === 'violation').length,
      pending: mockItems.filter(item => item.status === 'pending').length,
      overdue: mockItems.filter(item => new Date(item.nextDue) < new Date()).length
    };

    setComplianceItems(mockItems);
    setStats(newStats);
  };

  if (!permissionService.hasPermission('basic_compliance')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="shield-checkmark" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Compliance Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires compliance tracking permissions</Text>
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
      case 'warning': return '#FF9500';
      case 'violation': return '#FF3B30';
      case 'pending': return '#007AFF';
      default: return theme.colors.text.secondary;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'safety': return 'shield-checkmark';
      case 'regulatory': return 'document-text';
      case 'environmental': return 'leaf';
      case 'quality': return 'star';
      case 'security': return 'lock-closed';
      default: return 'checkmark-circle';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return '#34C759';
      case 'medium': return '#FF9500';
      case 'high': return '#FF3B30';
      case 'critical': return '#8B0000';
      default: return theme.colors.text.secondary;
    }
  };

  const filteredItems = complianceItems.filter(item => {
    const categoryMatch = selectedCategory === 'all' || item.category === selectedCategory;
    const statusMatch = selectedStatus === 'all' || item.status === selectedStatus;
    return categoryMatch && statusMatch;
  });

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Compliance Tracking</Text>
        <Text style={styles.headerSubtitle}>Monitor regulatory and safety compliance</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.compliant}</Text>
            <Text style={styles.statLabel}>Compliant</Text>
            <View style={[styles.statIndicator, { backgroundColor: '#34C759' }]} />
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.warnings}</Text>
            <Text style={styles.statLabel}>Warnings</Text>
            <View style={[styles.statIndicator, { backgroundColor: '#FF9500' }]} />
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.violations}</Text>
            <Text style={styles.statLabel}>Violations</Text>
            <View style={[styles.statIndicator, { backgroundColor: '#FF3B30' }]} />
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.overdue}</Text>
            <Text style={styles.statLabel}>Overdue</Text>
            <View style={[styles.statIndicator, { backgroundColor: '#8B0000' }]} />
          </View>
        </View>
      </View>

      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>Category:</Text>
            {['all', 'safety', 'regulatory', 'environmental', 'quality', 'security'].map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.filterButton,
                  selectedCategory === category && styles.filterButtonActive
                ]}
                onPress={() => setSelectedCategory(category)}
              >
                <Text style={[
                  styles.filterButtonText,
                  { color: selectedCategory === category ? '#FFFFFF' : theme.colors.text.primary }
                ]}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>Status:</Text>
            {['all', 'compliant', 'warning', 'violation', 'pending'].map((status) => (
              <TouchableOpacity
                key={status}
                style={[
                  styles.filterButton,
                  selectedStatus === status && styles.filterButtonActive
                ]}
                onPress={() => setSelectedStatus(status)}
              >
                <Text style={[
                  styles.filterButtonText,
                  { color: selectedStatus === status ? '#FFFFFF' : theme.colors.text.primary }
                ]}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {filteredItems.map((item) => (
          <View key={item.id} style={styles.complianceCard}>
            <View style={styles.cardHeader}>
              <View style={styles.cardHeaderLeft}>
                <View style={[styles.categoryIcon, { backgroundColor: getStatusColor(item.status) }]}>
                  <Ionicons name={getCategoryIcon(item.category) as any} size={20} color="#FFFFFF" />
                </View>
                <View style={styles.cardHeaderInfo}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardId}>{item.id}</Text>
                </View>
              </View>
              <View style={styles.cardHeaderRight}>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                  <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
                </View>
                <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(item.priority) }]}>
                  <Text style={styles.priorityText}>{item.priority.toUpperCase()}</Text>
                </View>
              </View>
            </View>

            <Text style={styles.cardDescription}>{item.description}</Text>

            <View style={styles.cardDetails}>
              <View style={styles.cardDetailRow}>
                <Text style={styles.cardDetailLabel}>Last Checked:</Text>
                <Text style={styles.cardDetailValue}>
                  {new Date(item.lastChecked).toLocaleDateString()}
                </Text>
              </View>
              <View style={styles.cardDetailRow}>
                <Text style={styles.cardDetailLabel}>Next Due:</Text>
                <Text style={[
                  styles.cardDetailValue,
                  { color: isOverdue(item.nextDue) ? '#FF3B30' : theme.colors.text.primary }
                ]}>
                  {new Date(item.nextDue).toLocaleDateString()}
                  {isOverdue(item.nextDue) && ' (OVERDUE)'}
                </Text>
              </View>
              <View style={styles.cardDetailRow}>
                <Text style={styles.cardDetailLabel}>Responsible:</Text>
                <Text style={styles.cardDetailValue}>{item.responsible}</Text>
              </View>
            </View>

            {item.actions && item.actions.length > 0 && (
              <View style={styles.actionsSection}>
                <Text style={styles.actionsSectionTitle}>Required Actions:</Text>
                {item.actions.map((action, index) => (
                  <View key={index} style={styles.actionItem}>
                    <Ionicons name="checkmark-circle-outline" size={16} color={theme.colors.text.secondary} />
                    <Text style={styles.actionText}>{action}</Text>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.cardActions}>
              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="eye" size={16} color="#007AFF" />
                <Text style={styles.actionButtonText}>View Details</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="create" size={16} color="#34C759" />
                <Text style={styles.actionButtonText}>Update Status</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="document-text" size={16} color="#FF9500" />
                <Text style={styles.actionButtonText}>Generate Report</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {filteredItems.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="shield-checkmark" size={64} color={theme.colors.text.secondary} />
            <Text style={styles.emptyStateText}>No Compliance Items Found</Text>
            <Text style={styles.emptyStateSubtext}>
              {selectedCategory !== 'all' || selectedStatus !== 'all' 
                ? 'Try adjusting your filter criteria'
                : 'All compliance requirements are up to date'
              }
            </Text>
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
    padding: 20,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  headerSubtitle: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  statsContainer: {
    padding: 16,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    position: 'relative',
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
  statIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  filtersContainer: {
    padding: 16,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginRight: 12,
    minWidth: 60,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    borderRadius: 16,
    backgroundColor: theme.colors.background.primary,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  filterButtonActive: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  complianceCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardHeaderInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  cardId: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  cardHeaderRight: {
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
  priorityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  priorityText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  cardDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 12,
    lineHeight: 20,
  },
  cardDetails: {
    marginBottom: 12,
  },
  cardDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  cardDetailLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  cardDetailValue: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  actionsSection: {
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  actionsSectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  actionText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    flex: 1,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 4,
  },
  actionButtonText: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.colors.text.primary,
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
});
