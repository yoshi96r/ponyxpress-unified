import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  resource: string;
  details: string;
  ipAddress: string;
  userAgent: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'success' | 'failed' | 'warning';
}

export default function AuditLogsScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<AuditLog[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
    loadAuditLogs();
  }, []);

  useEffect(() => {
    filterLogs();
  }, [auditLogs, searchQuery, selectedSeverity, selectedStatus]);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadAuditLogs = () => {
    // Mock data - replace with actual API call
    const mockLogs: AuditLog[] = [
      {
        id: '1',
        timestamp: '2024-01-10 14:30:25',
        user: 'admin@fairflow.com',
        action: 'LOGIN',
        resource: 'Authentication System',
        details: 'Successful login from web interface',
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        severity: 'low',
        status: 'success'
      },
      {
        id: '2',
        timestamp: '2024-01-10 14:25:12',
        user: 'operations@fairflow.com',
        action: 'UPDATE_USER',
        resource: 'User Management',
        details: 'Updated driver permissions for user ID: 12345',
        ipAddress: '192.168.1.105',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        severity: 'medium',
        status: 'success'
      },
      {
        id: '3',
        timestamp: '2024-01-10 14:20:45',
        user: 'unknown',
        action: 'FAILED_LOGIN',
        resource: 'Authentication System',
        details: 'Failed login attempt with invalid credentials',
        ipAddress: '203.0.113.42',
        userAgent: 'curl/7.68.0',
        severity: 'high',
        status: 'failed'
      },
      {
        id: '4',
        timestamp: '2024-01-10 14:15:33',
        user: 'security@fairflow.com',
        action: 'DELETE_ROLE',
        resource: 'Access Control',
        details: 'Deleted custom role: "Temporary Access"',
        ipAddress: '192.168.1.110',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        severity: 'high',
        status: 'success'
      },
      {
        id: '5',
        timestamp: '2024-01-10 14:10:18',
        user: 'system',
        action: 'BACKUP_COMPLETED',
        resource: 'Database',
        details: 'Automated daily backup completed successfully',
        ipAddress: '127.0.0.1',
        userAgent: 'System Process',
        severity: 'low',
        status: 'success'
      },
      {
        id: '6',
        timestamp: '2024-01-10 14:05:07',
        user: 'driver@fairflow.com',
        action: 'PACKAGE_SCAN',
        resource: 'Package Management',
        details: 'Scanned package: PKG-2024-001234',
        ipAddress: '10.0.0.45',
        userAgent: 'FairFlow Mobile App v2.1.0',
        severity: 'low',
        status: 'success'
      },
      {
        id: '7',
        timestamp: '2024-01-10 13:58:42',
        user: 'admin@fairflow.com',
        action: 'CONFIG_CHANGE',
        resource: 'System Configuration',
        details: 'Modified security settings: enabled 2FA requirement',
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        severity: 'critical',
        status: 'success'
      }
    ];
    
    setAuditLogs(mockLogs);
    setLoading(false);
  };

  const filterLogs = () => {
    let filtered = auditLogs;

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(log =>
        log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.resource.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.details.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by severity
    if (selectedSeverity !== 'all') {
      filtered = filtered.filter(log => log.severity === selectedSeverity);
    }

    // Filter by status
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(log => log.status === selectedStatus);
    }

    setFilteredLogs(filtered);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return '#EF4444';
      case 'high': return '#F59E0B';
      case 'medium': return '#3B82F6';
      case 'low': return '#10B981';
      default: return theme.colors.text.secondary;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return '#10B981';
      case 'failed': return '#EF4444';
      case 'warning': return '#F59E0B';
      default: return theme.colors.text.secondary;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  if (!permissionService.hasPermission('audit_logs') && !permissionService.hasPermission('security')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="document-text-outline" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Access Denied</Text>
          <Text style={styles.accessDeniedSubtext}>
            You don't have permission to access audit logs.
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
        <Text style={styles.title}>Audit Logs</Text>
        <TouchableOpacity onPress={() => setShowFilters(true)} style={styles.filterButton}>
          <Ionicons name="filter" size={20} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={theme.colors.text.secondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search logs..."
          placeholderTextColor={theme.colors.text.secondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Active Filters */}
      {(selectedSeverity !== 'all' || selectedStatus !== 'all') && (
        <View style={styles.activeFilters}>
          {selectedSeverity !== 'all' && (
            <View style={styles.filterTag}>
              <Text style={styles.filterTagText}>Severity: {selectedSeverity}</Text>
              <TouchableOpacity onPress={() => setSelectedSeverity('all')}>
                <Ionicons name="close" size={16} color="#007AFF" />
              </TouchableOpacity>
            </View>
          )}
          {selectedStatus !== 'all' && (
            <View style={styles.filterTag}>
              <Text style={styles.filterTagText}>Status: {selectedStatus}</Text>
              <TouchableOpacity onPress={() => setSelectedStatus('all')}>
                <Ionicons name="close" size={16} color="#007AFF" />
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {filteredLogs.map((log) => (
          <TouchableOpacity
            key={log.id}
            style={styles.logItem}
            onPress={() => setSelectedLog(log)}
          >
            <View style={styles.logHeader}>
              <View style={styles.logInfo}>
                <Text style={styles.logAction}>{log.action}</Text>
                <Text style={styles.logTimestamp}>{formatTimestamp(log.timestamp)}</Text>
              </View>
              <View style={styles.logBadges}>
                <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(log.severity) }]}>
                  <Text style={styles.badgeText}>{log.severity.toUpperCase()}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(log.status) }]}>
                  <Text style={styles.badgeText}>{log.status.toUpperCase()}</Text>
                </View>
              </View>
            </View>
            <Text style={styles.logUser}>User: {log.user}</Text>
            <Text style={styles.logResource}>Resource: {log.resource}</Text>
            <Text style={styles.logDetails} numberOfLines={2}>{log.details}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Filter Modal */}
      <Modal
        visible={showFilters}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowFilters(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Logs</Text>
              <TouchableOpacity onPress={() => setShowFilters(false)}>
                <Ionicons name="close" size={24} color={theme.colors.text.primary} />
              </TouchableOpacity>
            </View>

            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Severity</Text>
              <View style={styles.filterOptions}>
                {['all', 'low', 'medium', 'high', 'critical'].map((severity) => (
                  <TouchableOpacity
                    key={severity}
                    style={[
                      styles.filterOption,
                      selectedSeverity === severity && styles.selectedFilterOption
                    ]}
                    onPress={() => setSelectedSeverity(severity)}
                  >
                    <Text style={[
                      styles.filterOptionText,
                      selectedSeverity === severity && styles.selectedFilterOptionText
                    ]}>
                      {severity.charAt(0).toUpperCase() + severity.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Status</Text>
              <View style={styles.filterOptions}>
                {['all', 'success', 'failed', 'warning'].map((status) => (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.filterOption,
                      selectedStatus === status && styles.selectedFilterOption
                    ]}
                    onPress={() => setSelectedStatus(status)}
                  >
                    <Text style={[
                      styles.filterOptionText,
                      selectedStatus === status && styles.selectedFilterOptionText
                    ]}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity
              style={styles.applyButton}
              onPress={() => setShowFilters(false)}
            >
              <Text style={styles.applyButtonText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Log Detail Modal */}
      <Modal
        visible={selectedLog !== null}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setSelectedLog(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedLog && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Log Details</Text>
                  <TouchableOpacity onPress={() => setSelectedLog(null)}>
                    <Ionicons name="close" size={24} color={theme.colors.text.primary} />
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.logDetailContent}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Action:</Text>
                    <Text style={styles.detailValue}>{selectedLog.action}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>User:</Text>
                    <Text style={styles.detailValue}>{selectedLog.user}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Resource:</Text>
                    <Text style={styles.detailValue}>{selectedLog.resource}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Timestamp:</Text>
                    <Text style={styles.detailValue}>{formatTimestamp(selectedLog.timestamp)}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>IP Address:</Text>
                    <Text style={styles.detailValue}>{selectedLog.ipAddress}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>User Agent:</Text>
                    <Text style={styles.detailValue}>{selectedLog.userAgent}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Severity:</Text>
                    <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(selectedLog.severity) }]}>
                      <Text style={styles.badgeText}>{selectedLog.severity.toUpperCase()}</Text>
                    </View>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Status:</Text>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(selectedLog.status) }]}>
                      <Text style={styles.badgeText}>{selectedLog.status.toUpperCase()}</Text>
                    </View>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Details:</Text>
                    <Text style={styles.detailValue}>{selectedLog.details}</Text>
                  </View>
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>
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
  filterButton: {
    padding: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.secondary,
    margin: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: theme.colors.text.primary,
  },
  activeFilters: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  filterTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF20',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  filterTagText: {
    color: '#007AFF',
    fontSize: 12,
    fontWeight: '500',
    marginRight: 6,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  logItem: {
    backgroundColor: theme.colors.background.secondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  logInfo: {
    flex: 1,
  },
  logAction: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  logTimestamp: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  logBadges: {
    flexDirection: 'row',
  },
  severityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 4,
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  logUser: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 2,
  },
  logResource: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  logDetails: {
    fontSize: 14,
    color: theme.colors.text.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.background.primary,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  filterSection: {
    padding: 20,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  filterOption: {
    backgroundColor: theme.colors.background.secondary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },
  selectedFilterOption: {
    backgroundColor: '#007AFF',
  },
  filterOptionText: {
    fontSize: 14,
    color: theme.colors.text.primary,
  },
  selectedFilterOptionText: {
    color: '#FFFFFF',
  },
  applyButton: {
    backgroundColor: '#007AFF',
    margin: 20,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  logDetailContent: {
    padding: 20,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    width: 100,
  },
  detailValue: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.text.primary,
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
