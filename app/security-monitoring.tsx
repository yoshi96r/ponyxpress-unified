import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

const { width } = Dimensions.get('window');

interface SecurityEvent {
  id: string;
  type: 'intrusion' | 'malware' | 'unauthorized_access' | 'data_breach' | 'system_anomaly';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  timestamp: string;
  source: string;
  location: string;
  status: 'active' | 'investigating' | 'resolved' | 'false_positive';
  affectedAssets: string[];
}

interface MonitoringMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  threshold: number;
  status: 'normal' | 'warning' | 'critical';
  trend: 'up' | 'down' | 'stable';
  icon: string;
  color: string;
}

interface NetworkActivity {
  id: string;
  sourceIP: string;
  destinationIP: string;
  port: number;
  protocol: string;
  bytes: number;
  packets: number;
  timestamp: string;
  status: 'allowed' | 'blocked' | 'suspicious';
  country: string;
}

export default function SecurityMonitoring() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [metrics, setMetrics] = useState<MonitoringMetric[]>([]);
  const [networkActivity, setNetworkActivity] = useState<NetworkActivity[]>([]);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'events' | 'network' | 'threats'>('overview');
  const [isMonitoring, setIsMonitoring] = useState(true);

  useEffect(() => {
    loadUserData();
    loadMonitoringData();
    
    // Simulate real-time monitoring
    const interval = setInterval(() => {
      if (isMonitoring) {
        updateRealTimeData();
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [isMonitoring]);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadMonitoringData = async () => {
    // Mock security events
    const mockEvents: SecurityEvent[] = [
      {
        id: 'EVT-001',
        type: 'unauthorized_access',
        severity: 'high',
        title: 'Multiple Failed Login Attempts',
        description: 'Detected 15 failed login attempts from IP 192.168.1.100 in the last 5 minutes',
        timestamp: '2024-01-15T14:30:00Z',
        source: 'Authentication System',
        location: 'External Network',
        status: 'investigating',
        affectedAssets: ['Login Server', 'User Database']
      },
      {
        id: 'EVT-002',
        type: 'system_anomaly',
        severity: 'medium',
        title: 'Unusual CPU Usage Pattern',
        description: 'Server CPU usage spiked to 95% outside normal operating hours',
        timestamp: '2024-01-15T02:15:00Z',
        source: 'System Monitor',
        location: 'Data Center',
        status: 'resolved',
        affectedAssets: ['Web Server 01']
      },
      {
        id: 'EVT-003',
        type: 'intrusion',
        severity: 'critical',
        title: 'Potential Network Intrusion',
        description: 'Suspicious network traffic detected from unknown IP range',
        timestamp: '2024-01-15T13:45:00Z',
        source: 'Network IDS',
        location: 'DMZ Network',
        status: 'active',
        affectedAssets: ['Firewall', 'DMZ Servers']
      }
    ];

    // Mock monitoring metrics
    const mockMetrics: MonitoringMetric[] = [
      {
        id: 'cpu_usage',
        name: 'CPU Usage',
        value: 67,
        unit: '%',
        threshold: 80,
        status: 'normal',
        trend: 'stable',
        icon: 'hardware-chip',
        color: '#34C759'
      },
      {
        id: 'memory_usage',
        name: 'Memory Usage',
        value: 84,
        unit: '%',
        threshold: 85,
        status: 'warning',
        trend: 'up',
        icon: 'albums',
        color: '#FF9500'
      },
      {
        id: 'network_traffic',
        name: 'Network Traffic',
        value: 156,
        unit: 'Mbps',
        threshold: 200,
        status: 'normal',
        trend: 'down',
        icon: 'wifi',
        color: '#34C759'
      },
      {
        id: 'active_connections',
        name: 'Active Connections',
        value: 1247,
        unit: 'conn',
        threshold: 1500,
        status: 'normal',
        trend: 'stable',
        icon: 'link',
        color: '#34C759'
      },
      {
        id: 'failed_logins',
        name: 'Failed Logins',
        value: 23,
        unit: 'attempts',
        threshold: 50,
        status: 'warning',
        trend: 'up',
        icon: 'lock-closed',
        color: '#FF9500'
      },
      {
        id: 'security_score',
        name: 'Security Score',
        value: 87,
        unit: '%',
        threshold: 70,
        status: 'normal',
        trend: 'up',
        icon: 'shield-checkmark',
        color: '#34C759'
      }
    ];

    // Mock network activity
    const mockNetworkActivity: NetworkActivity[] = [
      {
        id: 'NET-001',
        sourceIP: '192.168.1.100',
        destinationIP: '10.0.0.5',
        port: 443,
        protocol: 'HTTPS',
        bytes: 2048576,
        packets: 1567,
        timestamp: '2024-01-15T14:30:00Z',
        status: 'allowed',
        country: 'United States'
      },
      {
        id: 'NET-002',
        sourceIP: '203.0.113.45',
        destinationIP: '10.0.0.10',
        port: 22,
        protocol: 'SSH',
        bytes: 4096,
        packets: 12,
        timestamp: '2024-01-15T14:29:00Z',
        status: 'blocked',
        country: 'Unknown'
      },
      {
        id: 'NET-003',
        sourceIP: '198.51.100.23',
        destinationIP: '10.0.0.15',
        port: 80,
        protocol: 'HTTP',
        bytes: 1024000,
        packets: 890,
        timestamp: '2024-01-15T14:28:00Z',
        status: 'suspicious',
        country: 'Russia'
      }
    ];

    setEvents(mockEvents);
    setMetrics(mockMetrics);
    setNetworkActivity(mockNetworkActivity);
  };

  const updateRealTimeData = () => {
    // Simulate real-time metric updates
    setMetrics(prev => prev.map(metric => ({
      ...metric,
      value: Math.max(0, metric.value + (Math.random() - 0.5) * 10),
      trend: Math.random() > 0.5 ? 'up' : Math.random() > 0.5 ? 'down' : 'stable'
    })));
  };

  if (!permissionService.hasPermission('security_monitoring')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="desktop" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Security Monitoring Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires security monitoring permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal': return '#34C759';
      case 'warning': return '#FF9500';
      case 'critical': return '#FF3B30';
      case 'allowed': return '#34C759';
      case 'blocked': return '#FF3B30';
      case 'suspicious': return '#FF9500';
      default: return theme.colors.text.secondary;
    }
  };

  const getEventTypeIcon = (type: string) => {
    switch (type) {
      case 'intrusion': return 'shield-outline';
      case 'malware': return 'bug';
      case 'unauthorized_access': return 'lock-open';
      case 'data_breach': return 'document-lock';
      case 'system_anomaly': return 'warning';
      default: return 'alert-circle';
    }
  };

  const toggleMonitoring = () => {
    setIsMonitoring(!isMonitoring);
    Alert.alert(
      isMonitoring ? "Pause Monitoring" : "Resume Monitoring",
      isMonitoring ? "Real-time monitoring will be paused" : "Real-time monitoring will resume",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Confirm", 
          onPress: () => {
            Alert.alert("Success", isMonitoring ? "Monitoring paused" : "Monitoring resumed");
          }
        }
      ]
    );
  };

  const renderOverviewTab = () => (
    <View style={styles.tabContent}>
      {/* Monitoring Status */}
      <View style={styles.statusCard}>
        <View style={styles.statusHeader}>
          <View style={styles.statusInfo}>
            <View style={[styles.statusIndicator, { backgroundColor: isMonitoring ? '#34C759' : '#FF9500' }]} />
            <Text style={styles.statusTitle}>
              {isMonitoring ? 'Monitoring Active' : 'Monitoring Paused'}
            </Text>
          </View>
          <TouchableOpacity style={styles.toggleButton} onPress={toggleMonitoring}>
            <Ionicons 
              name={isMonitoring ? 'pause' : 'play'} 
              size={20} 
              color="#FFFFFF" 
            />
          </TouchableOpacity>
        </View>
        <Text style={styles.statusDescription}>
          Real-time security monitoring and threat detection
        </Text>
      </View>

      {/* Metrics Grid */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>System Metrics</Text>
        <View style={styles.metricsGrid}>
          {metrics.map((metric) => (
            <View key={metric.id} style={styles.metricCard}>
              <View style={styles.metricHeader}>
                <Ionicons 
                  name={metric.icon as any} 
                  size={24} 
                  color={metric.color} 
                />
                <View style={[styles.metricStatus, { backgroundColor: getStatusColor(metric.status) }]} />
              </View>
              <Text style={styles.metricValue}>
                {Math.round(metric.value)}{metric.unit}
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
              <View style={styles.metricThreshold}>
                <View style={styles.thresholdBar}>
                  <View 
                    style={[
                      styles.thresholdFill, 
                      { 
                        width: `${Math.min(100, (metric.value / metric.threshold) * 100)}%`,
                        backgroundColor: metric.value > metric.threshold ? '#FF3B30' : metric.color
                      }
                    ]} 
                  />
                </View>
                <Text style={styles.thresholdText}>
                  {Math.round((metric.value / metric.threshold) * 100)}%
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Recent Events */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Security Events</Text>
          <TouchableOpacity onPress={() => setSelectedTab('events')}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>
        {events.slice(0, 3).map((event) => (
          <View key={event.id} style={styles.eventCard}>
            <View style={styles.eventHeader}>
              <View style={styles.eventIcon}>
                <Ionicons 
                  name={getEventTypeIcon(event.type) as any} 
                  size={20} 
                  color="#FFFFFF" 
                />
              </View>
              <View style={styles.eventInfo}>
                <Text style={styles.eventTitle}>{event.title}</Text>
                <Text style={styles.eventDescription}>{event.description}</Text>
                <Text style={styles.eventTimestamp}>
                  {new Date(event.timestamp).toLocaleString()}
                </Text>
              </View>
              <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(event.severity) }]}>
                <Text style={styles.severityText}>{event.severity.toUpperCase()}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  const renderEventsTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Security Events ({events.length})</Text>
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="filter" size={20} color={theme.colors.text.primary} />
          <Text style={styles.filterButtonText}>Filter</Text>
        </TouchableOpacity>
      </View>

      {events.map((event) => (
        <View key={event.id} style={styles.eventCard}>
          <View style={styles.eventHeader}>
            <View style={styles.eventIcon}>
              <Ionicons 
                name={getEventTypeIcon(event.type) as any} 
                size={20} 
                color="#FFFFFF" 
              />
            </View>
            <View style={styles.eventInfo}>
              <Text style={styles.eventTitle}>{event.title}</Text>
              <Text style={styles.eventDescription}>{event.description}</Text>
              <Text style={styles.eventSource}>Source: {event.source}</Text>
              <Text style={styles.eventTimestamp}>
                {new Date(event.timestamp).toLocaleString()}
              </Text>
            </View>
            <View style={styles.eventMeta}>
              <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(event.severity) }]}>
                <Text style={styles.severityText}>{event.severity.toUpperCase()}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(event.status === 'resolved' ? 'normal' : 'warning') }]}>
                <Text style={styles.statusText}>{event.status.toUpperCase()}</Text>
              </View>
            </View>
          </View>

          <View style={styles.eventLocation}>
            <Ionicons name="location" size={16} color={theme.colors.text.secondary} />
            <Text style={styles.locationText}>{event.location}</Text>
          </View>

          <View style={styles.affectedAssets}>
            <Text style={styles.assetsLabel}>Affected Assets:</Text>
            <View style={styles.assetsList}>
              {event.affectedAssets.map((asset, index) => (
                <View key={index} style={styles.assetChip}>
                  <Text style={styles.assetText}>{asset}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.eventActions}>
            <TouchableOpacity style={styles.eventActionButton}>
              <Ionicons name="eye" size={16} color="#007AFF" />
              <Text style={styles.eventActionText}>Investigate</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.eventActionButton}>
              <Ionicons name="checkmark" size={16} color="#34C759" />
              <Text style={styles.eventActionText}>Resolve</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.eventActionButton}>
              <Ionicons name="share" size={16} color="#FF9500" />
              <Text style={styles.eventActionText}>Escalate</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </View>
  );

  const renderNetworkTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Network Activity ({networkActivity.length})</Text>
        <TouchableOpacity style={styles.refreshButton}>
          <Ionicons name="refresh" size={20} color={theme.colors.text.primary} />
          <Text style={styles.refreshButtonText}>Refresh</Text>
        </TouchableOpacity>
      </View>

      {networkActivity.map((activity) => (
        <View key={activity.id} style={styles.networkCard}>
          <View style={styles.networkHeader}>
            <View style={styles.networkInfo}>
              <Text style={styles.networkConnection}>
                {activity.sourceIP} → {activity.destinationIP}:{activity.port}
              </Text>
              <Text style={styles.networkProtocol}>{activity.protocol}</Text>
              <Text style={styles.networkTimestamp}>
                {new Date(activity.timestamp).toLocaleString()}
              </Text>
            </View>
            <View style={[styles.networkStatus, { backgroundColor: getStatusColor(activity.status) }]}>
              <Text style={styles.networkStatusText}>{activity.status.toUpperCase()}</Text>
            </View>
          </View>

          <View style={styles.networkDetails}>
            <View style={styles.networkDetail}>
              <Ionicons name="cloud-download" size={16} color={theme.colors.text.secondary} />
              <Text style={styles.networkDetailText}>
                {(activity.bytes / 1024).toFixed(1)} KB
              </Text>
            </View>
            <View style={styles.networkDetail}>
              <Ionicons name="layers" size={16} color={theme.colors.text.secondary} />
              <Text style={styles.networkDetailText}>
                {activity.packets} packets
              </Text>
            </View>
            <View style={styles.networkDetail}>
              <Ionicons name="globe" size={16} color={theme.colors.text.secondary} />
              <Text style={styles.networkDetailText}>{activity.country}</Text>
            </View>
          </View>
        </View>
      ))}
    </View>
  );

  const renderThreatsTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Threat Intelligence</Text>
        <TouchableOpacity style={styles.scanButton}>
          <Ionicons name="scan" size={20} color="#FFFFFF" />
          <Text style={styles.scanButtonText}>Scan Now</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.threatSummary}>
        <Text style={styles.threatSummaryTitle}>Threat Summary</Text>
        <View style={styles.threatStats}>
          <View style={styles.threatStat}>
            <Text style={styles.threatStatValue}>0</Text>
            <Text style={styles.threatStatLabel}>Active Threats</Text>
          </View>
          <View style={styles.threatStat}>
            <Text style={styles.threatStatValue}>3</Text>
            <Text style={styles.threatStatLabel}>Blocked Today</Text>
          </View>
          <View style={styles.threatStat}>
            <Text style={styles.threatStatValue}>87%</Text>
            <Text style={styles.threatStatLabel}>Protection Score</Text>
          </View>
        </View>
      </View>

      <View style={styles.threatCategories}>
        <Text style={styles.categoriesTitle}>Threat Categories</Text>
        {[
          { name: 'Malware', count: 0, color: '#FF3B30' },
          { name: 'Phishing', count: 2, color: '#FF9500' },
          { name: 'Intrusion Attempts', count: 1, color: '#FF9500' },
          { name: 'Data Exfiltration', count: 0, color: '#34C759' },
          { name: 'Suspicious Activity', count: 5, color: '#FF9500' }
        ].map((category, index) => (
          <View key={index} style={styles.categoryItem}>
            <View style={styles.categoryInfo}>
              <View style={[styles.categoryIndicator, { backgroundColor: category.color }]} />
              <Text style={styles.categoryName}>{category.name}</Text>
            </View>
            <Text style={styles.categoryCount}>{category.count}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Security Monitoring</Text>
        <TouchableOpacity style={styles.alertsButton}>
          <Ionicons name="notifications" size={24} color={theme.colors.text.primary} />
          <View style={styles.alertsBadge}>
            <Text style={styles.alertsBadgeText}>3</Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.tabSelector}>
        {[
          { key: 'overview', label: 'Overview', icon: 'grid' },
          { key: 'events', label: 'Events', icon: 'list' },
          { key: 'network', label: 'Network', icon: 'wifi' },
          { key: 'threats', label: 'Threats', icon: 'shield' }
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
              size={20} 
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
        {selectedTab === 'events' && renderEventsTab()}
        {selectedTab === 'network' && renderNetworkTab()}
        {selectedTab === 'threats' && renderThreatsTab()}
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
  alertsButton: {
    padding: 8,
    position: 'relative',
  },
  alertsBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#FF3B30',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertsBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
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
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  tabContent: {
    flex: 1,
  },
  statusCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  toggleButton: {
    backgroundColor: theme.colors.accent,
    borderRadius: 8,
    padding: 8,
  },
  statusDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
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
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricCard: {
    width: (width - 44) / 2,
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
  metricStatus: {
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
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
  metricTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  trendText: {
    fontSize: 10,
    color: theme.colors.text.secondary,
  },
  metricThreshold: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  thresholdBar: {
    flex: 1,
    height: 4,
    backgroundColor: theme.colors.border,
    borderRadius: 2,
  },
  thresholdFill: {
    height: 4,
    borderRadius: 2,
  },
  thresholdText: {
    fontSize: 10,
    color: theme.colors.text.secondary,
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
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.secondary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 4,
  },
  filterButtonText: {
    color: theme.colors.text.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.secondary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 4,
  },
  refreshButtonText: {
    color: theme.colors.text.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  scanButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  eventCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  eventHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  eventIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FF3B30',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  eventDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  eventSource: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  eventTimestamp: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  eventMeta: {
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
  eventLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 4,
  },
  locationText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  affectedAssets: {
    marginBottom: 12,
  },
  assetsLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  assetsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  assetChip: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  assetText: {
    fontSize: 10,
    color: theme.colors.text.primary,
  },
  eventActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  eventActionButton: {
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
  eventActionText: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  networkCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  networkHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  networkInfo: {
    flex: 1,
  },
  networkConnection: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    fontFamily: 'monospace',
  },
  networkProtocol: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  networkTimestamp: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  networkStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  networkStatusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  networkDetails: {
    flexDirection: 'row',
    gap: 16,
  },
  networkDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  networkDetailText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  threatSummary: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  threatSummaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  threatStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  threatStat: {
    alignItems: 'center',
  },
  threatStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  threatStatLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
    textAlign: 'center',
  },
  threatCategories: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  categoriesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  categoryName: {
    fontSize: 14,
    color: theme.colors.text.primary,
  },
  categoryCount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
});
