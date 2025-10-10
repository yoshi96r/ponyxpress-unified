import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Modal, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface SecurityIncident {
  id: string;
  title: string;
  description: string;
  type: 'security_breach' | 'data_leak' | 'malware' | 'phishing' | 'unauthorized_access' | 'system_compromise';
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'investigating' | 'contained' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  reportedBy: string;
  assignedTo: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  affectedSystems: string[];
  impactLevel: 'minimal' | 'moderate' | 'significant' | 'severe';
  estimatedCost?: number;
  timeline: IncidentTimelineEntry[];
}

interface IncidentTimelineEntry {
  id: string;
  timestamp: string;
  action: string;
  description: string;
  performedBy: string;
  type: 'created' | 'updated' | 'escalated' | 'contained' | 'resolved' | 'comment';
}

interface IncidentMetrics {
  total: number;
  open: number;
  investigating: number;
  resolved: number;
  avgResolutionTime: number;
  criticalIncidents: number;
}

export default function IncidentManagement() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [incidents, setIncidents] = useState<SecurityIncident[]>([]);
  const [metrics, setMetrics] = useState<IncidentMetrics | null>(null);
  const [selectedTab, setSelectedTab] = useState<'dashboard' | 'incidents' | 'reports'>('dashboard');
  const [selectedIncident, setSelectedIncident] = useState<SecurityIncident | null>(null);
  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    loadUserData();
    loadIncidentData();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadIncidentData = async () => {
    // Mock incident data
    const mockIncidents: SecurityIncident[] = [
      {
        id: 'INC-001',
        title: 'Suspicious Login Activity Detected',
        description: 'Multiple failed login attempts from unknown IP addresses targeting admin accounts',
        type: 'unauthorized_access',
        severity: 'high',
        status: 'investigating',
        priority: 'high',
        reportedBy: 'Security System',
        assignedTo: 'Security Team',
        createdAt: '2024-01-15T14:30:00Z',
        updatedAt: '2024-01-15T15:45:00Z',
        affectedSystems: ['Authentication Server', 'User Database'],
        impactLevel: 'moderate',
        timeline: [
          {
            id: 'TL-001',
            timestamp: '2024-01-15T14:30:00Z',
            action: 'Incident Created',
            description: 'Automated detection of suspicious login patterns',
            performedBy: 'Security System',
            type: 'created'
          },
          {
            id: 'TL-002',
            timestamp: '2024-01-15T14:35:00Z',
            action: 'Investigation Started',
            description: 'Security team began investigating the suspicious activity',
            performedBy: 'John Security',
            type: 'updated'
          },
          {
            id: 'TL-003',
            timestamp: '2024-01-15T15:45:00Z',
            action: 'IP Addresses Blocked',
            description: 'Blocked 5 suspicious IP addresses at firewall level',
            performedBy: 'Jane Admin',
            type: 'contained'
          }
        ]
      },
      {
        id: 'INC-002',
        title: 'Malware Detection on Workstation',
        description: 'Antivirus software detected and quarantined malware on employee workstation',
        type: 'malware',
        severity: 'medium',
        status: 'contained',
        priority: 'medium',
        reportedBy: 'Antivirus System',
        assignedTo: 'IT Support',
        createdAt: '2024-01-15T10:15:00Z',
        updatedAt: '2024-01-15T12:30:00Z',
        affectedSystems: ['Workstation-WS-045'],
        impactLevel: 'minimal',
        timeline: [
          {
            id: 'TL-004',
            timestamp: '2024-01-15T10:15:00Z',
            action: 'Malware Detected',
            description: 'Trojan.Generic.KD.12345 detected and quarantined',
            performedBy: 'Antivirus System',
            type: 'created'
          },
          {
            id: 'TL-005',
            timestamp: '2024-01-15T10:20:00Z',
            action: 'Workstation Isolated',
            description: 'Workstation removed from network to prevent spread',
            performedBy: 'IT Support',
            type: 'contained'
          },
          {
            id: 'TL-006',
            timestamp: '2024-01-15T12:30:00Z',
            action: 'System Cleaned',
            description: 'Full system scan completed, malware removed',
            performedBy: 'IT Support',
            type: 'resolved'
          }
        ]
      },
      {
        id: 'INC-003',
        title: 'Phishing Email Campaign',
        description: 'Employees received phishing emails attempting to steal credentials',
        type: 'phishing',
        severity: 'high',
        status: 'resolved',
        priority: 'high',
        reportedBy: 'Employee Report',
        assignedTo: 'Security Team',
        createdAt: '2024-01-14T09:00:00Z',
        updatedAt: '2024-01-14T16:00:00Z',
        resolvedAt: '2024-01-14T16:00:00Z',
        affectedSystems: ['Email System', 'User Accounts'],
        impactLevel: 'moderate',
        estimatedCost: 2500,
        timeline: [
          {
            id: 'TL-007',
            timestamp: '2024-01-14T09:00:00Z',
            action: 'Phishing Reported',
            description: 'Employee reported suspicious email',
            performedBy: 'Alice Employee',
            type: 'created'
          },
          {
            id: 'TL-008',
            timestamp: '2024-01-14T09:30:00Z',
            action: 'Email Analysis',
            description: 'Security team analyzed phishing email',
            performedBy: 'Security Team',
            type: 'updated'
          },
          {
            id: 'TL-009',
            timestamp: '2024-01-14T11:00:00Z',
            action: 'Email Blocked',
            description: 'Blocked sender and similar emails',
            performedBy: 'Email Admin',
            type: 'contained'
          },
          {
            id: 'TL-010',
            timestamp: '2024-01-14T16:00:00Z',
            action: 'Incident Resolved',
            description: 'All affected users notified, security training scheduled',
            performedBy: 'Security Team',
            type: 'resolved'
          }
        ]
      }
    ];

    // Calculate metrics
    const mockMetrics: IncidentMetrics = {
      total: mockIncidents.length,
      open: mockIncidents.filter(i => i.status === 'open').length,
      investigating: mockIncidents.filter(i => i.status === 'investigating').length,
      resolved: mockIncidents.filter(i => i.status === 'resolved' || i.status === 'closed').length,
      avgResolutionTime: 4.5, // hours
      criticalIncidents: mockIncidents.filter(i => i.severity === 'critical').length
    };

    setIncidents(mockIncidents);
    setMetrics(mockMetrics);
  };

  if (!permissionService.hasPermission('incident_management')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="alert-circle" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Incident Management Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires incident management permissions</Text>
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
      case 'open': return '#FF9500';
      case 'investigating': return '#007AFF';
      case 'contained': return '#5856D6';
      case 'resolved': return '#34C759';
      case 'closed': return '#8E8E93';
      default: return theme.colors.text.secondary;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'security_breach': return 'shield-outline';
      case 'data_leak': return 'document-lock';
      case 'malware': return 'bug';
      case 'phishing': return 'mail';
      case 'unauthorized_access': return 'lock-open';
      case 'system_compromise': return 'warning';
      default: return 'alert-circle';
    }
  };

  const handleCreateIncident = () => {
    setShowCreateModal(true);
  };

  const handleViewIncident = (incident: SecurityIncident) => {
    setSelectedIncident(incident);
    setShowIncidentModal(true);
  };

  const handleUpdateIncidentStatus = (incidentId: string, newStatus: string) => {
    Alert.alert(
      "Update Incident Status",
      `Change status to ${newStatus}?`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Update", 
          onPress: () => {
            setIncidents(prev => prev.map(incident => 
              incident.id === incidentId 
                ? { ...incident, status: newStatus as any, updatedAt: new Date().toISOString() }
                : incident
            ));
            Alert.alert("Success", "Incident status updated");
          }
        }
      ]
    );
  };

  const renderDashboardTab = () => (
    <View style={styles.tabContent}>
      {/* Metrics Overview */}
      {metrics && (
        <View style={styles.metricsSection}>
          <Text style={styles.sectionTitle}>Incident Metrics</Text>
          <View style={styles.metricsGrid}>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{metrics.total}</Text>
              <Text style={styles.metricLabel}>Total Incidents</Text>
              <Ionicons name="list" size={24} color="#007AFF" />
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{metrics.open + metrics.investigating}</Text>
              <Text style={styles.metricLabel}>Active</Text>
              <Ionicons name="alert-circle" size={24} color="#FF9500" />
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{metrics.resolved}</Text>
              <Text style={styles.metricLabel}>Resolved</Text>
              <Ionicons name="checkmark-circle" size={24} color="#34C759" />
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{metrics.avgResolutionTime}h</Text>
              <Text style={styles.metricLabel}>Avg Resolution</Text>
              <Ionicons name="time" size={24} color="#5856D6" />
            </View>
          </View>
        </View>
      )}

      {/* Recent Incidents */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Incidents</Text>
          <TouchableOpacity 
            style={styles.createButton}
            onPress={handleCreateIncident}
          >
            <Ionicons name="add" size={20} color="#FFFFFF" />
            <Text style={styles.createButtonText}>Create</Text>
          </TouchableOpacity>
        </View>

        {incidents.slice(0, 5).map((incident) => (
          <TouchableOpacity 
            key={incident.id} 
            style={styles.incidentCard}
            onPress={() => handleViewIncident(incident)}
          >
            <View style={styles.incidentHeader}>
              <View style={styles.incidentInfo}>
                <View style={styles.incidentIcon}>
                  <Ionicons 
                    name={getTypeIcon(incident.type) as any} 
                    size={20} 
                    color="#FFFFFF" 
                  />
                </View>
                <View style={styles.incidentDetails}>
                  <Text style={styles.incidentTitle}>{incident.title}</Text>
                  <Text style={styles.incidentId}>#{incident.id}</Text>
                  <Text style={styles.incidentTimestamp}>
                    {new Date(incident.createdAt).toLocaleString()}
                  </Text>
                </View>
              </View>
              <View style={styles.incidentMeta}>
                <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(incident.severity) }]}>
                  <Text style={styles.severityText}>{incident.severity.toUpperCase()}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(incident.status) }]}>
                  <Text style={styles.statusText}>{incident.status.toUpperCase()}</Text>
                </View>
              </View>
            </View>

            <Text style={styles.incidentDescription} numberOfLines={2}>
              {incident.description}
            </Text>

            <View style={styles.incidentFooter}>
              <Text style={styles.assignedTo}>Assigned to: {incident.assignedTo}</Text>
              <Text style={styles.impactLevel}>Impact: {incident.impactLevel}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="document-text" size={24} color="#007AFF" />
            <Text style={styles.actionButtonText}>Generate Report</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="analytics" size={24} color="#34C759" />
            <Text style={styles.actionButtonText}>View Analytics</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="settings" size={24} color="#FF9500" />
            <Text style={styles.actionButtonText}>Settings</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="people" size={24} color="#5856D6" />
            <Text style={styles.actionButtonText}>Team</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderIncidentsTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>All Incidents ({incidents.length})</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.filterButton}>
            <Ionicons name="filter" size={20} color={theme.colors.text.primary} />
            <Text style={styles.filterButtonText}>Filter</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.createButton}
            onPress={handleCreateIncident}
          >
            <Ionicons name="add" size={20} color="#FFFFFF" />
            <Text style={styles.createButtonText}>Create</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Status Filter */}
      <View style={styles.statusFilter}>
        {['all', 'open', 'investigating', 'contained', 'resolved'].map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.statusFilterButton,
              filterStatus === status && styles.statusFilterButtonActive
            ]}
            onPress={() => setFilterStatus(status)}
          >
            <Text style={[
              styles.statusFilterText,
              { color: filterStatus === status ? '#FFFFFF' : theme.colors.text.primary }
            ]}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {incidents
        .filter(incident => filterStatus === 'all' || incident.status === filterStatus)
        .map((incident) => (
          <TouchableOpacity 
            key={incident.id} 
            style={styles.incidentCard}
            onPress={() => handleViewIncident(incident)}
          >
            <View style={styles.incidentHeader}>
              <View style={styles.incidentInfo}>
                <View style={styles.incidentIcon}>
                  <Ionicons 
                    name={getTypeIcon(incident.type) as any} 
                    size={20} 
                    color="#FFFFFF" 
                  />
                </View>
                <View style={styles.incidentDetails}>
                  <Text style={styles.incidentTitle}>{incident.title}</Text>
                  <Text style={styles.incidentId}>#{incident.id}</Text>
                  <Text style={styles.incidentTimestamp}>
                    Created: {new Date(incident.createdAt).toLocaleString()}
                  </Text>
                  <Text style={styles.incidentTimestamp}>
                    Updated: {new Date(incident.updatedAt).toLocaleString()}
                  </Text>
                </View>
              </View>
              <View style={styles.incidentMeta}>
                <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(incident.severity) }]}>
                  <Text style={styles.severityText}>{incident.severity.toUpperCase()}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(incident.status) }]}>
                  <Text style={styles.statusText}>{incident.status.toUpperCase()}</Text>
                </View>
              </View>
            </View>

            <Text style={styles.incidentDescription} numberOfLines={2}>
              {incident.description}
            </Text>

            <View style={styles.affectedSystems}>
              <Text style={styles.systemsLabel}>Affected Systems:</Text>
              <View style={styles.systemsList}>
                {incident.affectedSystems.map((system, index) => (
                  <View key={index} style={styles.systemChip}>
                    <Text style={styles.systemText}>{system}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.incidentActions}>
              <TouchableOpacity 
                style={styles.incidentActionButton}
                onPress={() => handleUpdateIncidentStatus(incident.id, 'investigating')}
              >
                <Ionicons name="eye" size={16} color="#007AFF" />
                <Text style={styles.incidentActionText}>Investigate</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.incidentActionButton}
                onPress={() => handleUpdateIncidentStatus(incident.id, 'contained')}
              >
                <Ionicons name="shield" size={16} color="#5856D6" />
                <Text style={styles.incidentActionText}>Contain</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.incidentActionButton}
                onPress={() => handleUpdateIncidentStatus(incident.id, 'resolved')}
              >
                <Ionicons name="checkmark" size={16} color="#34C759" />
                <Text style={styles.incidentActionText}>Resolve</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}
    </View>
  );

  const renderReportsTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Incident Reports</Text>
        <TouchableOpacity style={styles.exportButton}>
          <Ionicons name="download" size={20} color={theme.colors.text.primary} />
          <Text style={styles.exportButtonText}>Export</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.reportsSummary}>
        <Text style={styles.reportsSummaryTitle}>Monthly Summary</Text>
        <View style={styles.reportsStats}>
          <View style={styles.reportsStat}>
            <Text style={styles.reportsStatValue}>15</Text>
            <Text style={styles.reportsStatLabel}>Total Incidents</Text>
          </View>
          <View style={styles.reportsStat}>
            <Text style={styles.reportsStatValue}>3.2h</Text>
            <Text style={styles.reportsStatLabel}>Avg Response Time</Text>
          </View>
          <View style={styles.reportsStat}>
            <Text style={styles.reportsStatValue}>92%</Text>
            <Text style={styles.reportsStatLabel}>Resolution Rate</Text>
          </View>
        </View>
      </View>

      <View style={styles.reportsCategories}>
        <Text style={styles.categoriesTitle}>Incident Categories</Text>
        {[
          { name: 'Unauthorized Access', count: 5, percentage: 33 },
          { name: 'Malware', count: 4, percentage: 27 },
          { name: 'Phishing', count: 3, percentage: 20 },
          { name: 'Data Breach', count: 2, percentage: 13 },
          { name: 'System Compromise', count: 1, percentage: 7 }
        ].map((category, index) => (
          <View key={index} style={styles.categoryItem}>
            <View style={styles.categoryInfo}>
              <Text style={styles.categoryName}>{category.name}</Text>
              <Text style={styles.categoryCount}>{category.count} incidents</Text>
            </View>
            <View style={styles.categoryPercentage}>
              <View style={styles.percentageBar}>
                <View 
                  style={[
                    styles.percentageFill, 
                    { width: `${category.percentage}%` }
                  ]} 
                />
              </View>
              <Text style={styles.percentageText}>{category.percentage}%</Text>
            </View>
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
        <Text style={styles.headerTitle}>Incident Management</Text>
        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons name="notifications" size={24} color={theme.colors.text.primary} />
          <View style={styles.notificationBadge}>
            <Text style={styles.notificationBadgeText}>2</Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.tabSelector}>
        {[
          { key: 'dashboard', label: 'Dashboard', icon: 'grid' },
          { key: 'incidents', label: 'Incidents', icon: 'list' },
          { key: 'reports', label: 'Reports', icon: 'analytics' }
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
        {selectedTab === 'dashboard' && renderDashboardTab()}
        {selectedTab === 'incidents' && renderIncidentsTab()}
        {selectedTab === 'reports' && renderReportsTab()}
      </ScrollView>

      {/* Incident Detail Modal */}
      <Modal
        visible={showIncidentModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowIncidentModal(false)}
      >
        {selectedIncident && (
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowIncidentModal(false)}>
                <Text style={styles.modalClose}>Close</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Incident Details</Text>
              <TouchableOpacity>
                <Text style={styles.modalEdit}>Edit</Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalContent}>
              <View style={styles.incidentDetailHeader}>
                <Text style={styles.incidentDetailTitle}>{selectedIncident.title}</Text>
                <Text style={styles.incidentDetailId}>#{selectedIncident.id}</Text>
                <View style={styles.incidentDetailBadges}>
                  <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(selectedIncident.severity) }]}>
                    <Text style={styles.severityText}>{selectedIncident.severity.toUpperCase()}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(selectedIncident.status) }]}>
                    <Text style={styles.statusText}>{selectedIncident.status.toUpperCase()}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.incidentDetailSection}>
                <Text style={styles.detailSectionTitle}>Description</Text>
                <Text style={styles.detailSectionContent}>{selectedIncident.description}</Text>
              </View>

              <View style={styles.incidentDetailSection}>
                <Text style={styles.detailSectionTitle}>Timeline</Text>
                {selectedIncident.timeline.map((entry) => (
                  <View key={entry.id} style={styles.timelineEntry}>
                    <View style={styles.timelineIcon}>
                      <Ionicons 
                        name={
                          entry.type === 'created' ? 'add-circle' :
                          entry.type === 'updated' ? 'create' :
                          entry.type === 'contained' ? 'shield' :
                          entry.type === 'resolved' ? 'checkmark-circle' :
                          'information-circle'
                        } 
                        size={16} 
                        color="#FFFFFF" 
                      />
                    </View>
                    <View style={styles.timelineContent}>
                      <Text style={styles.timelineAction}>{entry.action}</Text>
                      <Text style={styles.timelineDescription}>{entry.description}</Text>
                      <Text style={styles.timelineTimestamp}>
                        {new Date(entry.timestamp).toLocaleString()} by {entry.performedBy}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        )}
      </Modal>

      {/* Create Incident Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowCreateModal(false)}>
              <Text style={styles.modalClose}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Create Incident</Text>
            <TouchableOpacity>
              <Text style={styles.modalSave}>Create</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalContent}>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Title</Text>
              <TextInput
                style={styles.formInput}
                placeholder="Enter incident title"
                placeholderTextColor={theme.colors.text.secondary}
              />
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Description</Text>
              <TextInput
                style={[styles.formInput, styles.formTextArea]}
                placeholder="Describe the incident"
                placeholderTextColor={theme.colors.text.secondary}
                multiline
                numberOfLines={4}
              />
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Type</Text>
              <View style={styles.typeSelector}>
                {['security_breach', 'data_leak', 'malware', 'phishing', 'unauthorized_access', 'system_compromise'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={styles.typeButton}
                  >
                    <Text style={styles.typeButtonText}>
                      {type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Severity</Text>
              <View style={styles.severitySelector}>
                {['low', 'medium', 'high', 'critical'].map((severity) => (
                  <TouchableOpacity
                    key={severity}
                    style={[styles.severityButton, { borderColor: getSeverityColor(severity) }]}
                  >
                    <Text style={[styles.severityButtonText, { color: getSeverityColor(severity) }]}>
                      {severity.charAt(0).toUpperCase() + severity.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>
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
  notificationButton: {
    padding: 8,
    position: 'relative',
  },
  notificationBadge: {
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
  notificationBadgeText: {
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
    gap: 8,
  },
  tabButtonActive: {
    backgroundColor: theme.colors.accent,
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  tabContent: {
    flex: 1,
  },
  metricsSection: {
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
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 8,
    textAlign: 'center',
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
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  incidentCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  incidentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  incidentInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  incidentIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FF3B30',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  incidentDetails: {
    flex: 1,
  },
  incidentTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  incidentId: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  incidentTimestamp: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  incidentMeta: {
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
  incidentDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 12,
    lineHeight: 20,
  },
  incidentFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  assignedTo: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  impactLevel: {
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
  headerActions: {
    flexDirection: 'row',
    gap: 8,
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
  statusFilter: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
  },
  statusFilterButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  statusFilterButtonActive: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  statusFilterText: {
    fontSize: 12,
    fontWeight: '600',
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
  incidentActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  incidentActionButton: {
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
  incidentActionText: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  exportButton: {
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
  exportButtonText: {
    color: theme.colors.text.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  reportsSummary: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  reportsSummaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  reportsStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  reportsStat: {
    alignItems: 'center',
  },
  reportsStatValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  reportsStatLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
    textAlign: 'center',
  },
  reportsCategories: {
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
    flex: 1,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  categoryCount: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  categoryPercentage: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: 80,
  },
  percentageBar: {
    flex: 1,
    height: 4,
    backgroundColor: theme.colors.border,
    borderRadius: 2,
  },
  percentageFill: {
    height: 4,
    backgroundColor: theme.colors.accent,
    borderRadius: 2,
  },
  percentageText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    width: 30,
    textAlign: 'right',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalClose: {
    fontSize: 16,
    color: theme.colors.text.secondary,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  modalEdit: {
    fontSize: 16,
    color: theme.colors.accent,
    fontWeight: '600',
  },
  modalSave: {
    fontSize: 16,
    color: theme.colors.accent,
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  incidentDetailHeader: {
    marginBottom: 24,
  },
  incidentDetailTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  incidentDetailId: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 12,
  },
  incidentDetailBadges: {
    flexDirection: 'row',
    gap: 8,
  },
  incidentDetailSection: {
    marginBottom: 24,
  },
  detailSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  detailSectionContent: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
  timelineEntry: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timelineIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  timelineContent: {
    flex: 1,
  },
  timelineAction: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  timelineDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  timelineTimestamp: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  formGroup: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: theme.colors.text.primary,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  formTextArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  typeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  typeButtonText: {
    fontSize: 12,
    color: theme.colors.text.primary,
  },
  severitySelector: {
    flexDirection: 'row',
    gap: 8,
  },
  severityButton: {
    flex: 1,
    paddingVertical: 8,
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
  },
  severityButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
