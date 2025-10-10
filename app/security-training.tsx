import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface TrainingModule {
  id: string;
  title: string;
  description: string;
  category: 'cybersecurity' | 'physical_security' | 'data_protection' | 'compliance' | 'emergency_response';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number; // minutes
  status: 'not_started' | 'in_progress' | 'completed' | 'expired';
  completionRate: number;
  dueDate: string;
  mandatory: boolean;
  lastAccessed?: string;
  score?: number;
}

interface TrainingProgress {
  userId: string;
  userName: string;
  department: string;
  completedModules: number;
  totalModules: number;
  overallScore: number;
  lastActivity: string;
  complianceStatus: 'compliant' | 'non_compliant' | 'at_risk';
  upcomingDeadlines: number;
}

interface SecurityAwareness {
  id: string;
  type: 'phishing_simulation' | 'security_quiz' | 'policy_update' | 'threat_alert';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  targetAudience: string[];
  createdDate: string;
  expiryDate: string;
  responseRate: number;
  status: 'active' | 'completed' | 'expired';
}

export default function SecurityTraining() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [modules, setModules] = useState<TrainingModule[]>([]);
  const [progress, setProgress] = useState<TrainingProgress[]>([]);
  const [awareness, setAwareness] = useState<SecurityAwareness[]>([]);
  const [selectedTab, setSelectedTab] = useState<'dashboard' | 'modules' | 'progress' | 'awareness'>('dashboard');
  const [selectedModule, setSelectedModule] = useState<TrainingModule | null>(null);
  const [showModuleModal, setShowModuleModal] = useState(false);

  useEffect(() => {
    loadUserData();
    loadTrainingData();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadTrainingData = async () => {
    // Mock training modules
    const mockModules: TrainingModule[] = [
      {
        id: 'MOD-001',
        title: 'Cybersecurity Fundamentals',
        description: 'Basic cybersecurity principles and best practices',
        category: 'cybersecurity',
        difficulty: 'beginner',
        duration: 45,
        status: 'completed',
        completionRate: 100,
        dueDate: '2024-02-01',
        mandatory: true,
        lastAccessed: '2024-01-10T14:30:00Z',
        score: 92
      },
      {
        id: 'MOD-002',
        title: 'Phishing Awareness Training',
        description: 'Identify and respond to phishing attacks',
        category: 'cybersecurity',
        difficulty: 'intermediate',
        duration: 30,
        status: 'in_progress',
        completionRate: 65,
        dueDate: '2024-01-25',
        mandatory: true,
        lastAccessed: '2024-01-14T10:15:00Z'
      },
      {
        id: 'MOD-003',
        title: 'Data Protection and Privacy',
        description: 'GDPR compliance and data handling procedures',
        category: 'data_protection',
        difficulty: 'intermediate',
        duration: 60,
        status: 'not_started',
        completionRate: 0,
        dueDate: '2024-02-15',
        mandatory: true
      },
      {
        id: 'MOD-004',
        title: 'Physical Security Protocols',
        description: 'Building access, visitor management, and security procedures',
        category: 'physical_security',
        difficulty: 'beginner',
        duration: 25,
        status: 'completed',
        completionRate: 100,
        dueDate: '2024-01-20',
        mandatory: false,
        lastAccessed: '2024-01-08T16:45:00Z',
        score: 88
      },
      {
        id: 'MOD-005',
        title: 'Emergency Response Procedures',
        description: 'Fire safety, evacuation, and emergency protocols',
        category: 'emergency_response',
        difficulty: 'beginner',
        duration: 35,
        status: 'not_started',
        completionRate: 0,
        dueDate: '2024-02-10',
        mandatory: true
      }
    ];

    // Mock training progress
    const mockProgress: TrainingProgress[] = [
      {
        userId: 'USR-001',
        userName: 'John Driver',
        department: 'Operations',
        completedModules: 2,
        totalModules: 5,
        overallScore: 85,
        lastActivity: '2024-01-14T10:15:00Z',
        complianceStatus: 'at_risk',
        upcomingDeadlines: 2
      },
      {
        userId: 'USR-002',
        userName: 'Jane Admin',
        department: 'Administration',
        completedModules: 4,
        totalModules: 5,
        overallScore: 94,
        lastActivity: '2024-01-15T14:20:00Z',
        complianceStatus: 'compliant',
        upcomingDeadlines: 1
      },
      {
        userId: 'USR-003',
        userName: 'Bob Warehouse',
        department: 'Warehouse',
        completedModules: 1,
        totalModules: 5,
        overallScore: 78,
        lastActivity: '2024-01-12T09:30:00Z',
        complianceStatus: 'non_compliant',
        upcomingDeadlines: 3
      }
    ];

    // Mock security awareness
    const mockAwareness: SecurityAwareness[] = [
      {
        id: 'AWR-001',
        type: 'phishing_simulation',
        title: 'Monthly Phishing Test',
        description: 'Simulated phishing email to test employee awareness',
        severity: 'medium',
        targetAudience: ['All Employees'],
        createdDate: '2024-01-15',
        expiryDate: '2024-01-22',
        responseRate: 78,
        status: 'active'
      },
      {
        id: 'AWR-002',
        type: 'threat_alert',
        title: 'New Ransomware Threat',
        description: 'Alert about emerging ransomware targeting logistics companies',
        severity: 'high',
        targetAudience: ['IT Staff', 'Management'],
        createdDate: '2024-01-14',
        expiryDate: '2024-01-21',
        responseRate: 95,
        status: 'active'
      },
      {
        id: 'AWR-003',
        type: 'policy_update',
        title: 'Updated Password Policy',
        description: 'New password requirements and multi-factor authentication',
        severity: 'medium',
        targetAudience: ['All Employees'],
        createdDate: '2024-01-10',
        expiryDate: '2024-01-17',
        responseRate: 100,
        status: 'completed'
      }
    ];

    setModules(mockModules);
    setProgress(mockProgress);
    setAwareness(mockAwareness);
  };

  if (!permissionService.hasPermission('security_training')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="school" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Security Training Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires security training permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#34C759';
      case 'in_progress': return '#FF9500';
      case 'not_started': return '#8E8E93';
      case 'expired': return '#FF3B30';
      case 'compliant': return '#34C759';
      case 'non_compliant': return '#FF3B30';
      case 'at_risk': return '#FF9500';
      case 'active': return '#007AFF';
      default: return theme.colors.text.secondary;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return '#34C759';
      case 'medium': return '#FF9500';
      case 'high': return '#FF3B30';
      default: return theme.colors.text.secondary;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'cybersecurity': return 'shield-checkmark';
      case 'physical_security': return 'business';
      case 'data_protection': return 'document-lock';
      case 'compliance': return 'checkmark-circle';
      case 'emergency_response': return 'medical';
      default: return 'school';
    }
  };

  const getAwarenessIcon = (type: string) => {
    switch (type) {
      case 'phishing_simulation': return 'mail';
      case 'security_quiz': return 'help-circle';
      case 'policy_update': return 'document-text';
      case 'threat_alert': return 'warning';
      default: return 'information-circle';
    }
  };

  const handleStartModule = (module: TrainingModule) => {
    setSelectedModule(module);
    setShowModuleModal(true);
  };

  const handleCompleteModule = () => {
    if (selectedModule) {
      setModules(prev => prev.map(module => 
        module.id === selectedModule.id 
          ? { ...module, status: 'completed', completionRate: 100, score: Math.floor(Math.random() * 20) + 80 }
          : module
      ));
      setShowModuleModal(false);
      Alert.alert("Module Completed", `You have successfully completed ${selectedModule.title}`);
    }
  };

  const renderDashboardTab = () => (
    <View style={styles.tabContent}>
      {/* Training Overview */}
      <View style={styles.overviewCard}>
        <Text style={styles.overviewTitle}>My Training Progress</Text>
        <View style={styles.overviewStats}>
          <View style={styles.overviewStat}>
            <Text style={styles.overviewStatValue}>
              {modules.filter(m => m.status === 'completed').length}/{modules.length}
            </Text>
            <Text style={styles.overviewStatLabel}>Modules Completed</Text>
          </View>
          <View style={styles.overviewStat}>
            <Text style={styles.overviewStatValue}>
              {modules.filter(m => m.score).reduce((acc, m) => acc + (m.score || 0), 0) / modules.filter(m => m.score).length || 0}%
            </Text>
            <Text style={styles.overviewStatLabel}>Average Score</Text>
          </View>
          <View style={styles.overviewStat}>
            <Text style={styles.overviewStatValue}>
              {modules.filter(m => m.mandatory && new Date(m.dueDate) < new Date()).length}
            </Text>
            <Text style={styles.overviewStatLabel}>Overdue</Text>
          </View>
        </View>
      </View>

      {/* Mandatory Training */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Mandatory Training</Text>
        {modules.filter(m => m.mandatory && m.status !== 'completed').slice(0, 3).map((module) => (
          <TouchableOpacity 
            key={module.id} 
            style={styles.moduleCard}
            onPress={() => handleStartModule(module)}
          >
            <View style={styles.moduleHeader}>
              <View style={styles.moduleInfo}>
                <View style={styles.moduleIcon}>
                  <Ionicons 
                    name={getCategoryIcon(module.category) as any} 
                    size={20} 
                    color="#FFFFFF" 
                  />
                </View>
                <View style={styles.moduleDetails}>
                  <Text style={styles.moduleTitle}>{module.title}</Text>
                  <Text style={styles.moduleDescription}>{module.description}</Text>
                  <Text style={styles.moduleDuration}>{module.duration} minutes</Text>
                </View>
              </View>
              <View style={styles.moduleMeta}>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(module.status) }]}>
                  <Text style={styles.statusText}>{module.status.replace('_', ' ').toUpperCase()}</Text>
                </View>
                <Text style={styles.dueDate}>
                  Due: {new Date(module.dueDate).toLocaleDateString()}
                </Text>
              </View>
            </View>
            
            {module.status === 'in_progress' && (
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { width: `${module.completionRate}%` }
                  ]} 
                />
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Security Awareness */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Security Awareness</Text>
        {awareness.filter(a => a.status === 'active').slice(0, 2).map((item) => (
          <View key={item.id} style={styles.awarenessCard}>
            <View style={styles.awarenessHeader}>
              <View style={styles.awarenessInfo}>
                <View style={styles.awarenessIcon}>
                  <Ionicons 
                    name={getAwarenessIcon(item.type) as any} 
                    size={20} 
                    color="#FFFFFF" 
                  />
                </View>
                <View style={styles.awarenessDetails}>
                  <Text style={styles.awarenessTitle}>{item.title}</Text>
                  <Text style={styles.awarenessDescription}>{item.description}</Text>
                  <Text style={styles.awarenessExpiry}>
                    Expires: {new Date(item.expiryDate).toLocaleDateString()}
                  </Text>
                </View>
              </View>
              <View style={styles.awarenessMeta}>
                <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(item.severity) }]}>
                  <Text style={styles.severityText}>{item.severity.toUpperCase()}</Text>
                </View>
                <Text style={styles.responseRate}>{item.responseRate}% response</Text>
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="play" size={24} color="#007AFF" />
            <Text style={styles.actionButtonText}>Start Training</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="document-text" size={24} color="#34C759" />
            <Text style={styles.actionButtonText}>View Certificates</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="analytics" size={24} color="#FF9500" />
            <Text style={styles.actionButtonText}>Progress Report</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="help-circle" size={24} color="#5856D6" />
            <Text style={styles.actionButtonText}>Help & Support</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderModulesTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Training Modules ({modules.length})</Text>
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="filter" size={20} color={theme.colors.text.primary} />
          <Text style={styles.filterButtonText}>Filter</Text>
        </TouchableOpacity>
      </View>

      {modules.map((module) => (
        <TouchableOpacity 
          key={module.id} 
          style={styles.moduleCard}
          onPress={() => handleStartModule(module)}
        >
          <View style={styles.moduleHeader}>
            <View style={styles.moduleInfo}>
              <View style={styles.moduleIcon}>
                <Ionicons 
                  name={getCategoryIcon(module.category) as any} 
                  size={20} 
                  color="#FFFFFF" 
                />
              </View>
              <View style={styles.moduleDetails}>
                <Text style={styles.moduleTitle}>{module.title}</Text>
                <Text style={styles.moduleDescription}>{module.description}</Text>
                <View style={styles.moduleMetadata}>
                  <Text style={styles.moduleDuration}>{module.duration} minutes</Text>
                  <Text style={styles.moduleDifficulty}>
                    {module.difficulty.charAt(0).toUpperCase() + module.difficulty.slice(1)}
                  </Text>
                  {module.mandatory && (
                    <Text style={styles.mandatoryText}>MANDATORY</Text>
                  )}
                </View>
              </View>
            </View>
            <View style={styles.moduleMeta}>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(module.status) }]}>
                <Text style={styles.statusText}>{module.status.replace('_', ' ').toUpperCase()}</Text>
              </View>
              <Text style={styles.dueDate}>
                Due: {new Date(module.dueDate).toLocaleDateString()}
              </Text>
              {module.score && (
                <Text style={styles.moduleScore}>Score: {module.score}%</Text>
              )}
            </View>
          </View>
          
          {module.status === 'in_progress' && (
            <View style={styles.progressContainer}>
              <Text style={styles.progressLabel}>Progress: {module.completionRate}%</Text>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { width: `${module.completionRate}%` }
                  ]} 
                />
              </View>
            </View>
          )}

          {module.lastAccessed && (
            <Text style={styles.lastAccessed}>
              Last accessed: {new Date(module.lastAccessed).toLocaleString()}
            </Text>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderProgressTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Team Progress</Text>
        <TouchableOpacity style={styles.exportButton}>
          <Ionicons name="download" size={20} color={theme.colors.text.primary} />
          <Text style={styles.exportButtonText}>Export</Text>
        </TouchableOpacity>
      </View>

      {progress.map((userProgress) => (
        <View key={userProgress.userId} style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <View style={styles.progressInfo}>
              <Text style={styles.progressUserName}>{userProgress.userName}</Text>
              <Text style={styles.progressDepartment}>{userProgress.department}</Text>
              <Text style={styles.progressActivity}>
                Last activity: {new Date(userProgress.lastActivity).toLocaleDateString()}
              </Text>
            </View>
            <View style={styles.progressMeta}>
              <View style={[
                styles.complianceStatus, 
                { backgroundColor: getStatusColor(userProgress.complianceStatus) }
              ]}>
                <Text style={styles.complianceText}>
                  {userProgress.complianceStatus.replace('_', ' ').toUpperCase()}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.progressStats}>
            <View style={styles.progressStat}>
              <Text style={styles.progressStatValue}>
                {userProgress.completedModules}/{userProgress.totalModules}
              </Text>
              <Text style={styles.progressStatLabel}>Modules</Text>
            </View>
            <View style={styles.progressStat}>
              <Text style={styles.progressStatValue}>{userProgress.overallScore}%</Text>
              <Text style={styles.progressStatLabel}>Score</Text>
            </View>
            <View style={styles.progressStat}>
              <Text style={styles.progressStatValue}>{userProgress.upcomingDeadlines}</Text>
              <Text style={styles.progressStatLabel}>Deadlines</Text>
            </View>
          </View>

          <View style={styles.progressBarContainer}>
            <Text style={styles.progressBarLabel}>
              Completion: {Math.round((userProgress.completedModules / userProgress.totalModules) * 100)}%
            </Text>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${(userProgress.completedModules / userProgress.totalModules) * 100}%` }
                ]} 
              />
            </View>
          </View>
        </View>
      ))}
    </View>
  );

  const renderAwarenessTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Security Awareness</Text>
        <TouchableOpacity style={styles.createButton}>
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.createButtonText}>Create</Text>
        </TouchableOpacity>
      </View>

      {awareness.map((item) => (
        <View key={item.id} style={styles.awarenessCard}>
          <View style={styles.awarenessHeader}>
            <View style={styles.awarenessInfo}>
              <View style={styles.awarenessIcon}>
                <Ionicons 
                  name={getAwarenessIcon(item.type) as any} 
                  size={20} 
                  color="#FFFFFF" 
                />
              </View>
              <View style={styles.awarenessDetails}>
                <Text style={styles.awarenessTitle}>{item.title}</Text>
                <Text style={styles.awarenessDescription}>{item.description}</Text>
                <Text style={styles.awarenessTarget}>
                  Target: {item.targetAudience.join(', ')}
                </Text>
                <Text style={styles.awarenessDates}>
                  {new Date(item.createdDate).toLocaleDateString()} - {new Date(item.expiryDate).toLocaleDateString()}
                </Text>
              </View>
            </View>
            <View style={styles.awarenessMeta}>
              <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(item.severity) }]}>
                <Text style={styles.severityText}>{item.severity.toUpperCase()}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
              </View>
              <Text style={styles.responseRate}>{item.responseRate}% response</Text>
            </View>
          </View>

          <View style={styles.awarenessActions}>
            <TouchableOpacity style={styles.awarenessActionButton}>
              <Ionicons name="eye" size={16} color="#007AFF" />
              <Text style={styles.awarenessActionText}>View</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.awarenessActionButton}>
              <Ionicons name="create" size={16} color="#34C759" />
              <Text style={styles.awarenessActionText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.awarenessActionButton}>
              <Ionicons name="analytics" size={16} color="#FF9500" />
              <Text style={styles.awarenessActionText}>Analytics</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Security Training</Text>
        <TouchableOpacity style={styles.certificateButton}>
          <Ionicons name="ribbon" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.tabSelector}>
        {[
          { key: 'dashboard', label: 'Dashboard', icon: 'grid' },
          { key: 'modules', label: 'Modules', icon: 'school' },
          { key: 'progress', label: 'Progress', icon: 'analytics' },
          { key: 'awareness', label: 'Awareness', icon: 'shield-checkmark' }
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
              size={16} 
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
        {selectedTab === 'modules' && renderModulesTab()}
        {selectedTab === 'progress' && renderProgressTab()}
        {selectedTab === 'awareness' && renderAwarenessTab()}
      </ScrollView>

      {/* Module Detail Modal */}
      <Modal
        visible={showModuleModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowModuleModal(false)}
      >
        {selectedModule && (
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowModuleModal(false)}>
                <Text style={styles.modalClose}>Close</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Training Module</Text>
              <TouchableOpacity onPress={handleCompleteModule}>
                <Text style={styles.modalStart}>
                  {selectedModule.status === 'not_started' ? 'Start' : 'Complete'}
                </Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalContent}>
              <View style={styles.moduleDetailHeader}>
                <View style={styles.moduleDetailIcon}>
                  <Ionicons 
                    name={getCategoryIcon(selectedModule.category) as any} 
                    size={32} 
                    color="#FFFFFF" 
                  />
                </View>
                <Text style={styles.moduleDetailTitle}>{selectedModule.title}</Text>
                <Text style={styles.moduleDetailDescription}>{selectedModule.description}</Text>
              </View>

              <View style={styles.moduleDetailInfo}>
                <View style={styles.detailInfoItem}>
                  <Text style={styles.detailInfoLabel}>Duration</Text>
                  <Text style={styles.detailInfoValue}>{selectedModule.duration} minutes</Text>
                </View>
                <View style={styles.detailInfoItem}>
                  <Text style={styles.detailInfoLabel}>Difficulty</Text>
                  <Text style={styles.detailInfoValue}>
                    {selectedModule.difficulty.charAt(0).toUpperCase() + selectedModule.difficulty.slice(1)}
                  </Text>
                </View>
                <View style={styles.detailInfoItem}>
                  <Text style={styles.detailInfoLabel}>Due Date</Text>
                  <Text style={styles.detailInfoValue}>
                    {new Date(selectedModule.dueDate).toLocaleDateString()}
                  </Text>
                </View>
                <View style={styles.detailInfoItem}>
                  <Text style={styles.detailInfoLabel}>Mandatory</Text>
                  <Text style={styles.detailInfoValue}>
                    {selectedModule.mandatory ? 'Yes' : 'No'}
                  </Text>
                </View>
              </View>

              <View style={styles.moduleContent}>
                <Text style={styles.contentTitle}>Module Content</Text>
                <Text style={styles.contentDescription}>
                  This training module covers essential security concepts and best practices. 
                  You will learn about threat identification, prevention strategies, and proper response procedures.
                </Text>
                
                <View style={styles.contentTopics}>
                  <Text style={styles.topicsTitle}>Topics Covered:</Text>
                  {[
                    'Security fundamentals and principles',
                    'Common threats and vulnerabilities',
                    'Best practices and procedures',
                    'Incident response and reporting',
                    'Compliance requirements'
                  ].map((topic, index) => (
                    <View key={index} style={styles.topicItem}>
                      <Ionicons name="checkmark-circle" size={16} color="#34C759" />
                      <Text style={styles.topicText}>{topic}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </ScrollView>
          </View>
        )}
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
  certificateButton: {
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
    fontSize: 10,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  tabContent: {
    flex: 1,
  },
  overviewCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  overviewTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  overviewStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  overviewStat: {
    alignItems: 'center',
  },
  overviewStatValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  overviewStatLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
    textAlign: 'center',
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
  moduleCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  moduleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  moduleInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  moduleIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  moduleDetails: {
    flex: 1,
  },
  moduleTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  moduleDescription: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  moduleMetadata: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  moduleDuration: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  moduleDifficulty: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  mandatoryText: {
    fontSize: 10,
    color: '#FF3B30',
    fontWeight: 'bold',
  },
  moduleMeta: {
    alignItems: 'flex-end',
    gap: 4,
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
  dueDate: {
    fontSize: 10,
    color: theme.colors.text.secondary,
  },
  moduleScore: {
    fontSize: 10,
    color: theme.colors.text.secondary,
  },
  progressContainer: {
    marginTop: 8,
  },
  progressLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  progressBar: {
    height: 4,
    backgroundColor: theme.colors.border,
    borderRadius: 2,
  },
  progressFill: {
    height: 4,
    backgroundColor: '#34C759',
    borderRadius: 2,
  },
  lastAccessed: {
    fontSize: 10,
    color: theme.colors.text.secondary,
    marginTop: 8,
  },
  awarenessCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  awarenessHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  awarenessInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  awarenessIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#5856D6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  awarenessDetails: {
    flex: 1,
  },
  awarenessTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  awarenessDescription: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  awarenessTarget: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  awarenessDates: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  awarenessExpiry: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  awarenessMeta: {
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
  responseRate: {
    fontSize: 10,
    color: theme.colors.text.secondary,
  },
  awarenessActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  awarenessActionButton: {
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
  awarenessActionText: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.colors.text.primary,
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
  progressCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  progressInfo: {
    flex: 1,
  },
  progressUserName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  progressDepartment: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  progressActivity: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  progressMeta: {
    alignItems: 'flex-end',
  },
  complianceStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  complianceText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  progressStat: {
    alignItems: 'center',
  },
  progressStatValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  progressStatLabel: {
    fontSize: 10,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  progressBarContainer: {
    marginTop: 8,
  },
  progressBarLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 4,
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
  modalStart: {
    fontSize: 16,
    color: theme.colors.accent,
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  moduleDetailHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  moduleDetailIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  moduleDetailTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  moduleDetailDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  moduleDetailInfo: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  detailInfoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  detailInfoLabel: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  detailInfoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  moduleContent: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  contentTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  contentDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 16,
    lineHeight: 20,
  },
  contentTopics: {
    marginTop: 8,
  },
  topicsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  topicItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  topicText: {
    fontSize: 14,
    color: theme.colors.text.primary,
    flex: 1,
  },
});
