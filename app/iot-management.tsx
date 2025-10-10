import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { 
  ArrowLeft, 
  Wifi, 
  WifiOff, 
  Thermometer, 
  Truck, 
  Package, 
  MapPin,
  Battery,
  Signal,
  AlertTriangle,
  CheckCircle,
  Clock,
  Settings
} from 'lucide-react-native';

interface IoTDevice {
  id: string;
  name: string;
  type: 'gps_tracker' | 'temperature_sensor' | 'door_sensor' | 'weight_sensor' | 'camera';
  status: 'online' | 'offline' | 'warning' | 'error';
  batteryLevel: number;
  signalStrength: number;
  lastSeen: string;
  location?: {
    latitude: number;
    longitude: number;
    address: string;
  };
  data: {
    temperature?: number;
    humidity?: number;
    weight?: number;
    doorOpen?: boolean;
    speed?: number;
  };
  vehicleId?: string;
  enabled: boolean;
}

interface DeviceStats {
  total: number;
  online: number;
  offline: number;
  warnings: number;
  lowBattery: number;
}

export default function IoTManagementScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState('devices');
  const [devices, setDevices] = useState<IoTDevice[]>([]);
  const [stats, setStats] = useState<DeviceStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const styles = createStyles(theme);

  useEffect(() => {
    loadDevices();
  }, []);

  const loadDevices = async () => {
    try {
      setLoading(true);
      
      // Mock IoT devices data
      const mockDevices: IoTDevice[] = [
        {
          id: 'iot-001',
          name: 'Vehicle GPS Tracker #1',
          type: 'gps_tracker',
          status: 'online',
          batteryLevel: 85,
          signalStrength: 92,
          lastSeen: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
          location: {
            latitude: 40.7128,
            longitude: -74.0060,
            address: '123 Main St, New York, NY',
          },
          data: {
            speed: 45,
          },
          vehicleId: 'VEH-001',
          enabled: true,
        },
        {
          id: 'iot-002',
          name: 'Cold Storage Sensor',
          type: 'temperature_sensor',
          status: 'warning',
          batteryLevel: 23,
          signalStrength: 78,
          lastSeen: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
          data: {
            temperature: -2.5,
            humidity: 65,
          },
          enabled: true,
        },
        {
          id: 'iot-003',
          name: 'Cargo Door Sensor',
          type: 'door_sensor',
          status: 'online',
          batteryLevel: 67,
          signalStrength: 88,
          lastSeen: new Date(Date.now() - 1 * 60 * 1000).toISOString(),
          data: {
            doorOpen: false,
          },
          vehicleId: 'VEH-002',
          enabled: true,
        },
        {
          id: 'iot-004',
          name: 'Package Weight Sensor',
          type: 'weight_sensor',
          status: 'offline',
          batteryLevel: 0,
          signalStrength: 0,
          lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          data: {
            weight: 0,
          },
          enabled: false,
        },
        {
          id: 'iot-005',
          name: 'Security Camera #3',
          type: 'camera',
          status: 'online',
          batteryLevel: 95,
          signalStrength: 95,
          lastSeen: new Date(Date.now() - 30 * 1000).toISOString(),
          location: {
            latitude: 40.7589,
            longitude: -73.9851,
            address: 'Warehouse A, Loading Dock 3',
          },
          data: {},
          enabled: true,
        },
      ];

      // Calculate stats
      const newStats: DeviceStats = {
        total: mockDevices.length,
        online: mockDevices.filter(d => d.status === 'online').length,
        offline: mockDevices.filter(d => d.status === 'offline').length,
        warnings: mockDevices.filter(d => d.status === 'warning' || d.status === 'error').length,
        lowBattery: mockDevices.filter(d => d.batteryLevel < 30).length,
      };

      setDevices(mockDevices);
      setStats(newStats);
    } catch (error) {
      console.error('Error loading IoT devices:', error);
      Alert.alert('Error', 'Failed to load IoT devices');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadDevices();
  };

  const toggleDevice = (deviceId: string) => {
    setDevices(prev => prev.map(device => 
      device.id === deviceId 
        ? { ...device, enabled: !device.enabled }
        : device
    ));
  };

  const getDeviceIcon = (type: IoTDevice['type']) => {
    switch (type) {
      case 'gps_tracker': return <MapPin size={24} color={theme.colors.primary} />;
      case 'temperature_sensor': return <Thermometer size={24} color={theme.colors.primary} />;
      case 'door_sensor': return <Package size={24} color={theme.colors.primary} />;
      case 'weight_sensor': return <Package size={24} color={theme.colors.primary} />;
      case 'camera': return <Settings size={24} color={theme.colors.primary} />;
      default: return <Settings size={24} color={theme.colors.primary} />;
    }
  };

  const getStatusIcon = (status: IoTDevice['status']) => {
    switch (status) {
      case 'online': return <CheckCircle size={16} color="#10B981" />;
      case 'offline': return <WifiOff size={16} color="#EF4444" />;
      case 'warning': return <AlertTriangle size={16} color="#F59E0B" />;
      case 'error': return <AlertTriangle size={16} color="#EF4444" />;
      default: return <Clock size={16} color="#6B7280" />;
    }
  };

  const getStatusColor = (status: IoTDevice['status']) => {
    switch (status) {
      case 'online': return '#10B981';
      case 'offline': return '#EF4444';
      case 'warning': return '#F59E0B';
      case 'error': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const formatLastSeen = (lastSeen: string) => {
    const now = new Date();
    const lastSeenDate = new Date(lastSeen);
    const diffMs = now.getTime() - lastSeenDate.getTime();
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
      <Text style={styles.headerTitle}>IoT Device Management</Text>
      <View style={styles.headerRight} />
    </View>
  );

  const renderTabs = () => (
    <View style={styles.tabContainer}>
      {[
        { id: 'devices', label: 'Devices', icon: Settings },
        { id: 'analytics', label: 'Analytics', icon: Signal },
        { id: 'alerts', label: 'Alerts', icon: AlertTriangle },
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
        <Text style={styles.statValue}>{stats?.total || 0}</Text>
        <Text style={styles.statLabel}>Total Devices</Text>
      </View>
      <View style={styles.statCard}>
        <Text style={[styles.statValue, { color: '#10B981' }]}>{stats?.online || 0}</Text>
        <Text style={styles.statLabel}>Online</Text>
      </View>
      <View style={styles.statCard}>
        <Text style={[styles.statValue, { color: '#EF4444' }]}>{stats?.offline || 0}</Text>
        <Text style={styles.statLabel}>Offline</Text>
      </View>
      <View style={styles.statCard}>
        <Text style={[styles.statValue, { color: '#F59E0B' }]}>{stats?.warnings || 0}</Text>
        <Text style={styles.statLabel}>Warnings</Text>
      </View>
    </View>
  );

  const renderDevices = () => (
    <ScrollView 
      style={styles.content} 
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {renderStats()}
      
      {devices.map((device) => (
        <View key={device.id} style={styles.deviceCard}>
          <View style={styles.deviceHeader}>
            <View style={styles.deviceInfo}>
              {getDeviceIcon(device.type)}
              <View style={styles.deviceDetails}>
                <Text style={styles.deviceName}>{device.name}</Text>
                <View style={styles.deviceStatus}>
                  {getStatusIcon(device.status)}
                  <Text style={[styles.statusText, { color: getStatusColor(device.status) }]}>
                    {device.status.charAt(0).toUpperCase() + device.status.slice(1)}
                  </Text>
                  <Text style={styles.lastSeen}>• {formatLastSeen(device.lastSeen)}</Text>
                </View>
              </View>
            </View>
            <Switch
              value={device.enabled}
              onValueChange={() => toggleDevice(device.id)}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
            />
          </View>
          
          <View style={styles.deviceMetrics}>
            <View style={styles.metricItem}>
              <Battery size={16} color={device.batteryLevel < 30 ? '#EF4444' : '#10B981'} />
              <Text style={styles.metricText}>{device.batteryLevel}%</Text>
            </View>
            <View style={styles.metricItem}>
              <Signal size={16} color={theme.colors.text.secondary} />
              <Text style={styles.metricText}>{device.signalStrength}%</Text>
            </View>
            {device.vehicleId && (
              <View style={styles.metricItem}>
                <Truck size={16} color={theme.colors.text.secondary} />
                <Text style={styles.metricText}>{device.vehicleId}</Text>
              </View>
            )}
          </View>

          {Object.keys(device.data).length > 0 && (
            <View style={styles.deviceData}>
              <Text style={styles.dataTitle}>Current Data</Text>
              <View style={styles.dataGrid}>
                {device.data.temperature !== undefined && (
                  <View style={styles.dataItem}>
                    <Text style={styles.dataLabel}>Temperature</Text>
                    <Text style={styles.dataValue}>{device.data.temperature}°C</Text>
                  </View>
                )}
                {device.data.humidity !== undefined && (
                  <View style={styles.dataItem}>
                    <Text style={styles.dataLabel}>Humidity</Text>
                    <Text style={styles.dataValue}>{device.data.humidity}%</Text>
                  </View>
                )}
                {device.data.weight !== undefined && (
                  <View style={styles.dataItem}>
                    <Text style={styles.dataLabel}>Weight</Text>
                    <Text style={styles.dataValue}>{device.data.weight} kg</Text>
                  </View>
                )}
                {device.data.doorOpen !== undefined && (
                  <View style={styles.dataItem}>
                    <Text style={styles.dataLabel}>Door Status</Text>
                    <Text style={[styles.dataValue, { color: device.data.doorOpen ? '#EF4444' : '#10B981' }]}>
                      {device.data.doorOpen ? 'Open' : 'Closed'}
                    </Text>
                  </View>
                )}
                {device.data.speed !== undefined && (
                  <View style={styles.dataItem}>
                    <Text style={styles.dataLabel}>Speed</Text>
                    <Text style={styles.dataValue}>{device.data.speed} mph</Text>
                  </View>
                )}
              </View>
            </View>
          )}

          {device.location && (
            <View style={styles.deviceLocation}>
              <MapPin size={16} color={theme.colors.text.secondary} />
              <Text style={styles.locationText}>{device.location.address}</Text>
            </View>
          )}
        </View>
      ))}
    </ScrollView>
  );

  const renderAnalytics = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.analyticsContainer}>
        <Text style={styles.sectionTitle}>Device Performance</Text>
        
        <View style={styles.chartPlaceholder}>
          <Text style={styles.chartText}>Device uptime and performance charts</Text>
          <Text style={styles.chartSubtext}>Real-time analytics dashboard</Text>
        </View>
        
        <Text style={styles.sectionTitle}>Data Trends</Text>
        
        <View style={styles.chartPlaceholder}>
          <Text style={styles.chartText}>Temperature, humidity, and sensor data trends</Text>
          <Text style={styles.chartSubtext}>Historical data visualization</Text>
        </View>
      </View>
    </ScrollView>
  );

  const renderAlerts = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.alertsContainer}>
        <View style={styles.alertCard}>
          <AlertTriangle size={24} color="#F59E0B" />
          <View style={styles.alertContent}>
            <Text style={styles.alertTitle}>Low Battery Warning</Text>
            <Text style={styles.alertMessage}>Cold Storage Sensor battery at 23%</Text>
            <Text style={styles.alertTime}>2 minutes ago</Text>
          </View>
        </View>
        
        <View style={styles.alertCard}>
          <WifiOff size={24} color="#EF4444" />
          <View style={styles.alertContent}>
            <Text style={styles.alertTitle}>Device Offline</Text>
            <Text style={styles.alertMessage}>Package Weight Sensor lost connection</Text>
            <Text style={styles.alertTime}>2 hours ago</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.loadingText}>Loading IoT devices...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderHeader()}
      {renderTabs()}
      
      {activeTab === 'devices' && renderDevices()}
      {activeTab === 'analytics' && renderAnalytics()}
      {activeTab === 'alerts' && renderAlerts()}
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
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  deviceCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  deviceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  deviceDetails: {
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  deviceStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
  },
  lastSeen: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  deviceMetrics: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  deviceData: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: 12,
    marginBottom: 12,
  },
  dataTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  dataGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  dataItem: {
    minWidth: '45%',
  },
  dataLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 2,
  },
  dataValue: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text.primary,
  },
  deviceLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: 12,
  },
  locationText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    flex: 1,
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
  alertsContainer: {
    gap: 12,
  },
  alertCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  alertMessage: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  alertTime: {
    fontSize: 12,
    color: theme.colors.text.tertiary,
  },
});
