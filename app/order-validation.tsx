import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface ValidationRule {
  id: string;
  name: string;
  description: string;
  type: 'address' | 'package' | 'customer' | 'service';
  severity: 'error' | 'warning' | 'info';
  isActive: boolean;
  autoFix: boolean;
}

interface ValidationResult {
  orderId: string;
  customerName: string;
  status: 'pending' | 'passed' | 'failed' | 'warning';
  issues: ValidationIssue[];
  lastValidated: string;
}

interface ValidationIssue {
  ruleId: string;
  ruleName: string;
  severity: 'error' | 'warning' | 'info';
  message: string;
  field: string;
  suggestion?: string;
  autoFixable: boolean;
}

export default function OrderValidationScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [validationRules, setValidationRules] = useState<ValidationRule[]>([]);
  const [validationResults, setValidationResults] = useState<ValidationResult[]>([]);
  const [selectedTab, setSelectedTab] = useState<'rules' | 'results'>('results');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
    loadValidationRules();
    loadValidationResults();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadValidationRules = () => {
    // Mock data - replace with actual API call
    setValidationRules([
      {
        id: '1',
        name: 'Address Format Validation',
        description: 'Validates that addresses follow proper format and are deliverable',
        type: 'address',
        severity: 'error',
        isActive: true,
        autoFix: false
      },
      {
        id: '2',
        name: 'Package Weight Limits',
        description: 'Ensures package weight is within service limits',
        type: 'package',
        severity: 'error',
        isActive: true,
        autoFix: false
      },
      {
        id: '3',
        name: 'Customer Contact Verification',
        description: 'Validates customer phone and email format',
        type: 'customer',
        severity: 'warning',
        isActive: true,
        autoFix: true
      },
      {
        id: '4',
        name: 'Service Zone Coverage',
        description: 'Checks if delivery address is within service zones',
        type: 'service',
        severity: 'error',
        isActive: true,
        autoFix: false
      },
      {
        id: '5',
        name: 'Duplicate Order Detection',
        description: 'Identifies potential duplicate orders',
        type: 'service',
        severity: 'warning',
        isActive: true,
        autoFix: false
      },
      {
        id: '6',
        name: 'Package Dimension Validation',
        description: 'Validates package dimensions are reasonable',
        type: 'package',
        severity: 'info',
        isActive: false,
        autoFix: true
      }
    ]);
  };

  const loadValidationResults = () => {
    // Mock data - replace with actual API call
    setValidationResults([
      {
        orderId: 'ORD-2024-001',
        customerName: 'John Smith',
        status: 'failed',
        lastValidated: '2024-01-10 14:30:00',
        issues: [
          {
            ruleId: '1',
            ruleName: 'Address Format Validation',
            severity: 'error',
            message: 'Delivery address is incomplete or invalid',
            field: 'deliveryAddress',
            suggestion: 'Please provide a complete street address with city, state, and ZIP code',
            autoFixable: false
          },
          {
            ruleId: '3',
            ruleName: 'Customer Contact Verification',
            severity: 'warning',
            message: 'Phone number format is invalid',
            field: 'customerPhone',
            suggestion: 'Format should be: +1 (555) 123-4567',
            autoFixable: true
          }
        ]
      },
      {
        orderId: 'ORD-2024-002',
        customerName: 'Sarah Johnson',
        status: 'warning',
        lastValidated: '2024-01-10 14:25:00',
        issues: [
          {
            ruleId: '5',
            ruleName: 'Duplicate Order Detection',
            severity: 'warning',
            message: 'Similar order found for same customer and address',
            field: 'order',
            suggestion: 'Review order ORD-2024-001 for potential duplicate',
            autoFixable: false
          }
        ]
      },
      {
        orderId: 'ORD-2024-003',
        customerName: 'Mike Wilson',
        status: 'passed',
        lastValidated: '2024-01-10 14:20:00',
        issues: []
      },
      {
        orderId: 'ORD-2024-004',
        customerName: 'Emily Davis',
        status: 'pending',
        lastValidated: '2024-01-10 14:15:00',
        issues: []
      }
    ]);
    setLoading(false);
  };

  const handleToggleRule = (ruleId: string) => {
    setValidationRules(rules => 
      rules.map(rule => 
        rule.id === ruleId ? { ...rule, isActive: !rule.isActive } : rule
      )
    );
  };

  const handleValidateOrder = (orderId: string) => {
    Alert.alert(
      'Validate Order',
      `Run validation for order ${orderId}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Validate', onPress: () => {
          // Run validation
          Alert.alert('Validation Started', 'Order validation is in progress...');
        }}
      ]
    );
  };

  const handleAutoFix = (orderId: string, issueId: string) => {
    Alert.alert(
      'Auto Fix',
      'Automatically fix this validation issue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Fix', onPress: () => {
          Alert.alert('Fixed', 'Issue has been automatically resolved.');
        }}
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'passed': return '#10B981';
      case 'failed': return '#EF4444';
      case 'warning': return '#F59E0B';
      case 'pending': return '#6B7280';
      default: return theme.colors.text.secondary;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'error': return '#EF4444';
      case 'warning': return '#F59E0B';
      case 'info': return '#3B82F6';
      default: return theme.colors.text.secondary;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'address': return 'location';
      case 'package': return 'cube';
      case 'customer': return 'person';
      case 'service': return 'settings';
      default: return 'checkmark-circle';
    }
  };

  if (!permissionService.hasPermission('order_validation') && !permissionService.hasPermission('quality_control')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="shield-checkmark-outline" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Access Denied</Text>
          <Text style={styles.accessDeniedSubtext}>
            You don't have permission to access order validation.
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
        <Text style={styles.title}>Order Validation</Text>
        <TouchableOpacity 
          onPress={() => Alert.alert('Validate All', 'Run validation on all pending orders?')} 
          style={styles.validateButton}
        >
          <Ionicons name="checkmark-done" size={20} color="#FFFFFF" />
          <Text style={styles.validateButtonText}>Validate All</Text>
        </TouchableOpacity>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'results' && styles.activeTab]}
          onPress={() => setSelectedTab('results')}
        >
          <Text style={[styles.tabText, selectedTab === 'results' && styles.activeTabText]}>
            Validation Results
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'rules' && styles.activeTab]}
          onPress={() => setSelectedTab('rules')}
        >
          <Text style={[styles.tabText, selectedTab === 'rules' && styles.activeTabText]}>
            Validation Rules
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {selectedTab === 'results' ? (
          // Validation Results Tab
          <View>
            {validationResults.map((result) => (
              <View key={result.orderId} style={styles.resultItem}>
                <View style={styles.resultHeader}>
                  <View style={styles.resultInfo}>
                    <Text style={styles.orderId}>{result.orderId}</Text>
                    <Text style={styles.customerName}>{result.customerName}</Text>
                  </View>
                  <View style={styles.resultActions}>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(result.status) }]}>
                      <Text style={styles.statusText}>{result.status.toUpperCase()}</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleValidateOrder(result.orderId)}
                      style={styles.actionButton}
                    >
                      <Ionicons name="refresh" size={16} color="#007AFF" />
                    </TouchableOpacity>
                  </View>
                </View>

                <Text style={styles.lastValidated}>Last validated: {result.lastValidated}</Text>

                {result.issues.length > 0 && (
                  <View style={styles.issuesContainer}>
                    <Text style={styles.issuesTitle}>Issues ({result.issues.length})</Text>
                    {result.issues.map((issue, index) => (
                      <View key={index} style={styles.issueItem}>
                        <View style={styles.issueHeader}>
                          <View style={styles.issueInfo}>
                            <View style={[styles.severityIndicator, { backgroundColor: getSeverityColor(issue.severity) }]} />
                            <Text style={styles.issueName}>{issue.ruleName}</Text>
                          </View>
                          {issue.autoFixable && (
                            <TouchableOpacity
                              onPress={() => handleAutoFix(result.orderId, issue.ruleId)}
                              style={styles.autoFixButton}
                            >
                              <Ionicons name="build" size={14} color="#007AFF" />
                              <Text style={styles.autoFixText}>Fix</Text>
                            </TouchableOpacity>
                          )}
                        </View>
                        <Text style={styles.issueMessage}>{issue.message}</Text>
                        {issue.suggestion && (
                          <Text style={styles.issueSuggestion}>💡 {issue.suggestion}</Text>
                        )}
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>
        ) : (
          // Validation Rules Tab
          <View>
            {validationRules.map((rule) => (
              <View key={rule.id} style={styles.ruleItem}>
                <View style={styles.ruleHeader}>
                  <View style={styles.ruleInfo}>
                    <Ionicons 
                      name={getTypeIcon(rule.type)} 
                      size={24} 
                      color={theme.colors.text.primary} 
                    />
                    <View style={styles.ruleDetails}>
                      <Text style={styles.ruleName}>{rule.name}</Text>
                      <View style={styles.ruleMetadata}>
                        <View style={[styles.typeBadge, { backgroundColor: getSeverityColor(rule.severity) }]}>
                          <Text style={styles.typeText}>{rule.severity.toUpperCase()}</Text>
                        </View>
                        <Text style={styles.ruleType}>{rule.type}</Text>
                      </View>
                    </View>
                  </View>
                  <View style={styles.ruleActions}>
                    <TouchableOpacity
                      onPress={() => handleToggleRule(rule.id)}
                      style={[
                        styles.toggleButton,
                        { backgroundColor: rule.isActive ? '#10B981' : '#6B7280' }
                      ]}
                    >
                      <Text style={styles.toggleButtonText}>
                        {rule.isActive ? 'ON' : 'OFF'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <Text style={styles.ruleDescription}>{rule.description}</Text>

                <View style={styles.ruleFeatures}>
                  {rule.autoFix && (
                    <View style={styles.featureTag}>
                      <Ionicons name="build" size={12} color="#007AFF" />
                      <Text style={styles.featureText}>Auto-fix</Text>
                    </View>
                  )}
                </View>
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
  validateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  validateButtonText: {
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
  resultItem: {
    backgroundColor: theme.colors.background.secondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  resultInfo: {
    flex: 1,
  },
  orderId: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  customerName: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  resultActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  actionButton: {
    padding: 8,
  },
  lastValidated: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 12,
  },
  issuesContainer: {
    marginTop: 8,
  },
  issuesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  issueItem: {
    backgroundColor: theme.colors.background.primary,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  issueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  issueInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  severityIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  issueName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  autoFixButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  autoFixText: {
    color: '#007AFF',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  issueMessage: {
    fontSize: 14,
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  issueSuggestion: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    fontStyle: 'italic',
  },
  ruleItem: {
    backgroundColor: theme.colors.background.secondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  ruleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  ruleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  ruleDetails: {
    marginLeft: 12,
    flex: 1,
  },
  ruleName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  ruleMetadata: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 8,
  },
  typeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  ruleType: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    textTransform: 'capitalize',
  },
  ruleActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toggleButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  toggleButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  ruleDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
  ruleFeatures: {
    flexDirection: 'row',
  },
  featureTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  featureText: {
    color: '#007AFF',
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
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
