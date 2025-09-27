import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CheckCircle, XCircle, AlertTriangle, RefreshCw } from 'lucide-react-native';
import { useStorage } from '@/providers/StorageProvider';
import NetInfo from '@react-native-community/netinfo';

interface HealthStatus {
  storage: 'healthy' | 'warning' | 'error';
  network: 'healthy' | 'warning' | 'error';
  permissions: 'healthy' | 'warning' | 'error';
  overall: 'healthy' | 'warning' | 'error';
}

interface Props {
  onHealthChange?: (status: HealthStatus) => void;
}

export function HealthCheck({ onHealthChange }: Props) {
  const [status, setStatus] = useState<HealthStatus>({
    storage: 'warning',
    network: 'warning',
    permissions: 'warning',
    overall: 'warning',
  });
  const [isChecking, setIsChecking] = useState(false);
  const { getItem, setItem } = useStorage();

  const performHealthCheck = useCallback(async () => {
    setIsChecking(true);
    
    try {
      const newStatus: HealthStatus = {
        storage: 'healthy',
        network: 'healthy',
        permissions: 'healthy',
        overall: 'healthy',
      };

      // Check storage
      try {
        await setItem('health_check', 'test');
        const testValue = await getItem('health_check');
        if (testValue !== 'test') {
          newStatus.storage = 'error';
        }
      } catch (error) {
        console.error('Storage health check failed:', error);
        newStatus.storage = 'error';
      }

      // Check network
      try {
        const netInfo = await NetInfo.fetch();
        if (!netInfo.isConnected) {
          newStatus.network = 'warning';
        } else if (netInfo.type === 'cellular' && netInfo.details && typeof netInfo.details === 'object' && 'isConnectionExpensive' in netInfo.details && (netInfo.details as any).isConnectionExpensive) {
          newStatus.network = 'warning';
        }
      } catch (error) {
        console.error('Network health check failed:', error);
        newStatus.network = 'error';
      }

      // Check permissions (basic check)
      try {
        // This is a placeholder - in a real app you'd check actual permissions
        // For now, we'll randomly set it to demonstrate the warning state
        const permissionStatus: 'healthy' | 'warning' | 'error' = 'healthy';
        newStatus.permissions = permissionStatus;
      } catch (error) {
        console.error('Permissions health check failed:', error);
        newStatus.permissions = 'error';
      }

      // Determine overall status
      const statuses = [newStatus.storage, newStatus.network, newStatus.permissions] as const;
      
      if (statuses.includes('error' as any)) {
        newStatus.overall = 'error';
      } else if (statuses.includes('warning' as any)) {
        newStatus.overall = 'warning';
      } else {
        newStatus.overall = 'healthy';
      }

      setStatus(newStatus);
      onHealthChange?.(newStatus);
    } catch (error) {
      console.error('Health check failed:', error);
      const errorStatus: HealthStatus = {
        storage: 'error',
        network: 'error',
        permissions: 'error',
        overall: 'error',
      };
      setStatus(errorStatus);
      onHealthChange?.(errorStatus);
    } finally {
      setIsChecking(false);
    }
  }, [getItem, setItem, onHealthChange]);

  useEffect(() => {
    performHealthCheck();
    const interval = setInterval(performHealthCheck, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, [performHealthCheck]);

  const getStatusIcon = (statusType: 'healthy' | 'warning' | 'error') => {
    switch (statusType) {
      case 'healthy':
        return <CheckCircle size={16} color="#4CAF50" />;
      case 'warning':
        return <AlertTriangle size={16} color="#FF9800" />;
      case 'error':
        return <XCircle size={16} color="#F44336" />;
    }
  };

  const getStatusColor = (statusType: 'healthy' | 'warning' | 'error') => {
    switch (statusType) {
      case 'healthy':
        return '#4CAF50';
      case 'warning':
        return '#FF9800';
      case 'error':
        return '#F44336';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>System Health</Text>
        <TouchableOpacity 
          style={styles.refreshButton}
          onPress={performHealthCheck}
          disabled={isChecking}
        >
          <RefreshCw 
            size={16} 
            color="#666" 
            style={[isChecking && styles.spinning]} 
          />
        </TouchableOpacity>
      </View>

      <View style={styles.statusGrid}>
        <View style={styles.statusItem}>
          {getStatusIcon(status.storage)}
          <Text style={styles.statusLabel}>Storage</Text>
        </View>
        
        <View style={styles.statusItem}>
          {getStatusIcon(status.network)}
          <Text style={styles.statusLabel}>Network</Text>
        </View>
        
        <View style={styles.statusItem}>
          {getStatusIcon(status.permissions)}
          <Text style={styles.statusLabel}>Permissions</Text>
        </View>
      </View>

      <View style={[styles.overallStatus, { backgroundColor: getStatusColor(status.overall) + '20' }]}>
        {getStatusIcon(status.overall)}
        <Text style={[styles.overallText, { color: getStatusColor(status.overall) }]}>
          System {status.overall === 'healthy' ? 'Healthy' : status.overall === 'warning' ? 'Warning' : 'Error'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  refreshButton: {
    padding: 4,
  },
  spinning: {
    // Add rotation animation if needed
  },
  statusGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  statusItem: {
    alignItems: 'center',
    gap: 4,
  },
  statusLabel: {
    fontSize: 12,
    color: '#666',
  },
  overallStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    borderRadius: 8,
    gap: 8,
  },
  overallText: {
    fontSize: 14,
    fontWeight: '600',
  },
});

export default HealthCheck;