import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface SecurityAlert {
  id: string;
  type: 'threat' | 'breach' | 'suspicious' | 'compliance' | 'emergency';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  timestamp: string;
  status: 'active' | 'investigating' | 'resolved';
  location?: string;
  affectedSystems: string[];
}

interface SecurityMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  status: 'good' | 'warning' | 'critical';
  trend: 'up' | 'down' | 'stable';
  icon: string;
}

export default function SecurityDashboard() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [metrics, setMetrics] = useState<SecurityMetric[]>([]);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'24h' | '7d' | '30d'>('24h');

  useEffect(() => {
    loadUserData();
    loadSecurityData();
  }, [selectedTimeframe]);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadSecurityData = async () => {
    // Mock security alerts
    const mockAlerts: SecurityAlert[] = [
      {
        id: 'SEC-001',
        type: 'threat',
        severity: 'high',
        title: 'Suspicious Login Attempts',
        description: 'Multiple failed login attempts detected from IP 192.168.1.100',
        timestamp: '2024-01-15T14:30:00Z',
        status: 'investigating',
        location: 'New York Office',
        affectedSystems: ['Authentication', 'User Management']
      },
      {
        id: 'SEC-002',
        type: 'compliance',
        severity: 'medium',
        title: 'Driver Background Check Expired',
        description: 'Background check for driver John Smith has expired',
        timestamp: '2024-01-15T12:15:00Z',
        status: 'active',
        location: 'Fleet Management',
        affectedSystems: ['HR System', 'Driver Management']
      },
      {
        id: 'SEC-003',
        type: 'suspicious',
        severity: 'low',
        title: 'Unusual Data Access Pattern',
        description: 'Employee accessing customer data outside normal hours',
        timestamp: '2024-01-15T02:45:00Z',
        status: 'resolved',
        location: 'Customer Database',
        affectedSystems: ['Customer Management']
      }
    ];

    // Mock security metrics
    const mockMetrics: SecurityMetric[] = [
      {
        id: 'failed_logins',
        name: 'Failed Logins',
        value: 23,
        unit: 'attempts',
        status: 'warning',
        trend: 'up',
        icon: 'lock-closed'
      },
      {
        id: 'active_sessions',
        name: 'Active Sessions',
        value: 156,
        unit: 'sessions',
        status: 'good',
        trend: 'stable',
        icon: 'people'
      },
      {
        id: 'security_score',
        name: 'Security Score',
        value: 87,
        unit: '%',
        status: 'good',
        trend: 'up',
        icon: 'shield-checkmark'
      },
      {
        id: 'vulnerabilities',
        name: 'Open Vulnerabilities',
        value: 3,
        unit: 'issues',
        status: 'warning',
        trend: 'down',
        icon: 'warning'
      }
    ];

    setAlerts(mockAlerts);
    setMetrics(mockMetrics);
  };

  if (!permissionService.hasPermission('security')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="shield-checkmark" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Security Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires security permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return '#34C759';
      case 'medium': return '#FF9500';
      case 'high': return '#FF3B30';
      case 'critical': return '#8B0000';
      default: return theme.colors.text.secondary;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return '#34C759';
      case 'warning': return '#FF9500';
      case 'critical': return '#FF3B30';
      default: return theme.colors.text.secondary;
    }
  };

  const getAlertTypeIcon = (type: string) => {
    switch (type) {
      case 'threat': return 'warning';
      case 'breach': return 'alert-circle';
      case 'suspicious': return 'eye';
      case 'compliance': return 'document-text';
      case 'emergency': return 'medical';
      default: return 'information-circle';
    }
  };

  const handleEmergencyAlert = () => {
    Alert.alert(
      "Emergency Alert",
      "This will trigger an emergency response protocol. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Trigger Alert", 
          style: "destructive",
          onPress: () => {
            Alert.alert("Emergency Alert Sent", "Emergency response team has been notified.");
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Security Dashboard</Text>
        <Text style={styles.headerSubtitle}>Monitor security status and threats</Text>
      </View>

      <View style={styles.timeframeSelector}>
        {[
          { key: '24h', label: '24 Hours' },
          { key: '7d', label: '7 Days' },
          { key: '30d', label: '30 Days' }
        ].map((timeframe) => (
          <TouchableOpacity
            key={timeframe.key}
            style={[
              styles.timeframeButton,
              selectedTimeframe === timeframe.key && styles.timeframeButtonActive
            ]}
            onPress={() => setSelectedTimeframe(timeframe.key as any)}
          >
            <Text style={[
              styles.timeframeButtonText,
              { color: selectedTimeframe === timeframe.key ? '#FFFFFF' : theme.colors.text.primary }
            ]}>
              {timeframe.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Security Metrics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security Metrics</Text>
          <View style={styles.metricsGrid}>
            {metrics.map((metric) => (
              <View key={metric.id} style={styles.metricCard}>
                <View style={styles.metricHeader}>
                  <Ionicons 
                    name={metric.icon as any} 
                    size={24} 
                    color={getStatusColor(metric.status)} 
                  />
                  <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(metric.status) }]} />
                </View>
                <Text style={styles.metricValue}>
                  {metric.value}{metric.unit}
                </Text>
                <Text style={styles.metricName}>{metric.name}</Text>
                <View style={styles.metricTrend}>
                  <Ionicons 
                    name={metric.trend === 'up' ? 'trending-up' : metric.trend === 'down' ? 'trending-down' : 'remove'} 
                    size={16} 
                    color={metric.trend === 'up' ? '#34C759' : metric.trend === 'down' ? '#FF3B30' : '#8E8E93'} 
                  />
                  <Text style={styles.trendText}>{metric.trend}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => router.push('/access-control')}
            >
              <Ionicons name="key" size={24} color="#007AFF" />
              <Text style={styles.actionButtonText}>Access Control</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => router.push('/security-monitoring')}
            >
              <Ionicons name="desktop" size={24} color="#34C759" />
              <Text style={styles.actionButtonText}>Monitoring</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => router.push('/incident-management')}
            >
              <Ionicons name="alert-circle" size={24} color="#FF9500" />
              <Text style={styles.actionButtonText}>Incidents</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => router.push('/surveillance-center')}
            >
              <Ionicons name="videocam" size={24} color="#5856D6" />
              <Text style={styles.actionButtonText}>Surveillance</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={handleEmergencyAlert}
            >
              <Ionicons name="medical" size={24} color="#FF3B30" />
              <Text style={styles.actionButtonText}>Emergency</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => router.push('/threat-assessment')}
            >
              <Ionicons name="shield" size={24} color="#AF52DE" />
              <Text style={styles.actionButtonText}>Threats</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Active Alerts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Active Security Alerts</Text>
          {alerts.map((alert) => (
            <View key={alert.id} style={styles.alertCard}>
              <View style={styles.alertHeader}>
                <View style={styles.alertInfo}>
                  <View style={styles.alertIcon}>
                    <Ionicons 
                      name={getAlertTypeIcon(alert.type) as any} 
                      size={20} 
                      color="#FFFFFF" 
                    />
                  </View>
                  <View style={styles.alertDetails}>
                    <Text style={styles.alertTitle}>{alert.title}</Text>
                    <Text style={styles.alertDescription}>{alert.description}</Text>
                    <Text style={styles.alertTimestamp}>
                      {new Date(alert.timestamp).toLocaleString()}
                    </Text>
                  </View>
                </View>
                <View style={styles.alertMeta}>
                  <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(alert.severity) }]}>
                    <Text style={styles.severityText}>{alert.severity.toUpperCase()}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(alert.status === 'resolved' ? 'good' : 'warning') }]}>
                    <Text style={styles.statusText}>{alert.status.toUpperCase()}</Text>
                  </View>
                </View>
              </View>
              
              {alert.location && (
                <View style={styles.alertLocation}>
                  <Ionicons name="location" size={16} color={theme.colors.text.secondary} />
                  <Text style={styles.locationText}>{alert.location}</Text>
                </View>
              )}
              
              <View style={styles.affectedSystems}>
                <Text style={styles.systemsLabel}>Affected Systems:</Text>
                <View style={styles.systemsList}>
                  {alert.affectedSystems.map((system, index) => (
                    <View key={index} style={styles.systemChip}>
                      <Text style={styles.systemText}>{system}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.alertActions}>
                <TouchableOpacity style={styles.alertActionButton}>
                  <Ionicons name="eye" size={16} color="#007AFF" />
                  <Text style={styles.alertActionText}>Investigate</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.alertActionButton}>
                  <Ionicons name="checkmark" size={16} color="#34C759" />
                  <Text style={styles.alertActionText}>Resolve</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.alertActionButton}>
                  <Ionicons name="share" size={16} color="#FF9500" />
                  <Text style={styles.alertActionText}>Escalate</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Security Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Status</Text>
          <View style={styles.statusGrid}>
            <View style={styles.statusItem}>
              <View style={[styles.statusIndicator, { backgroundColor: '#34C759' }]} />
              <Text style={styles.statusLabel}>Firewall</Text>
              <Text style={styles.statusValue}>Active</Text>
            </View>
            <View style={styles.statusItem}>
              <View style={[styles.statusIndicator, { backgroundColor: '#34C759' }]} />
              <Text style={styles.statusLabel}>Antivirus</Text>
              <Text style={styles.statusValue}>Updated</Text>
            </View>
            <View style={styles.statusItem}>
              <View style={[styles.statusIndicator, { backgroundColor: '#FF9500' }]} />
              <Text style={styles.statusLabel}>Backup</Text>
              <Text style={styles.statusValue}>Pending</Text>
            </View>
            <View style={styles.statusItem}>
              <View style={[styles.statusIndicator, { backgroundColor: '#34C759' }]} />
              <Text style={styles.statusLabel}>Encryption</Text>
              <Text style={styles.statusValue}>Enabled</Text>
            </View>
          </View>
        </View>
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
  timeframeSelector: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  timeframeButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginHorizontal: 4,
    borderRadius: 8,
    backgroundColor: theme.colors.background.primary,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  timeframeButtonActive: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  timeframeButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricCard: {
    width: '48%',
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
    marginBottom: 12,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  metricName: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
  metricTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trendText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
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
  alertCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  alertInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  alertIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FF3B30',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  alertDetails: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  alertDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  alertTimestamp: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  alertMeta: {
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
  alertLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 4,
  },
  locationText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  affectedSystems: {
    marginBottom: 12,
  },
  systemsLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  systemsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  systemChip: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  systemText: {
    fontSize: 10,
    color: theme.colors.text.primary,
  },
  alertActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  alertActionButton: {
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
  alertActionText: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statusItem: {
    width: '48%',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  statusValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 2,
  },
});
