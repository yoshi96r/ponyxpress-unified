import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  Alert,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { 
  ArrowLeft, 
  Link, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Settings,
  Globe,
  Key,
  Zap,
  BarChart3,
  Shield,
  Clock
} from 'lucide-react-native';

interface APIIntegration {
  id: string;
  name: string;
  provider: string;
  type: 'shipping' | 'payment' | 'tracking' | 'mapping' | 'weather' | 'analytics';
  status: 'connected' | 'disconnected' | 'error' | 'testing';
  enabled: boolean;
  lastSync: string;
  requestCount: number;
  errorRate: number;
  responseTime: number;
  config: {
    apiKey?: string;
    endpoint: string;
    version: string;
    rateLimit: number;
  };
  features: string[];
}

interface APIStats {
  totalIntegrations: number;
  activeIntegrations: number;
  totalRequests: number;
  avgResponseTime: number;
  errorRate: number;
}

export default function APIIntegrationScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState('integrations');
  const [integrations, setIntegrations] = useState<APIIntegration[]>([]);
  const [stats, setStats] = useState<APIStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<APIIntegration | null>(null);

  const styles = createStyles(theme);

  useEffect(() => {
    loadIntegrations();
  }, []);

  const loadIntegrations = async () => {
    try {
      setLoading(true);
      
      // Mock API integrations data
      const mockIntegrations: APIIntegration[] = [
        {
          id: 'api-001',
          name: 'OpenStreetMap Nominatim',
          provider: 'OpenStreetMap',
          type: 'mapping',
          status: 'connected',
          enabled: true,
          lastSync: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
          requestCount: 15420,
          errorRate: 0.2,
          responseTime: 145,
          config: {
            endpoint: 'https://nominatim.openstreetmap.org',
            version: 'v1',
            rateLimit: 1000,
          },
          features: ['Geocoding', 'Reverse Geocoding', 'Address Search'],
        },
        {
          id: 'api-002',
          name: 'OSRM Routing',
          provider: 'Open Source Routing Machine',
          type: 'mapping',
          status: 'connected',
          enabled: true,
          lastSync: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
          requestCount: 8750,
          errorRate: 0.1,
          responseTime: 89,
          config: {
            endpoint: 'https://router.project-osrm.org',
            version: 'v1',
            rateLimit: 500,
          },
          features: ['Route Optimization', 'Distance Matrix', 'Turn-by-turn Navigation'],
        },
        {
          id: 'api-003',
          name: 'Open-Meteo Weather',
          provider: 'Open-Meteo',
          type: 'weather',
          status: 'connected',
          enabled: true,
          lastSync: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
          requestCount: 2340,
          errorRate: 0.0,
          responseTime: 234,
          config: {
            endpoint: 'https://api.open-meteo.com/v1',
            version: 'v1',
            rateLimit: 10000,
          },
          features: ['Current Weather', 'Forecasts', 'Historical Data'],
        },
        {
          id: 'api-004',
          name: 'Stripe Payment Gateway',
          provider: 'Stripe',
          type: 'payment',
          status: 'testing',
          enabled: false,
          lastSync: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
          requestCount: 0,
          errorRate: 0.0,
          responseTime: 0,
          config: {
            apiKey: 'sk_test_...',
            endpoint: 'https://api.stripe.com',
            version: 'v1',
            rateLimit: 100,
          },
          features: ['Payment Processing', 'Subscriptions', 'Refunds'],
        },
        {
          id: 'api-005',
          name: 'Custom Analytics API',
          provider: 'Internal',
          type: 'analytics',
          status: 'error',
          enabled: true,
          lastSync: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          requestCount: 1250,
          errorRate: 15.2,
          responseTime: 2340,
          config: {
            apiKey: 'internal-key',
            endpoint: 'https://analytics.fairflow.com',
            version: 'v2',
            rateLimit: 1000,
          },
          features: ['Custom Reports', 'Real-time Analytics', 'Data Export'],
        },
      ];

      // Calculate stats
      const newStats: APIStats = {
        totalIntegrations: mockIntegrations.length,
        activeIntegrations: mockIntegrations.filter(i => i.enabled && i.status === 'connected').length,
        totalRequests: mockIntegrations.reduce((sum, i) => sum + i.requestCount, 0),
        avgResponseTime: Math.round(mockIntegrations.reduce((sum, i) => sum + i.responseTime, 0) / mockIntegrations.length),
        errorRate: mockIntegrations.reduce((sum, i) => sum + i.errorRate, 0) / mockIntegrations.length,
      };

      setIntegrations(mockIntegrations);
      setStats(newStats);
    } catch (error) {
      console.error('Error loading API integrations:', error);
      Alert.alert('Error', 'Failed to load API integrations');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadIntegrations();
  };

  const toggleIntegration = (integrationId: string) => {
    setIntegrations(prev => prev.map(integration => 
      integration.id === integrationId 
        ? { ...integration, enabled: !integration.enabled }
        : integration
    ));
  };

  const testConnection = async (integration: APIIntegration) => {
    Alert.alert(
      'Test Connection',
      `Testing connection to ${integration.name}...`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Test', 
          onPress: () => {
            // Simulate API test
            setTimeout(() => {
              Alert.alert('Test Result', 'Connection test successful!');
            }, 1000);
          }
        },
      ]
    );
  };

  const getTypeIcon = (type: APIIntegration['type']) => {
    switch (type) {
      case 'shipping': return <Globe size={24} color={theme.colors.primary} />;
      case 'payment': return <Shield size={24} color={theme.colors.primary} />;
      case 'tracking': return <BarChart3 size={24} color={theme.colors.primary} />;
      case 'mapping': return <Globe size={24} color={theme.colors.primary} />;
      case 'weather': return <Globe size={24} color={theme.colors.primary} />;
      case 'analytics': return <BarChart3 size={24} color={theme.colors.primary} />;
      default: return <Link size={24} color={theme.colors.primary} />;
    }
  };

  const getStatusIcon = (status: APIIntegration['status']) => {
    switch (status) {
      case 'connected': return <CheckCircle size={16} color="#10B981" />;
      case 'disconnected': return <XCircle size={16} color="#6B7280" />;
      case 'error': return <XCircle size={16} color="#EF4444" />;
      case 'testing': return <Clock size={16} color="#F59E0B" />;
      default: return <AlertTriangle size={16} color="#6B7280" />;
    }
  };

  const getStatusColor = (status: APIIntegration['status']) => {
    switch (status) {
      case 'connected': return '#10B981';
      case 'disconnected': return '#6B7280';
      case 'error': return '#EF4444';
      case 'testing': return '#F59E0B';
      default: return '#6B7280';
    }
  };

  const formatLastSync = (lastSync: string) => {
    const now = new Date();
    const lastSyncDate = new Date(lastSync);
    const diffMs = now.getTime() - lastSyncDate.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  const renderHeader = () => (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <ArrowLeft size={24} color={theme.colors.text.primary} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>API Integrations</Text>
      <View style={styles.headerRight} />
    </View>
  );

  const renderTabs = () => (
    <View style={styles.tabContainer}>
      {[
        { id: 'integrations', label: 'Integrations', icon: Link },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 },
        { id: 'settings', label: 'Settings', icon: Settings },
      ].map((tab) => (
        <TouchableOpacity
          key={tab.id}
          style={[styles.tab, activeTab === tab.id && styles.activeTab]}
          onPress={() => setActiveTab(tab.id)}
        >
          <tab.icon size={20} color={activeTab === tab.id ? theme.colors.primary : theme.colors.text.secondary} />
          <Text style={[styles.tabText, activeTab === tab.id && styles.activeTabText]}>
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderStats = () => (
    <View style={styles.statsContainer}>
      <View style={styles.statCard}>
        <Text style={styles.statValue}>{stats?.totalIntegrations || 0}</Text>
        <Text style={styles.statLabel}>Total APIs</Text>
      </View>
      <View style={styles.statCard}>
        <Text style={[styles.statValue, { color: '#10B981' }]}>{stats?.activeIntegrations || 0}</Text>
        <Text style={styles.statLabel}>Active</Text>
      </View>
      <View style={styles.statCard}>
        <Text style={styles.statValue}>{stats?.totalRequests.toLocaleString() || 0}</Text>
        <Text style={styles.statLabel}>Requests</Text>
      </View>
      <View style={styles.statCard}>
        <Text style={styles.statValue}>{stats?.avgResponseTime || 0}ms</Text>
        <Text style={styles.statLabel}>Avg Response</Text>
      </View>
    </View>
  );

  const renderIntegrations = () => (
    <ScrollView 
      style={styles.content} 
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {renderStats()}
      
      {integrations.map((integration) => (
        <View key={integration.id} style={styles.integrationCard}>
          <View style={styles.integrationHeader}>
            <View style={styles.integrationInfo}>
              {getTypeIcon(integration.type)}
              <View style={styles.integrationDetails}>
                <Text style={styles.integrationName}>{integration.name}</Text>
                <Text style={styles.integrationProvider}>{integration.provider}</Text>
                <View style={styles.integrationStatus}>
                  {getStatusIcon(integration.status)}
                  <Text style={[styles.statusText, { color: getStatusColor(integration.status) }]}>
                    {integration.status.charAt(0).toUpperCase() + integration.status.slice(1)}
                  </Text>
                  <Text style={styles.lastSync}>• {formatLastSync(integration.lastSync)}</Text>
                </View>
              </View>
            </View>
            <Switch
              value={integration.enabled}
              onValueChange={() => toggleIntegration(integration.id)}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
            />
          </View>
          
          <View style={styles.integrationMetrics}>
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>Requests</Text>
              <Text style={styles.metricValue}>{integration.requestCount.toLocaleString()}</Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>Error Rate</Text>
              <Text style={[styles.metricValue, { color: integration.errorRate > 5 ? '#EF4444' : '#10B981' }]}>
                {integration.errorRate.toFixed(1)}%
              </Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>Response Time</Text>
              <Text style={styles.metricValue}>{integration.responseTime}ms</Text>
            </View>
          </View>

          <View style={styles.integrationFeatures}>
            <Text style={styles.featuresTitle}>Features</Text>
            <View style={styles.featuresList}>
              {integration.features.map((feature, index) => (
                <View key={index} style={styles.featureTag}>
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.integrationActions}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => testConnection(integration)}
            >
              <Zap size={16} color={theme.colors.primary} />
              <Text style={styles.actionButtonText}>Test</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => setSelectedIntegration(integration)}
            >
              <Settings size={16} color={theme.colors.primary} />
              <Text style={styles.actionButtonText}>Configure</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const renderAnalytics = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.analyticsContainer}>
        <Text style={styles.sectionTitle}>API Performance</Text>
        
        <View style={styles.chartPlaceholder}>
          <Text style={styles.chartText}>Request volume and response time trends</Text>
          <Text style={styles.chartSubtext}>Real-time API performance monitoring</Text>
        </View>
        
        <Text style={styles.sectionTitle}>Error Analysis</Text>
        
        <View style={styles.chartPlaceholder}>
          <Text style={styles.chartText}>Error rates and failure patterns</Text>
          <Text style={styles.chartSubtext}>API reliability metrics</Text>
        </View>
      </View>
    </ScrollView>
  );

  const renderSettings = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.settingsContainer}>
        <View style={styles.settingSection}>
          <Text style={styles.sectionTitle}>Global Settings</Text>
          
          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Enable API Monitoring</Text>
            <Switch
              value={true}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
            />
          </View>
          
          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Auto-retry Failed Requests</Text>
            <Switch
              value={true}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Default Timeout (seconds)</Text>
            <TextInput
              style={styles.settingInput}
              value="30"
              keyboardType="numeric"
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Max Retry Attempts</Text>
            <TextInput
              style={styles.settingInput}
              value="3"
              keyboardType="numeric"
            />
          </View>
        </View>
        
        <View style={styles.settingSection}>
          <Text style={styles.sectionTitle}>Security</Text>
          
          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Encrypt API Keys</Text>
            <Switch
              value={true}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
            />
          </View>
          
          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Log API Requests</Text>
            <Switch
              value={false}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
            />
          </View>
        </View>
      </View>
    </ScrollView>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.loadingText}>Loading API integrations...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderHeader()}
      {renderTabs()}
      
      {activeTab === 'integrations' && renderIntegrations()}
      {activeTab === 'analytics' && renderAnalytics()}
      {activeTab === 'settings' && renderSettings()}
    </View>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    textAlign: 'center',
  },
  headerRight: {
    width: 40,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text.secondary,
  },
  activeTabText: {
    color: theme.colors.primary,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  loadingText: {
    fontSize: 16,
    color: theme.colors.text.secondary,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  integrationCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  integrationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  integrationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  integrationDetails: {
    flex: 1,
  },
  integrationName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 2,
  },
  integrationProvider: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  integrationStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  lastSync: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  integrationMetrics: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  metricItem: {
    flex: 1,
  },
  metricLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  integrationFeatures: {
    marginBottom: 12,
  },
  featuresTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  featuresList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  featureTag: {
    backgroundColor: theme.colors.primary + '20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  featureText: {
    fontSize: 12,
    color: theme.colors.primary,
    fontWeight: '500',
  },
  integrationActions: {
    flexDirection: 'row',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  actionButtonText: {
    fontSize: 14,
    color: theme.colors.primary,
    fontWeight: '500',
  },
  analyticsContainer: {
    gap: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  chartPlaceholder: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  chartText: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  chartSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  settingsContainer: {
    gap: 24,
  },
  settingSection: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  settingLabel: {
    fontSize: 14,
    color: theme.colors.text.primary,
    flex: 1,
  },
  settingInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: theme.colors.text.primary,
    backgroundColor: theme.colors.background,
    minWidth: 80,
    textAlign: 'center',
  },
});
