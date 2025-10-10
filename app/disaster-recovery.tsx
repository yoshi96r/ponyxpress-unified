import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface BackupStatus {
  id: string;
  name: string;
  lastBackup: string;
  status: 'success' | 'failed' | 'in_progress';
  size: string;
  location: string;
}

interface RecoveryPlan {
  id: string;
  name: string;
  description: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  estimatedTime: string;
  lastTested: string;
  status: 'active' | 'inactive';
}

export default function DisasterRecoveryScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [backupStatus, setBackupStatus] = useState<BackupStatus[]>([]);
  const [recoveryPlans, setRecoveryPlans] = useState<RecoveryPlan[]>([]);
  const [autoBackupEnabled, setAutoBackupEnabled] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
    loadBackupStatus();
    loadRecoveryPlans();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadBackupStatus = () => {
    // Mock data - replace with actual API call
    setBackupStatus([
      {
        id: '1',
        name: 'Database Backup',
        lastBackup: '2024-01-10 02:00:00',
        status: 'success',
        size: '2.4 GB',
        location: 'AWS S3 - us-east-1'
      },
      {
        id: '2',
        name: 'Application Files',
        lastBackup: '2024-01-10 01:30:00',
        status: 'success',
        size: '850 MB',
        location: 'AWS S3 - us-east-1'
      },
      {
        id: '3',
        name: 'Configuration Files',
        lastBackup: '2024-01-09 23:45:00',
        status: 'failed',
        size: '12 MB',
        location: 'Local Storage'
      }
    ]);
  };

  const loadRecoveryPlans = () => {
    // Mock data - replace with actual API call
    setRecoveryPlans([
      {
        id: '1',
        name: 'Database Recovery',
        description: 'Restore database from latest backup',
        priority: 'critical',
        estimatedTime: '30 minutes',
        lastTested: '2024-01-05',
        status: 'active'
      },
      {
        id: '2',
        name: 'Application Recovery',
        description: 'Redeploy application services',
        priority: 'high',
        estimatedTime: '45 minutes',
        lastTested: '2024-01-03',
        status: 'active'
      },
      {
        id: '3',
        name: 'Network Recovery',
        description: 'Restore network connectivity',
        priority: 'medium',
        estimatedTime: '60 minutes',
        lastTested: '2023-12-28',
        status: 'inactive'
      }
    ]);
    setLoading(false);
  };

  const handleBackupNow = () => {
    Alert.alert(
      'Start Backup',
      'This will create a full system backup. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Start Backup', onPress: () => {
          Alert.alert('Backup Started', 'Backup process has been initiated.');
        }}
      ]
    );
  };

  const handleTestRecovery = (planId: string) => {
    Alert.alert(
      'Test Recovery Plan',
      'This will run a test of the recovery procedure. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Test', onPress: () => {
          Alert.alert('Test Started', 'Recovery plan test has been initiated.');
        }}
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return '#10B981';
      case 'failed': return '#EF4444';
      case 'in_progress': return '#F59E0B';
      default: return theme.colors.text.secondary;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return '#EF4444';
      case 'high': return '#F59E0B';
      case 'medium': return '#3B82F6';
      case 'low': return '#10B981';
      default: return theme.colors.text.secondary;
    }
  };

  if (!permissionService.hasPermission('disaster_recovery') && !permissionService.hasPermission('security')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="shield-outline" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Access Denied</Text>
          <Text style={styles.accessDeniedSubtext}>
            You don't have permission to access disaster recovery settings.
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
        <Text style={styles.title}>Disaster Recovery</Text>
        <TouchableOpacity onPress={handleBackupNow} style={styles.backupButton}>
          <Ionicons name="cloud-upload" size={20} color="#FFFFFF" />
          <Text style={styles.backupButtonText}>Backup Now</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Auto Backup Toggle */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Automatic Backup</Text>
            <Switch
              value={autoBackupEnabled}
              onValueChange={setAutoBackupEnabled}
              trackColor={{ false: theme.colors.border, true: '#007AFF' }}
              thumbColor={autoBackupEnabled ? '#FFFFFF' : '#f4f3f4'}
            />
          </View>
        </View>

        {/* Backup Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Backup Status</Text>
          {backupStatus.map((backup) => (
            <View key={backup.id} style={styles.backupItem}>
              <View style={styles.backupHeader}>
                <Text style={styles.backupName}>{backup.name}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(backup.status) }]}>
                  <Text style={styles.statusText}>{backup.status.toUpperCase()}</Text>
                </View>
              </View>
              <Text style={styles.backupDetail}>Last Backup: {backup.lastBackup}</Text>
              <Text style={styles.backupDetail}>Size: {backup.size}</Text>
              <Text style={styles.backupDetail}>Location: {backup.location}</Text>
            </View>
          ))}
        </View>

        {/* Recovery Plans */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recovery Plans</Text>
          {recoveryPlans.map((plan) => (
            <View key={plan.id} style={styles.planItem}>
              <View style={styles.planHeader}>
                <Text style={styles.planName}>{plan.name}</Text>
                <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(plan.priority) }]}>
                  <Text style={styles.priorityText}>{plan.priority.toUpperCase()}</Text>
                </View>
              </View>
              <Text style={styles.planDescription}>{plan.description}</Text>
              <View style={styles.planDetails}>
                <Text style={styles.planDetail}>Est. Time: {plan.estimatedTime}</Text>
                <Text style={styles.planDetail}>Last Tested: {plan.lastTested}</Text>
              </View>
              <TouchableOpacity 
                style={styles.testButton}
                onPress={() => handleTestRecovery(plan.id)}
              >
                <Ionicons name="play" size={16} color="#007AFF" />
                <Text style={styles.testButtonText}>Test Recovery</Text>
              </TouchableOpacity>
            </View>
          ))}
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
  backupButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  backupButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  backupItem: {
    backgroundColor: theme.colors.background.secondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  backupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  backupName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  backupDetail: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 2,
  },
  planItem: {
    backgroundColor: theme.colors.background.secondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  planName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  priorityText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  planDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
  planDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  planDetail: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  testButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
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
});
