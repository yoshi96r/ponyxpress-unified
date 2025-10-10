import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

const { width } = Dimensions.get('window');

interface SLAMetric {
  id: string;
  name: string;
  description: string;
  target: number;
  current: number;
  unit: string;
  status: 'meeting' | 'warning' | 'breach';
  trend: 'up' | 'down' | 'stable';
  lastUpdated: string;
}

interface SLABreach {
  id: string;
  metricId: string;
  metricName: string;
  customerId: string;
  customerName: string;
  breachTime: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  resolution?: string;
  resolvedAt?: string;
  status: 'open' | 'investigating' | 'resolved';
}

interface CustomerSLA {
  customerId: string;
  customerName: string;
  tier: 'standard' | 'premium' | 'enterprise';
  overallCompliance: number;
  metrics: {
    deliveryTime: number;
    accuracy: number;
    availability: number;
    responseTime: number;
  };
  breaches: number;
  lastBreach?: string;
}

interface SLAReport {
  period: string;
  overallCompliance: number;
  totalBreaches: number;
  resolvedBreaches: number;
  avgResolutionTime: number;
  topIssues: string[];
}

export default function SLATracking() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [slaMetrics, setSlaMetrics] = useState<SLAMetric[]>([]);
  const [breaches, setBreaches] = useState<SLABreach[]>([]);
  const [customerSLAs, setCustomerSLAs] = useState<CustomerSLA[]>([]);
  const [reports, setReports] = useState<SLAReport[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'breaches' | 'customers' | 'reports'>('overview');
  const [timeRange, setTimeRange] = useState<'day' | 'week' | 'month' | 'quarter'>('week');

  useEffect(() => {
    loadUserData();
    loadSLAMetrics();
    loadBreaches();
    loadCustomerSLAs();
    loadReports();
  }, [timeRange]);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadSLAMetrics = async () => {
    // Mock SLA metrics data
    const mockMetrics: SLAMetric[] = [
      {
        id: 'SLA-001',
        name: 'Delivery Time',
        description: 'Average delivery time from pickup to delivery',
        target: 30,
        current: 28.5,
        unit: 'minutes',
        status: 'meeting',
        trend: 'down',
        lastUpdated: '2024-01-15T14:30:00Z'
      },
      {
        id: 'SLA-002',
        name: 'On-Time Delivery',
        description: 'Percentage of deliveries completed on time',
        target: 95,
        current: 89.2,
        unit: '%',
        status: 'warning',
        trend: 'down',
        lastUpdated: '2024-01-15T14:25:00Z'
      },
      {
        id: 'SLA-003',
        name: 'Service Availability',
        description: 'System uptime and service availability',
        target: 99.9,
        current: 99.7,
        unit: '%',
        status: 'warning',
        trend: 'stable',
        lastUpdated: '2024-01-15T14:20:00Z'
      },
      {
        id: 'SLA-004',
        name: 'Customer Response Time',
        description: 'Average response time to customer inquiries',
        target: 2,
        current: 1.8,
        unit: 'hours',
        status: 'meeting',
        trend: 'up',
        lastUpdated: '2024-01-15T14:15:00Z'
      },
      {
        id: 'SLA-005',
        name: 'Delivery Accuracy',
        description: 'Percentage of deliveries to correct address',
        target: 99.5,
        current: 98.9,
        unit: '%',
        status: 'breach',
        trend: 'down',
        lastUpdated: '2024-01-15T14:10:00Z'
      }
    ];
    setSlaMetrics(mockMetrics);
  };

  const loadBreaches = async () => {
    // Mock SLA breaches data
    const mockBreaches: SLABreach[] = [
      {
        id: 'BREACH-001',
        metricId: 'SLA-005',
        metricName: 'Delivery Accuracy',
        customerId: 'CUST-001',
        customerName: 'Acme Corporation',
        breachTime: '2024-01-15T13:45:00Z',
        severity: 'high',
        description: 'Delivery accuracy dropped to 98.9%, below 99.5% target',
        status: 'investigating'
      },
      {
        id: 'BREACH-002',
        metricId: 'SLA-002',
        metricName: 'On-Time Delivery',
        customerId: 'CUST-002',
        customerName: 'TechStart Inc',
        breachTime: '2024-01-15T12:30:00Z',
        severity: 'medium',
        description: 'On-time delivery rate fell to 89.2% for premium customer',
        resolution: 'Route optimization implemented, additional drivers assigned',
        resolvedAt: '2024-01-15T14:00:00Z',
        status: 'resolved'
      },
      {
        id: 'BREACH-003',
        metricId: 'SLA-003',
        metricName: 'Service Availability',
        customerId: 'CUST-003',
        customerName: 'Global Retail Co',
        breachTime: '2024-01-15T10:15:00Z',
        severity: 'critical',
        description: 'System downtime exceeded acceptable limits during peak hours',
        resolution: 'Server infrastructure upgraded, redundancy improved',
        resolvedAt: '2024-01-15T11:30:00Z',
        status: 'resolved'
      },
      {
        id: 'BREACH-004',
        metricId: 'SLA-001',
        metricName: 'Delivery Time',
        customerId: 'CUST-004',
        customerName: 'FastShip Logistics',
        breachTime: '2024-01-15T09:00:00Z',
        severity: 'low',
        description: 'Average delivery time exceeded 30 minutes during morning rush',
        status: 'open'
      }
    ];
    setBreaches(mockBreaches);
  };

  const loadCustomerSLAs = async () => {
    // Mock customer SLA data
    const mockCustomerSLAs: CustomerSLA[] = [
      {
        customerId: 'CUST-001',
        customerName: 'Acme Corporation',
        tier: 'enterprise',
        overallCompliance: 96.8,
        metrics: {
          deliveryTime: 98.5,
          accuracy: 98.9,
          availability: 99.7,
          responseTime: 95.2
        },
        breaches: 2,
        lastBreach: '2024-01-15T13:45:00Z'
      },
      {
        customerId: 'CUST-002',
        customerName: 'TechStart Inc',
        tier: 'premium',
        overallCompliance: 94.2,
        metrics: {
          deliveryTime: 96.8,
          accuracy: 99.1,
          availability: 99.5,
          responseTime: 91.5
        },
        breaches: 3,
        lastBreach: '2024-01-15T12:30:00Z'
      },
      {
        customerId: 'CUST-003',
        customerName: 'Global Retail Co',
        tier: 'enterprise',
        overallCompliance: 98.1,
        metrics: {
          deliveryTime: 99.2,
          accuracy: 99.8,
          availability: 99.9,
          responseTime: 98.5
        },
        breaches: 1,
        lastBreach: '2024-01-15T10:15:00Z'
      },
      {
        customerId: 'CUST-004',
        customerName: 'FastShip Logistics',
        tier: 'standard',
        overallCompliance: 92.7,
        metrics: {
          deliveryTime: 94.2,
          accuracy: 97.8,
          availability: 98.9,
          responseTime: 89.8
        },
        breaches: 4,
        lastBreach: '2024-01-15T09:00:00Z'
      }
    ];
    setCustomerSLAs(mockCustomerSLAs);
  };

  const loadReports = async () => {
    // Mock SLA reports data
    const mockReports: SLAReport[] = [
      {
        period: 'This Week',
        overallCompliance: 95.4,
        totalBreaches: 8,
        resolvedBreaches: 6,
        avgResolutionTime: 2.5,
        topIssues: ['On-time delivery', 'Service availability', 'Delivery accuracy']
      },
      {
        period: 'Last Week',
        overallCompliance: 97.2,
        totalBreaches: 5,
        resolvedBreaches: 5,
        avgResolutionTime: 1.8,
        topIssues: ['Response time', 'Delivery accuracy', 'System performance']
      },
      {
        period: 'This Month',
        overallCompliance: 96.1,
        totalBreaches: 23,
        resolvedBreaches: 21,
        avgResolutionTime: 2.1,
        topIssues: ['On-time delivery', 'Service availability', 'Response time']
      }
    ];
    setReports(mockReports);
  };

  if (!permissionService.hasPermission('sla_tracking')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="shield-checkmark" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>SLA Tracking Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires SLA tracking permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'meeting': return '#34C759';
      case 'warning': return '#FF9500';
      case 'breach': return '#FF3B30';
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

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'enterprise': return '#5856D6';
      case 'premium': return '#FF9500';
      case 'standard': return '#34C759';
      default: return theme.colors.text.secondary;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return 'trending-up';
      case 'down': return 'trending-down';
      case 'stable': return 'remove';
      default: return 'remove';
    }
  };

  const renderOverview = () => (
    <ScrollView style={styles.overviewContainer}>
      <View style={styles.metricsGrid}>
        {slaMetrics.map((metric) => (
          <View key={metric.id} style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Text style={styles.metricName}>{metric.name}</Text>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(metric.status) }]}>
                <Text style={styles.statusText}>{metric.status.toUpperCase()}</Text>
              </View>
            </View>

            <View style={styles.metricValues}>
              <View style={styles.metricValue}>
                <Text style={[
                  styles.currentValue,
                  { color: getStatusColor(metric.status) }
                ]}>
                  {metric.current}{metric.unit}
                </Text>
                <Text style={styles.valueLabel}>Current</Text>
              </View>
              <View style={styles.metricValue}>
                <Text style={styles.targetValue}>{metric.target}{metric.unit}</Text>
                <Text style={styles.valueLabel}>Target</Text>
              </View>
            </View>

            <View style={styles.metricTrend}>
              <Ionicons 
                name={getTrendIcon(metric.trend) as any} 
                size={16} 
                color={metric.trend === 'up' ? '#34C759' : metric.trend === 'down' ? '#FF3B30' : '#8E8E93'} 
              />
              <Text style={styles.trendText}>
                {metric.trend === 'up' ? 'Improving' : metric.trend === 'down' ? 'Declining' : 'Stable'}
              </Text>
            </View>

            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill,
                  { 
                    width: `${Math.min((metric.current / metric.target) * 100, 100)}%`,
                    backgroundColor: getStatusColor(metric.status)
                  }
                ]}
              />
            </View>
          </View>
        ))}
      </View>

      <View style={styles.summarySection}>
        <Text style={styles.sectionTitle}>SLA Summary</Text>
        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Ionicons name="checkmark-circle" size={20} color="#34C759" />
            <Text style={styles.summaryText}>
              3 out of 5 SLA metrics are meeting targets
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Ionicons name="warning" size={20} color="#FF9500" />
            <Text style={styles.summaryText}>
              2 metrics require attention to avoid breaches
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Ionicons name="time" size={20} color="#007AFF" />
            <Text style={styles.summaryText}>
              Average resolution time: 2.1 hours
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  const renderBreaches = () => (
    <ScrollView style={styles.breachesContainer}>
      <View style={styles.breachesHeader}>
        <Text style={styles.sectionTitle}>SLA Breaches</Text>
        <Text style={styles.breachesSubtitle}>Active and recent SLA violations</Text>
      </View>

      {breaches.map((breach) => (
        <View key={breach.id} style={styles.breachCard}>
          <View style={styles.breachHeader}>
            <View style={styles.breachInfo}>
              <Text style={styles.breachMetric}>{breach.metricName}</Text>
              <Text style={styles.breachCustomer}>{breach.customerName}</Text>
              <Text style={styles.breachTime}>
                {new Date(breach.breachTime).toLocaleString()}
              </Text>
            </View>
            <View style={styles.breachMeta}>
              <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(breach.severity) }]}>
                <Text style={styles.severityText}>{breach.severity.toUpperCase()}</Text>
              </View>
              <View style={[
                styles.statusBadge,
                { backgroundColor: breach.status === 'resolved' ? '#34C759' : breach.status === 'investigating' ? '#FF9500' : '#FF3B30' }
              ]}>
                <Text style={styles.statusText}>{breach.status.toUpperCase()}</Text>
              </View>
            </View>
          </View>

          <Text style={styles.breachDescription}>{breach.description}</Text>

          {breach.resolution && (
            <View style={styles.resolutionSection}>
              <Text style={styles.resolutionTitle}>Resolution:</Text>
              <Text style={styles.resolutionText}>{breach.resolution}</Text>
              {breach.resolvedAt && (
                <Text style={styles.resolvedTime}>
                  Resolved: {new Date(breach.resolvedAt).toLocaleString()}
                </Text>
              )}
            </View>
          )}
        </View>
      ))}
    </ScrollView>
  );

  const renderCustomers = () => (
    <ScrollView style={styles.customersContainer}>
      <View style={styles.customersHeader}>
        <Text style={styles.sectionTitle}>Customer SLA Performance</Text>
        <Text style={styles.customersSubtitle}>SLA compliance by customer tier</Text>
      </View>

      {customerSLAs.map((customer) => (
        <View key={customer.customerId} style={styles.customerCard}>
          <View style={styles.customerHeader}>
            <View style={styles.customerInfo}>
              <Text style={styles.customerName}>{customer.customerName}</Text>
              <View style={styles.customerMeta}>
                <View style={[styles.tierBadge, { backgroundColor: getTierColor(customer.tier) }]}>
                  <Text style={styles.tierText}>{customer.tier.toUpperCase()}</Text>
                </View>
                <Text style={styles.customerId}>{customer.customerId}</Text>
              </View>
            </View>
            <View style={styles.complianceScore}>
              <Text style={[
                styles.complianceValue,
                { color: customer.overallCompliance >= 95 ? '#34C759' : customer.overallCompliance >= 90 ? '#FF9500' : '#FF3B30' }
              ]}>
                {customer.overallCompliance}%
              </Text>
              <Text style={styles.complianceLabel}>Compliance</Text>
            </View>
          </View>

          <View style={styles.customerMetrics}>
            <View style={styles.customerMetric}>
              <Text style={styles.customerMetricValue}>{customer.metrics.deliveryTime}%</Text>
              <Text style={styles.customerMetricLabel}>Delivery Time</Text>
            </View>
            <View style={styles.customerMetric}>
              <Text style={styles.customerMetricValue}>{customer.metrics.accuracy}%</Text>
              <Text style={styles.customerMetricLabel}>Accuracy</Text>
            </View>
            <View style={styles.customerMetric}>
              <Text style={styles.customerMetricValue}>{customer.metrics.availability}%</Text>
              <Text style={styles.customerMetricLabel}>Availability</Text>
            </View>
            <View style={styles.customerMetric}>
              <Text style={styles.customerMetricValue}>{customer.metrics.responseTime}%</Text>
              <Text style={styles.customerMetricLabel}>Response</Text>
            </View>
          </View>

          <View style={styles.breachInfo}>
            <Text style={styles.breachCount}>
              {customer.breaches} breach{customer.breaches !== 1 ? 'es' : ''} this {timeRange}
            </Text>
            {customer.lastBreach && (
              <Text style={styles.lastBreachTime}>
                Last: {new Date(customer.lastBreach).toLocaleDateString()}
              </Text>
            )}
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const renderReports = () => (
    <ScrollView style={styles.reportsContainer}>
      <View style={styles.reportsHeader}>
        <Text style={styles.sectionTitle}>SLA Reports</Text>
        <Text style={styles.reportsSubtitle}>Performance summaries and trends</Text>
      </View>

      {reports.map((report, index) => (
        <View key={index} style={styles.reportCard}>
          <View style={styles.reportHeader}>
            <Text style={styles.reportPeriod}>{report.period}</Text>
            <Text style={[
              styles.reportCompliance,
              { color: report.overallCompliance >= 95 ? '#34C759' : report.overallCompliance >= 90 ? '#FF9500' : '#FF3B30' }
            ]}>
              {report.overallCompliance}% Compliance
            </Text>
          </View>

          <View style={styles.reportMetrics}>
            <View style={styles.reportMetric}>
              <Text style={styles.reportMetricValue}>{report.totalBreaches}</Text>
              <Text style={styles.reportMetricLabel}>Total Breaches</Text>
            </View>
            <View style={styles.reportMetric}>
              <Text style={styles.reportMetricValue}>{report.resolvedBreaches}</Text>
              <Text style={styles.reportMetricLabel}>Resolved</Text>
            </View>
            <View style={styles.reportMetric}>
              <Text style={styles.reportMetricValue}>{report.avgResolutionTime}h</Text>
              <Text style={styles.reportMetricLabel}>Avg Resolution</Text>
            </View>
          </View>

          <View style={styles.topIssuesSection}>
            <Text style={styles.topIssuesTitle}>Top Issues:</Text>
            <View style={styles.topIssuesList}>
              {report.topIssues.map((issue, idx) => (
                <View key={idx} style={styles.issueBadge}>
                  <Text style={styles.issueText}>{issue}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      ))}

      <View style={styles.actionsSection}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="download" size={20} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Export Report</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="mail" size={20} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Email Summary</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="settings" size={20} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Configure SLAs</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>SLA Tracking</Text>
        <View style={styles.timeRangeSelector}>
          {['day', 'week', 'month', 'quarter'].map((range) => (
            <TouchableOpacity
              key={range}
              style={[
                styles.timeRangeButton,
                timeRange === range && styles.timeRangeButtonActive
              ]}
              onPress={() => setTimeRange(range as any)}
            >
              <Text style={[
                styles.timeRangeButtonText,
                { color: timeRange === range ? '#FFFFFF' : theme.colors.text.primary }
              ]}>
                {range.charAt(0).toUpperCase() + range.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.tabContainer}>
        {[
          { key: 'overview', label: 'Overview', icon: 'pie-chart' },
          { key: 'breaches', label: 'Breaches', icon: 'warning' },
          { key: 'customers', label: 'Customers', icon: 'people' },
          { key: 'reports', label: 'Reports', icon: 'document-text' }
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

      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'breaches' && renderBreaches()}
      {activeTab === 'customers' && renderCustomers()}
      {activeTab === 'reports' && renderReports()}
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
  timeRangeSelector: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.primary,
    borderRadius: 8,
    padding: 2,
  },
  timeRangeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  timeRangeButtonActive: {
    backgroundColor: theme.colors.accent,
  },
  timeRangeButtonText: {
    fontSize: 12,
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
    fontSize: 12,
    fontWeight: '600',
  },
  overviewContainer: {
    flex: 1,
    padding: 16,
  },
  metricsGrid: {
    gap: 16,
    marginBottom: 24,
  },
  metricCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  metricName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    flex: 1,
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
  metricValues: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  metricValue: {
    alignItems: 'center',
  },
  currentValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  targetValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  valueLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  metricTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 12,
  },
  trendText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  progressBar: {
    height: 6,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  summarySection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  summaryCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  summaryText: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.text.primary,
    lineHeight: 20,
  },
  breachesContainer: {
    flex: 1,
    padding: 16,
  },
  breachesHeader: {
    marginBottom: 24,
  },
  breachesSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  breachCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  breachHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  breachInfo: {
    flex: 1,
  },
  breachMetric: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  breachCustomer: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  breachTime: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  breachMeta: {
    alignItems: 'flex-end',
    gap: 8,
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
  breachDescription: {
    fontSize: 14,
    color: theme.colors.text.primary,
    lineHeight: 20,
    marginBottom: 12,
  },
  resolutionSection: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: 8,
    padding: 12,
  },
  resolutionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  resolutionText: {
    fontSize: 12,
    color: theme.colors.text.primary,
    lineHeight: 16,
    marginBottom: 4,
  },
  resolvedTime: {
    fontSize: 10,
    color: theme.colors.text.secondary,
  },
  customersContainer: {
    flex: 1,
    padding: 16,
  },
  customersHeader: {
    marginBottom: 24,
  },
  customersSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  customerCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  customerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  customerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tierBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tierText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  customerId: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  complianceScore: {
    alignItems: 'center',
  },
  complianceValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  complianceLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  customerMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  customerMetric: {
    alignItems: 'center',
  },
  customerMetricValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  customerMetricLabel: {
    fontSize: 10,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  breachCount: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  lastBreachTime: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  reportsContainer: {
    flex: 1,
    padding: 16,
  },
  reportsHeader: {
    marginBottom: 24,
  },
  reportsSubtitle: {
    fontSize: 14,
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
    alignItems: 'center',
    marginBottom: 16,
  },
  reportPeriod: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  reportCompliance: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  reportMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  reportMetric: {
    alignItems: 'center',
  },
  reportMetricValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  reportMetricLabel: {
    fontSize: 10,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  topIssuesSection: {
    gap: 8,
  },
  topIssuesTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  topIssuesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  issueBadge: {
    backgroundColor: theme.colors.background.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  issueText: {
    fontSize: 10,
    color: theme.colors.text.secondary,
  },
  actionsSection: {
    marginTop: 24,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: theme.colors.accent,
    borderRadius: 8,
    gap: 8,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
});
