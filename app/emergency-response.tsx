import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface EmergencyContact {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  type: 'internal' | 'external' | 'emergency_services';
  priority: 'primary' | 'secondary' | 'backup';
  available: boolean;
}

interface EmergencyProcedure {
  id: string;
  type: 'fire' | 'medical' | 'security' | 'natural_disaster' | 'evacuation' | 'lockdown';
  title: string;
  description: string;
  steps: string[];
  contacts: string[];
  estimatedTime: number; // minutes
  severity: 'low' | 'medium' | 'high' | 'critical';
}

interface ActiveEmergency {
  id: string;
  type: string;
  title: string;
  location: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'responding' | 'contained' | 'resolved';
  startTime: string;
  reportedBy: string;
  assignedTeam: string[];
  description: string;
  updates: EmergencyUpdate[];
}

interface EmergencyUpdate {
  id: string;
  timestamp: string;
  message: string;
  updatedBy: string;
  type: 'status' | 'action' | 'escalation' | 'resolution';
}

export default function EmergencyResponse() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [procedures, setProcedures] = useState<EmergencyProcedure[]>([]);
  const [activeEmergencies, setActiveEmergencies] = useState<ActiveEmergency[]>([]);
  const [selectedTab, setSelectedTab] = useState<'dashboard' | 'procedures' | 'contacts' | 'history'>('dashboard');
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [emergencyType, setEmergencyType] = useState<string>('');

  useEffect(() => {
    loadUserData();
    loadEmergencyData();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadEmergencyData = async () => {
    // Mock emergency contacts
    const mockContacts: EmergencyContact[] = [
      {
        id: 'CONT-001',
        name: 'Fire Department',
        role: 'Emergency Services',
        phone: '911',
        email: 'dispatch@firestation.gov',
        type: 'emergency_services',
        priority: 'primary',
        available: true
      },
      {
        id: 'CONT-002',
        name: 'Police Department',
        role: 'Emergency Services',
        phone: '911',
        email: 'dispatch@police.gov',
        type: 'emergency_services',
        priority: 'primary',
        available: true
      },
      {
        id: 'CONT-003',
        name: 'John Security',
        role: 'Security Manager',
        phone: '+1-555-0123',
        email: 'john.security@fairflow.com',
        type: 'internal',
        priority: 'primary',
        available: true
      },
      {
        id: 'CONT-004',
        name: 'Jane Safety',
        role: 'Safety Officer',
        phone: '+1-555-0124',
        email: 'jane.safety@fairflow.com',
        type: 'internal',
        priority: 'primary',
        available: true
      },
      {
        id: 'CONT-005',
        name: 'Emergency Medical Services',
        role: 'Medical Emergency',
        phone: '911',
        email: 'dispatch@ems.gov',
        type: 'emergency_services',
        priority: 'primary',
        available: true
      },
      {
        id: 'CONT-006',
        name: 'Building Management',
        role: 'Facility Manager',
        phone: '+1-555-0125',
        email: 'facilities@building.com',
        type: 'external',
        priority: 'secondary',
        available: true
      }
    ];

    // Mock emergency procedures
    const mockProcedures: EmergencyProcedure[] = [
      {
        id: 'PROC-001',
        type: 'fire',
        title: 'Fire Emergency Response',
        description: 'Immediate response protocol for fire emergencies',
        steps: [
          'Activate fire alarm system',
          'Call 911 immediately',
          'Evacuate all personnel using designated routes',
          'Ensure all fire doors are closed',
          'Meet at designated assembly point',
          'Conduct headcount and report to fire department'
        ],
        contacts: ['CONT-001', 'CONT-003', 'CONT-004'],
        estimatedTime: 15,
        severity: 'critical'
      },
      {
        id: 'PROC-002',
        type: 'medical',
        title: 'Medical Emergency Response',
        description: 'Response protocol for medical emergencies',
        steps: [
          'Assess the situation and ensure scene safety',
          'Call 911 for medical emergency',
          'Provide first aid if trained',
          'Clear area around the injured person',
          'Guide emergency medical services to location',
          'Document incident details'
        ],
        contacts: ['CONT-005', 'CONT-004'],
        estimatedTime: 10,
        severity: 'high'
      },
      {
        id: 'PROC-003',
        type: 'security',
        title: 'Security Breach Response',
        description: 'Response protocol for security incidents',
        steps: [
          'Secure the immediate area',
          'Contact security team',
          'Preserve evidence if safe to do so',
          'Contact law enforcement if necessary',
          'Document all observations',
          'Coordinate with management'
        ],
        contacts: ['CONT-002', 'CONT-003'],
        estimatedTime: 20,
        severity: 'high'
      },
      {
        id: 'PROC-004',
        type: 'evacuation',
        title: 'Building Evacuation',
        description: 'General evacuation procedures',
        steps: [
          'Sound evacuation alarm',
          'Use nearest safe exit route',
          'Assist those who need help',
          'Do not use elevators',
          'Proceed to assembly point',
          'Wait for all-clear from authorities'
        ],
        contacts: ['CONT-003', 'CONT-004', 'CONT-006'],
        estimatedTime: 12,
        severity: 'medium'
      }
    ];

    // Mock active emergencies
    const mockActiveEmergencies: ActiveEmergency[] = [
      {
        id: 'EMG-001',
        type: 'medical',
        title: 'Employee Injury - Warehouse',
        location: 'Warehouse Section B',
        severity: 'medium',
        status: 'responding',
        startTime: '2024-01-15T14:30:00Z',
        reportedBy: 'Warehouse Supervisor',
        assignedTeam: ['Jane Safety', 'Medical Team'],
        description: 'Employee slipped and fell, possible ankle injury',
        updates: [
          {
            id: 'UPD-001',
            timestamp: '2024-01-15T14:30:00Z',
            message: 'Emergency reported - employee injury in warehouse',
            updatedBy: 'Warehouse Supervisor',
            type: 'status'
          },
          {
            id: 'UPD-002',
            timestamp: '2024-01-15T14:32:00Z',
            message: 'EMS contacted and en route',
            updatedBy: 'Jane Safety',
            type: 'action'
          },
          {
            id: 'UPD-003',
            timestamp: '2024-01-15T14:35:00Z',
            message: 'First aid administered, patient stable',
            updatedBy: 'Medical Team',
            type: 'status'
          }
        ]
      }
    ];

    setContacts(mockContacts);
    setProcedures(mockProcedures);
    setActiveEmergencies(mockActiveEmergencies);
  };

  if (!permissionService.hasPermission('emergency_response')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="medical" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Emergency Response Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires emergency response permissions</Text>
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
      case 'active': return '#FF3B30';
      case 'responding': return '#FF9500';
      case 'contained': return '#5856D6';
      case 'resolved': return '#34C759';
      default: return theme.colors.text.secondary;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'fire': return 'flame';
      case 'medical': return 'medical';
      case 'security': return 'shield';
      case 'natural_disaster': return 'thunderstorm';
      case 'evacuation': return 'exit';
      case 'lockdown': return 'lock-closed';
      default: return 'warning';
    }
  };

  const handleEmergencyCall = (contact: EmergencyContact) => {
    Alert.alert(
      "Emergency Contact",
      `Call ${contact.name} at ${contact.phone}?`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Call Now", 
          style: "destructive",
          onPress: () => {
            Alert.alert("Calling...", `Dialing ${contact.phone}`);
          }
        }
      ]
    );
  };

  const handleDeclareEmergency = (type: string) => {
    setEmergencyType(type);
    setShowEmergencyModal(true);
  };

  const confirmEmergency = () => {
    Alert.alert(
      "Declare Emergency",
      `This will activate emergency protocols for ${emergencyType}. Continue?`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Declare Emergency", 
          style: "destructive",
          onPress: () => {
            setShowEmergencyModal(false);
            Alert.alert("Emergency Declared", "Emergency response protocols have been activated. All relevant personnel have been notified.");
          }
        }
      ]
    );
  };

  const renderDashboardTab = () => (
    <View style={styles.tabContent}>
      {/* Emergency Status */}
      <View style={styles.statusCard}>
        <View style={styles.statusHeader}>
          <Text style={styles.statusTitle}>Emergency Status</Text>
          <View style={[
            styles.statusIndicator, 
            { backgroundColor: activeEmergencies.length > 0 ? '#FF3B30' : '#34C759' }
          ]} />
        </View>
        <Text style={styles.statusDescription}>
          {activeEmergencies.length > 0 
            ? `${activeEmergencies.length} active emergency(ies)` 
            : 'All systems normal - No active emergencies'
          }
        </Text>
      </View>

      {/* Quick Emergency Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Emergency Actions</Text>
        <View style={styles.emergencyGrid}>
          {[
            { type: 'fire', label: 'Fire', icon: 'flame', color: '#FF3B30' },
            { type: 'medical', label: 'Medical', icon: 'medical', color: '#FF9500' },
            { type: 'security', label: 'Security', icon: 'shield', color: '#5856D6' },
            { type: 'evacuation', label: 'Evacuation', icon: 'exit', color: '#007AFF' }
          ].map((emergency) => (
            <TouchableOpacity 
              key={emergency.type}
              style={[styles.emergencyButton, { borderColor: emergency.color }]}
              onPress={() => handleDeclareEmergency(emergency.type)}
            >
              <Ionicons 
                name={emergency.icon as any} 
                size={32} 
                color={emergency.color} 
              />
              <Text style={[styles.emergencyButtonText, { color: emergency.color }]}>
                {emergency.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Active Emergencies */}
      {activeEmergencies.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Active Emergencies</Text>
          {activeEmergencies.map((emergency) => (
            <View key={emergency.id} style={styles.emergencyCard}>
              <View style={styles.emergencyHeader}>
                <View style={styles.emergencyInfo}>
                  <View style={styles.emergencyIcon}>
                    <Ionicons 
                      name={getTypeIcon(emergency.type) as any} 
                      size={20} 
                      color="#FFFFFF" 
                    />
                  </View>
                  <View style={styles.emergencyDetails}>
                    <Text style={styles.emergencyTitle}>{emergency.title}</Text>
                    <Text style={styles.emergencyLocation}>{emergency.location}</Text>
                    <Text style={styles.emergencyTime}>
                      Started: {new Date(emergency.startTime).toLocaleString()}
                    </Text>
                  </View>
                </View>
                <View style={styles.emergencyMeta}>
                  <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(emergency.severity) }]}>
                    <Text style={styles.severityText}>{emergency.severity.toUpperCase()}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(emergency.status) }]}>
                    <Text style={styles.statusText}>{emergency.status.toUpperCase()}</Text>
                  </View>
                </View>
              </View>

              <Text style={styles.emergencyDescription}>{emergency.description}</Text>

              <View style={styles.emergencyTeam}>
                <Text style={styles.teamLabel}>Assigned Team:</Text>
                <Text style={styles.teamMembers}>{emergency.assignedTeam.join(', ')}</Text>
              </View>

              <View style={styles.emergencyActions}>
                <TouchableOpacity style={styles.emergencyActionButton}>
                  <Ionicons name="call" size={16} color="#FF3B30" />
                  <Text style={styles.emergencyActionText}>Call Team</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.emergencyActionButton}>
                  <Ionicons name="create" size={16} color="#007AFF" />
                  <Text style={styles.emergencyActionText}>Update</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.emergencyActionButton}>
                  <Ionicons name="checkmark" size={16} color="#34C759" />
                  <Text style={styles.emergencyActionText}>Resolve</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Emergency Contacts */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Emergency Contacts</Text>
        {contacts.filter(c => c.priority === 'primary').slice(0, 3).map((contact) => (
          <TouchableOpacity 
            key={contact.id} 
            style={styles.contactCard}
            onPress={() => handleEmergencyCall(contact)}
          >
            <View style={styles.contactInfo}>
              <Text style={styles.contactName}>{contact.name}</Text>
              <Text style={styles.contactRole}>{contact.role}</Text>
              <Text style={styles.contactPhone}>{contact.phone}</Text>
            </View>
            <View style={styles.contactActions}>
              <View style={[
                styles.availabilityIndicator, 
                { backgroundColor: contact.available ? '#34C759' : '#FF3B30' }
              ]} />
              <Ionicons name="call" size={24} color="#007AFF" />
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderProceduresTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Emergency Procedures</Text>
        <TouchableOpacity style={styles.addButton}>
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>

      {procedures.map((procedure) => (
        <View key={procedure.id} style={styles.procedureCard}>
          <View style={styles.procedureHeader}>
            <View style={styles.procedureInfo}>
              <View style={styles.procedureIcon}>
                <Ionicons 
                  name={getTypeIcon(procedure.type) as any} 
                  size={20} 
                  color="#FFFFFF" 
                />
              </View>
              <View style={styles.procedureDetails}>
                <Text style={styles.procedureTitle}>{procedure.title}</Text>
                <Text style={styles.procedureDescription}>{procedure.description}</Text>
                <Text style={styles.procedureTime}>
                  Estimated time: {procedure.estimatedTime} minutes
                </Text>
              </View>
            </View>
            <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(procedure.severity) }]}>
              <Text style={styles.severityText}>{procedure.severity.toUpperCase()}</Text>
            </View>
          </View>

          <View style={styles.procedureSteps}>
            <Text style={styles.stepsLabel}>Steps:</Text>
            {procedure.steps.map((step, index) => (
              <View key={index} style={styles.stepItem}>
                <Text style={styles.stepNumber}>{index + 1}.</Text>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>

          <View style={styles.procedureActions}>
            <TouchableOpacity style={styles.procedureActionButton}>
              <Ionicons name="play" size={16} color="#007AFF" />
              <Text style={styles.procedureActionText}>Execute</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.procedureActionButton}>
              <Ionicons name="document" size={16} color="#34C759" />
              <Text style={styles.procedureActionText}>View Full</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.procedureActionButton}>
              <Ionicons name="share" size={16} color="#FF9500" />
              <Text style={styles.procedureActionText}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </View>
  );

  const renderContactsTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Emergency Contacts</Text>
        <TouchableOpacity style={styles.addButton}>
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>

      {['primary', 'secondary', 'backup'].map((priority) => (
        <View key={priority} style={styles.contactSection}>
          <Text style={styles.contactSectionTitle}>
            {priority.charAt(0).toUpperCase() + priority.slice(1)} Contacts
          </Text>
          {contacts.filter(c => c.priority === priority).map((contact) => (
            <TouchableOpacity 
              key={contact.id} 
              style={styles.contactCard}
              onPress={() => handleEmergencyCall(contact)}
            >
              <View style={styles.contactInfo}>
                <Text style={styles.contactName}>{contact.name}</Text>
                <Text style={styles.contactRole}>{contact.role}</Text>
                <Text style={styles.contactPhone}>{contact.phone}</Text>
                <Text style={styles.contactEmail}>{contact.email}</Text>
              </View>
              <View style={styles.contactActions}>
                <View style={styles.contactType}>
                  <Text style={styles.contactTypeText}>
                    {contact.type.replace('_', ' ').toUpperCase()}
                  </Text>
                </View>
                <View style={[
                  styles.availabilityIndicator, 
                  { backgroundColor: contact.available ? '#34C759' : '#FF3B30' }
                ]} />
                <TouchableOpacity style={styles.callButton}>
                  <Ionicons name="call" size={20} color="#007AFF" />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      ))}
    </View>
  );

  const renderHistoryTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Emergency History</Text>
        <TouchableOpacity style={styles.exportButton}>
          <Ionicons name="download" size={20} color={theme.colors.text.primary} />
          <Text style={styles.exportButtonText}>Export</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.historyStats}>
        <Text style={styles.historyStatsTitle}>This Month</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>3</Text>
            <Text style={styles.statLabel}>Total Emergencies</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>8.5m</Text>
            <Text style={styles.statLabel}>Avg Response Time</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>100%</Text>
            <Text style={styles.statLabel}>Resolution Rate</Text>
          </View>
        </View>
      </View>

      <View style={styles.historyList}>
        {[
          {
            id: 'HIST-001',
            type: 'medical',
            title: 'Employee Injury - Resolved',
            date: '2024-01-10',
            duration: '45 minutes',
            severity: 'medium'
          },
          {
            id: 'HIST-002',
            type: 'fire',
            title: 'False Fire Alarm - Resolved',
            date: '2024-01-08',
            duration: '20 minutes',
            severity: 'low'
          },
          {
            id: 'HIST-003',
            type: 'security',
            title: 'Unauthorized Access - Resolved',
            date: '2024-01-05',
            duration: '1.5 hours',
            severity: 'high'
          }
        ].map((item) => (
          <View key={item.id} style={styles.historyCard}>
            <View style={styles.historyHeader}>
              <View style={styles.historyIcon}>
                <Ionicons 
                  name={getTypeIcon(item.type) as any} 
                  size={20} 
                  color="#FFFFFF" 
                />
              </View>
              <View style={styles.historyInfo}>
                <Text style={styles.historyTitle}>{item.title}</Text>
                <Text style={styles.historyDate}>{item.date}</Text>
                <Text style={styles.historyDuration}>Duration: {item.duration}</Text>
              </View>
              <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(item.severity) }]}>
                <Text style={styles.severityText}>{item.severity.toUpperCase()}</Text>
              </View>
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
        <Text style={styles.headerTitle}>Emergency Response</Text>
        <TouchableOpacity style={styles.alertButton}>
          <Ionicons name="warning" size={24} color="#FF3B30" />
        </TouchableOpacity>
      </View>

      <View style={styles.tabSelector}>
        {[
          { key: 'dashboard', label: 'Dashboard', icon: 'grid' },
          { key: 'procedures', label: 'Procedures', icon: 'list' },
          { key: 'contacts', label: 'Contacts', icon: 'people' },
          { key: 'history', label: 'History', icon: 'time' }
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
              size={18} 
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
        {selectedTab === 'procedures' && renderProceduresTab()}
        {selectedTab === 'contacts' && renderContactsTab()}
        {selectedTab === 'history' && renderHistoryTab()}
      </ScrollView>

      {/* Emergency Declaration Modal */}
      <Modal
        visible={showEmergencyModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowEmergencyModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowEmergencyModal(false)}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Declare Emergency</Text>
            <TouchableOpacity onPress={confirmEmergency}>
              <Text style={styles.modalConfirm}>Declare</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.modalContent}>
            <View style={styles.emergencyTypeDisplay}>
              <Ionicons 
                name={getTypeIcon(emergencyType) as any} 
                size={48} 
                color="#FF3B30" 
              />
              <Text style={styles.emergencyTypeTitle}>
                {emergencyType.charAt(0).toUpperCase() + emergencyType.slice(1)} Emergency
              </Text>
            </View>

            <View style={styles.warningBox}>
              <Ionicons name="warning" size={24} color="#FF9500" />
              <Text style={styles.warningText}>
                This will immediately activate emergency response protocols and notify all relevant personnel.
              </Text>
            </View>

            <View style={styles.procedurePreview}>
              <Text style={styles.previewTitle}>Emergency Procedure:</Text>
              {procedures.find(p => p.type === emergencyType)?.steps.slice(0, 3).map((step, index) => (
                <Text key={index} style={styles.previewStep}>
                  {index + 1}. {step}
                </Text>
              ))}
            </View>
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
  alertButton: {
    padding: 8,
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
    fontSize: 11,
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
  statusTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statusDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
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
  emergencyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  emergencyButton: {
    width: '48%',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
  },
  emergencyButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 8,
  },
  emergencyCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  emergencyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  emergencyInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  emergencyIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FF3B30',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  emergencyDetails: {
    flex: 1,
  },
  emergencyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  emergencyLocation: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  emergencyTime: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  emergencyMeta: {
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
  emergencyDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 12,
  },
  emergencyTeam: {
    marginBottom: 12,
  },
  teamLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.secondary,
  },
  teamMembers: {
    fontSize: 14,
    color: theme.colors.text.primary,
    marginTop: 2,
  },
  emergencyActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  emergencyActionButton: {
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
  emergencyActionText: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  contactCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  contactRole: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  contactPhone: {
    fontSize: 14,
    color: theme.colors.text.primary,
    marginTop: 4,
    fontWeight: '600',
  },
  contactEmail: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  contactActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  contactType: {
    backgroundColor: theme.colors.background.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  contactTypeText: {
    fontSize: 8,
    color: theme.colors.text.secondary,
    fontWeight: '600',
  },
  availabilityIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  callButton: {
    padding: 4,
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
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
  procedureCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  procedureHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  procedureInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  procedureIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  procedureDetails: {
    flex: 1,
  },
  procedureTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  procedureDescription: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  procedureTime: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  procedureSteps: {
    marginBottom: 12,
  },
  stepsLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
  stepItem: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  stepNumber: {
    fontSize: 12,
    color: theme.colors.text.primary,
    fontWeight: '600',
    width: 20,
  },
  stepText: {
    fontSize: 12,
    color: theme.colors.text.primary,
    flex: 1,
  },
  procedureActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  procedureActionButton: {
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
  procedureActionText: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  contactSection: {
    marginBottom: 24,
  },
  contactSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  historyStats: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  historyStatsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
    textAlign: 'center',
  },
  historyList: {
    flex: 1,
  },
  historyCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#8E8E93',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  historyInfo: {
    flex: 1,
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  historyDate: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  historyDuration: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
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
  modalCancel: {
    fontSize: 16,
    color: theme.colors.text.secondary,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  modalConfirm: {
    fontSize: 16,
    color: '#FF3B30',
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  emergencyTypeDisplay: {
    alignItems: 'center',
    marginBottom: 24,
  },
  emergencyTypeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 12,
  },
  warningBox: {
    flexDirection: 'row',
    backgroundColor: '#FFF3CD',
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
    alignItems: 'flex-start',
    gap: 12,
  },
  warningText: {
    fontSize: 14,
    color: '#856404',
    flex: 1,
  },
  procedurePreview: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  previewStep: {
    fontSize: 14,
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
});
