import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

const { width } = Dimensions.get('window');

interface ThreatIndicator {
  id: string;
  name: string;
  type: 'network' | 'physical' | 'personnel' | 'cyber' | 'environmental';
  severity: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  description: string;
  source: string;
  firstDetected: string;
  lastUpdated: string;
  status: 'active' | 'monitoring' | 'mitigated' | 'false_positive';
  indicators: string[];
  recommendations: string[];
}

interface ThreatLevel {
  level: 'green' | 'yellow' | 'orange' | 'red';
  name: string;
  description: string;
  score: number;
  factors: string[];
}

interface VulnerabilityAssessment {
  id: string;
  category: 'infrastructure' | 'application' | 'network' | 'personnel' | 'physical';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  cvssScore: number;
  exploitability: 'low' | 'medium' | 'high';
  impact: 'low' | 'medium' | 'high';
  status: 'open' | 'in_progress' | 'resolved' | 'accepted';
  discoveredDate: string;
  dueDate: string;
  assignedTo: string;
}

export default function ThreatAssessment() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [threats, setThreats] = useState<ThreatIndicator[]>([]);
  const [threatLevel, setThreatLevel] = useState<ThreatLevel | null>(null);
  const [vulnerabilities, setVulnerabilities] = useState<VulnerabilityAssessment[]>([]);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'threats' | 'vulnerabilities' | 'intelligence'>('overview');

  useEffect(() => {
    loadUserData();
    loadThreatData();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadThreatData = async () => {
    // Mock threat indicators
    const mockThreats: ThreatIndicator[] = [
      {
        id: 'THR-001',
        name: 'Suspicious Network Traffic',
        type: 'network',
        severity: 'high',
        confidence: 85,
        description: 'Unusual outbound traffic patterns detected from internal network',
        source: 'Network IDS',
        firstDetected: '2024-01-15T14:30:00Z',
        lastUpdated: '2024-01-15T15:45:00Z',
        status: 'active',
        indicators: [
          'Large data transfers to unknown external IPs',
          'Traffic during off-hours',
          'Encrypted communication channels'
        ],
        recommendations: [
          'Block suspicious IP addresses',
          'Investigate affected systems',
          'Review network access logs'
        ]
      },
      {
        id: 'THR-002',
        name: 'Phishing Campaign Targeting',
        type: 'cyber',
        severity: 'medium',
        confidence: 92,
        description: 'Targeted phishing emails detected in employee inboxes',
        source: 'Email Security Gateway',
        firstDetected: '2024-01-15T10:15:00Z',
        lastUpdated: '2024-01-15T14:20:00Z',
        status: 'mitigated',
        indicators: [
          'Spoofed sender addresses',
          'Malicious attachments',
          'Social engineering tactics'
        ],
        recommendations: [
          'Employee security awareness training',
          'Enhanced email filtering',
          'Incident response procedures'
        ]
      },
      {
        id: 'THR-003',
        name: 'Unauthorized Physical Access Attempt',
        type: 'physical',
        severity: 'medium',
        confidence: 78,
        description: 'Individual attempted to access restricted area without proper credentials',
        source: 'Physical Security System',
        firstDetected: '2024-01-15T08:30:00Z',
        lastUpdated: '2024-01-15T09:00:00Z',
        status: 'monitoring',
        indicators: [
          'Badge access denied',
          'Tailgating attempt',
          'Loitering near secure entrance'
        ],
        recommendations: [
          'Review security footage',
          'Enhance access controls',
          'Security guard patrol increase'
        ]
      }
    ];

    // Mock threat level
    const mockThreatLevel: ThreatLevel = {
      level: 'yellow',
      name: 'Elevated',
      description: 'Heightened security awareness required',
      score: 65,
      factors: [
        'Active network threats detected',
        'Recent phishing attempts',
        'Increased suspicious activity',
        'External threat intelligence alerts'
      ]
    };

    // Mock vulnerabilities
    const mockVulnerabilities: VulnerabilityAssessment[] = [
      {
        id: 'VUL-001',
        category: 'application',
        title: 'SQL Injection Vulnerability',
        description: 'Web application vulnerable to SQL injection attacks',
        severity: 'high',
        cvssScore: 8.2,
        exploitability: 'high',
        impact: 'high',
        status: 'in_progress',
        discoveredDate: '2024-01-10',
        dueDate: '2024-01-25',
        assignedTo: 'Development Team'
      },
      {
        id: 'VUL-002',
        category: 'infrastructure',
        title: 'Outdated Server Operating System',
        description: 'Critical security patches missing on production servers',
        severity: 'critical',
        cvssScore: 9.1,
        exploitability: 'medium',
        impact: 'high',
        status: 'open',
        discoveredDate: '2024-01-12',
        dueDate: '2024-01-20',
        assignedTo: 'IT Operations'
      },
      {
        id: 'VUL-003',
        category: 'network',
        title: 'Weak WiFi Encryption',
        description: 'Guest network using outdated WEP encryption',
        severity: 'medium',
        cvssScore: 6.5,
        exploitability: 'medium',
        impact: 'medium',
        status: 'resolved',
        discoveredDate: '2024-01-08',
        dueDate: '2024-01-15',
        assignedTo: 'Network Team'
      }
    ];

    setThreats(mockThreats);
    setThreatLevel(mockThreatLevel);
    setVulnerabilities(mockVulnerabilities);
  };

  if (!permissionService.hasPermission('threat_assessment')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="shield" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Threat Assessment Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires threat assessment permissions</Text>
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

  const getThreatLevelColor = (level: string) => {
    switch (level) {
      case 'green': return '#34C759';
      case 'yellow': return '#FF9500';
      case 'orange': return '#FF6B35';
      case 'red': return '#FF3B30';
      default: return theme.colors.text.secondary;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#FF3B30';
      case 'monitoring': return '#FF9500';
      case 'mitigated': return '#34C759';
      case 'false_positive': return '#8E8E93';
      case 'open': return '#FF3B30';
      case 'in_progress': return '#FF9500';
      case 'resolved': return '#34C759';
      case 'accepted': return '#5856D6';
      default: return theme.colors.text.secondary;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'network': return 'wifi';
      case 'physical': return 'business';
      case 'personnel': return 'people';
      case 'cyber': return 'bug';
      case 'environmental': return 'leaf';
      case 'infrastructure': return 'server';
      case 'application': return 'code';
      default: return 'shield';
    }
  };

  const handleThreatAction = (threatId: string, action: string) => {
    Alert.alert(
      "Threat Action",
      `${action} threat ${threatId}?`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Confirm", 
          onPress: () => {
            if (action === 'Mitigate') {
              setThreats(prev => prev.map(threat => 
                threat.id === threatId 
                  ? { ...threat, status: 'mitigated', lastUpdated: new Date().toISOString() }
                  : threat
              ));
            }
            Alert.alert("Success", `Threat ${action.toLowerCase()} completed`);
          }
        }
      ]
    );
  };

  const renderOverviewTab = () => (
    <View style={styles.tabContent}>
      {/* Threat Level */}
      {threatLevel && (
        <View style={styles.threatLevelCard}>
          <View style={styles.threatLevelHeader}>
            <Text style={styles.threatLevelTitle}>Current Threat Level</Text>
            <View style={[
              styles.threatLevelIndicator, 
              { backgroundColor: getThreatLevelColor(threatLevel.level) }
            ]}>
              <Text style={styles.threatLevelText}>
                {threatLevel.level.toUpperCase()}
              </Text>
            </View>
          </View>
          <Text style={styles.threatLevelName}>{threatLevel.name}</Text>
          <Text style={styles.threatLevelDescription}>{threatLevel.description}</Text>
          <View style={styles.threatScore}>
            <Text style={styles.scoreLabel}>Threat Score:</Text>
            <Text style={[styles.scoreValue, { color: getThreatLevelColor(threatLevel.level) }]}>
              {threatLevel.score}/100
            </Text>
          </View>
          <View style={styles.scoreBar}>
            <View 
              style={[
                styles.scoreFill, 
                { 
                  width: `${threatLevel.score}%`,
                  backgroundColor: getThreatLevelColor(threatLevel.level)
                }
              ]} 
            />
          </View>
        </View>
      )}

      {/* Threat Summary */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Threat Summary</Text>
        <View style={styles.summaryGrid}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{threats.filter(t => t.status === 'active').length}</Text>
            <Text style={styles.summaryLabel}>Active Threats</Text>
            <Ionicons name="warning" size={24} color="#FF3B30" />
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{threats.filter(t => t.severity === 'high' || t.severity === 'critical').length}</Text>
            <Text style={styles.summaryLabel}>High Priority</Text>
            <Ionicons name="alert-circle" size={24} color="#FF9500" />
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{vulnerabilities.filter(v => v.status === 'open').length}</Text>
            <Text style={styles.summaryLabel}>Open Vulnerabilities</Text>
            <Ionicons name="shield-outline" size={24} color="#5856D6" />
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{threats.filter(t => t.status === 'mitigated').length}</Text>
            <Text style={styles.summaryLabel}>Mitigated</Text>
            <Ionicons name="checkmark-circle" size={24} color="#34C759" />
          </View>
        </View>
      </View>

      {/* Recent Threats */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Threats</Text>
          <TouchableOpacity onPress={() => setSelectedTab('threats')}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>
        {threats.slice(0, 3).map((threat) => (
          <View key={threat.id} style={styles.threatCard}>
            <View style={styles.threatHeader}>
              <View style={styles.threatInfo}>
                <View style={styles.threatIcon}>
                  <Ionicons 
                    name={getTypeIcon(threat.type) as any} 
                    size={20} 
                    color="#FFFFFF" 
                  />
                </View>
                <View style={styles.threatDetails}>
                  <Text style={styles.threatName}>{threat.name}</Text>
                  <Text style={styles.threatDescription}>{threat.description}</Text>
                  <Text style={styles.threatSource}>Source: {threat.source}</Text>
                </View>
              </View>
              <View style={styles.threatMeta}>
                <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(threat.severity) }]}>
                  <Text style={styles.severityText}>{threat.severity.toUpperCase()}</Text>
                </View>
                <Text style={styles.confidenceText}>{threat.confidence}% confidence</Text>
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* Threat Factors */}
      {threatLevel && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contributing Factors</Text>
          <View style={styles.factorsList}>
            {threatLevel.factors.map((factor, index) => (
              <View key={index} style={styles.factorItem}>
                <Ionicons name="chevron-forward" size={16} color={theme.colors.text.secondary} />
                <Text style={styles.factorText}>{factor}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );

  const renderThreatsTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Threat Indicators ({threats.length})</Text>
        <TouchableOpacity style={styles.scanButton}>
          <Ionicons name="scan" size={20} color="#FFFFFF" />
          <Text style={styles.scanButtonText}>Scan</Text>
        </TouchableOpacity>
      </View>

      {threats.map((threat) => (
        <View key={threat.id} style={styles.threatCard}>
          <View style={styles.threatHeader}>
            <View style={styles.threatInfo}>
              <View style={styles.threatIcon}>
                <Ionicons 
                  name={getTypeIcon(threat.type) as any} 
                  size={20} 
                  color="#FFFFFF" 
                />
              </View>
              <View style={styles.threatDetails}>
                <Text style={styles.threatName}>{threat.name}</Text>
                <Text style={styles.threatDescription}>{threat.description}</Text>
                <Text style={styles.threatSource}>Source: {threat.source}</Text>
                <Text style={styles.threatTimestamp}>
                  Detected: {new Date(threat.firstDetected).toLocaleString()}
                </Text>
              </View>
            </View>
            <View style={styles.threatMeta}>
              <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(threat.severity) }]}>
                <Text style={styles.severityText}>{threat.severity.toUpperCase()}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(threat.status) }]}>
                <Text style={styles.statusText}>{threat.status.toUpperCase()}</Text>
              </View>
              <Text style={styles.confidenceText}>{threat.confidence}% confidence</Text>
            </View>
          </View>

          <View style={styles.indicatorsList}>
            <Text style={styles.indicatorsLabel}>Indicators:</Text>
            {threat.indicators.map((indicator, index) => (
              <View key={index} style={styles.indicatorItem}>
                <Ionicons name="alert-circle" size={12} color="#FF9500" />
                <Text style={styles.indicatorText}>{indicator}</Text>
              </View>
            ))}
          </View>

          <View style={styles.recommendationsList}>
            <Text style={styles.recommendationsLabel}>Recommendations:</Text>
            {threat.recommendations.map((recommendation, index) => (
              <View key={index} style={styles.recommendationItem}>
                <Ionicons name="checkmark-circle" size={12} color="#34C759" />
                <Text style={styles.recommendationText}>{recommendation}</Text>
              </View>
            ))}
          </View>

          <View style={styles.threatActions}>
            <TouchableOpacity 
              style={styles.threatActionButton}
              onPress={() => handleThreatAction(threat.id, 'Investigate')}
            >
              <Ionicons name="search" size={16} color="#007AFF" />
              <Text style={styles.threatActionText}>Investigate</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.threatActionButton}
              onPress={() => handleThreatAction(threat.id, 'Mitigate')}
            >
              <Ionicons name="shield" size={16} color="#34C759" />
              <Text style={styles.threatActionText}>Mitigate</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.threatActionButton}
              onPress={() => handleThreatAction(threat.id, 'False Positive')}
            >
              <Ionicons name="close-circle" size={16} color="#8E8E93" />
              <Text style={styles.threatActionText}>False Positive</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </View>
  );

  const renderVulnerabilitiesTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Vulnerabilities ({vulnerabilities.length})</Text>
        <TouchableOpacity style={styles.assessButton}>
          <Ionicons name="analytics" size={20} color="#FFFFFF" />
          <Text style={styles.assessButtonText}>Assess</Text>
        </TouchableOpacity>
      </View>

      {vulnerabilities.map((vulnerability) => (
        <View key={vulnerability.id} style={styles.vulnerabilityCard}>
          <View style={styles.vulnerabilityHeader}>
            <View style={styles.vulnerabilityInfo}>
              <View style={styles.vulnerabilityIcon}>
                <Ionicons 
                  name={getTypeIcon(vulnerability.category) as any} 
                  size={20} 
                  color="#FFFFFF" 
                />
              </View>
              <View style={styles.vulnerabilityDetails}>
                <Text style={styles.vulnerabilityTitle}>{vulnerability.title}</Text>
                <Text style={styles.vulnerabilityDescription}>{vulnerability.description}</Text>
                <Text style={styles.vulnerabilityAssigned}>
                  Assigned to: {vulnerability.assignedTo}
                </Text>
              </View>
            </View>
            <View style={styles.vulnerabilityMeta}>
              <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(vulnerability.severity) }]}>
                <Text style={styles.severityText}>{vulnerability.severity.toUpperCase()}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(vulnerability.status) }]}>
                <Text style={styles.statusText}>{vulnerability.status.replace('_', ' ').toUpperCase()}</Text>
              </View>
            </View>
          </View>

          <View style={styles.vulnerabilityMetrics}>
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>CVSS Score</Text>
              <Text style={[styles.metricValue, { color: getSeverityColor(vulnerability.severity) }]}>
                {vulnerability.cvssScore}
              </Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>Exploitability</Text>
              <Text style={styles.metricValue}>{vulnerability.exploitability}</Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>Impact</Text>
              <Text style={styles.metricValue}>{vulnerability.impact}</Text>
            </View>
          </View>

          <View style={styles.vulnerabilityDates}>
            <Text style={styles.dateText}>
              Discovered: {new Date(vulnerability.discoveredDate).toLocaleDateString()}
            </Text>
            <Text style={styles.dateText}>
              Due: {new Date(vulnerability.dueDate).toLocaleDateString()}
            </Text>
          </View>

          <View style={styles.vulnerabilityActions}>
            <TouchableOpacity style={styles.vulnerabilityActionButton}>
              <Ionicons name="create" size={16} color="#007AFF" />
              <Text style={styles.vulnerabilityActionText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.vulnerabilityActionButton}>
              <Ionicons name="checkmark" size={16} color="#34C759" />
              <Text style={styles.vulnerabilityActionText}>Resolve</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.vulnerabilityActionButton}>
              <Ionicons name="time" size={16} color="#FF9500" />
              <Text style={styles.vulnerabilityActionText}>Extend</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </View>
  );

  const renderIntelligenceTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Threat Intelligence</Text>
        <TouchableOpacity style={styles.updateButton}>
          <Ionicons name="refresh" size={20} color={theme.colors.text.primary} />
          <Text style={styles.updateButtonText}>Update</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.intelligenceCard}>
        <Text style={styles.intelligenceTitle}>Global Threat Landscape</Text>
        <View style={styles.intelligenceStats}>
          <View style={styles.intelligenceStat}>
            <Text style={styles.intelligenceStatValue}>1,247</Text>
            <Text style={styles.intelligenceStatLabel}>New Threats Today</Text>
          </View>
          <View style={styles.intelligenceStat}>
            <Text style={styles.intelligenceStatValue}>89%</Text>
            <Text style={styles.intelligenceStatLabel}>Detection Rate</Text>
          </View>
          <View style={styles.intelligenceStat}>
            <Text style={styles.intelligenceStatValue}>15m</Text>
            <Text style={styles.intelligenceStatLabel}>Avg Response Time</Text>
          </View>
        </View>
      </View>

      <View style={styles.threatCategories}>
        <Text style={styles.categoriesTitle}>Threat Categories</Text>
        {[
          { name: 'Malware', count: 45, trend: 'up' },
          { name: 'Phishing', count: 32, trend: 'down' },
          { name: 'Ransomware', count: 18, trend: 'up' },
          { name: 'Data Breach', count: 12, trend: 'stable' },
          { name: 'DDoS', count: 8, trend: 'down' }
        ].map((category, index) => (
          <View key={index} style={styles.categoryItem}>
            <View style={styles.categoryInfo}>
              <Text style={styles.categoryName}>{category.name}</Text>
              <Text style={styles.categoryCount}>{category.count} incidents</Text>
            </View>
            <View style={styles.categoryTrend}>
              <Ionicons 
                name={
                  category.trend === 'up' ? 'trending-up' : 
                  category.trend === 'down' ? 'trending-down' : 'remove'
                } 
                size={16} 
                color={
                  category.trend === 'up' ? '#FF3B30' : 
                  category.trend === 'down' ? '#34C759' : '#8E8E93'
                } 
              />
              <Text style={styles.trendText}>{category.trend}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.intelligenceSources}>
        <Text style={styles.sourcesTitle}>Intelligence Sources</Text>
        {[
          { name: 'MITRE ATT&CK', status: 'active', lastUpdate: '2 hours ago' },
          { name: 'NIST CVE Database', status: 'active', lastUpdate: '1 hour ago' },
          { name: 'Threat Intelligence Feeds', status: 'active', lastUpdate: '30 minutes ago' },
          { name: 'Security Vendors', status: 'active', lastUpdate: '15 minutes ago' }
        ].map((source, index) => (
          <View key={index} style={styles.sourceItem}>
            <View style={styles.sourceInfo}>
              <Text style={styles.sourceName}>{source.name}</Text>
              <Text style={styles.sourceUpdate}>Last update: {source.lastUpdate}</Text>
            </View>
            <View style={[styles.sourceStatus, { backgroundColor: '#34C759' }]}>
              <Text style={styles.sourceStatusText}>ACTIVE</Text>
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
        <Text style={styles.headerTitle}>Threat Assessment</Text>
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
          { key: 'threats', label: 'Threats', icon: 'warning' },
          { key: 'vulnerabilities', label: 'Vulnerabilities', icon: 'shield-outline' },
          { key: 'intelligence', label: 'Intelligence', icon: 'analytics' }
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
        {selectedTab === 'overview' && renderOverviewTab()}
        {selectedTab === 'threats' && renderThreatsTab()}
        {selectedTab === 'vulnerabilities' && renderVulnerabilitiesTab()}
        {selectedTab === 'intelligence' && renderIntelligenceTab()}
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
  threatLevelCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  threatLevelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  threatLevelTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  threatLevelIndicator: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  threatLevelText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  threatLevelName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  threatLevelDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 12,
  },
  threatScore: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  scoreLabel: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  scoreValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  scoreBar: {
    height: 8,
    backgroundColor: theme.colors.border,
    borderRadius: 4,
  },
  scoreFill: {
    height: 8,
    borderRadius: 4,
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
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  summaryCard: {
    width: (width - 44) / 2,
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 8,
    textAlign: 'center',
  },
  threatCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  threatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  threatInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  threatIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#5856D6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  threatDetails: {
    flex: 1,
  },
  threatName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  threatDescription: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  threatSource: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  threatTimestamp: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  threatMeta: {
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
  confidenceText: {
    fontSize: 10,
    color: theme.colors.text.secondary,
  },
  factorsList: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  factorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  factorText: {
    fontSize: 14,
    color: theme.colors.text.primary,
    flex: 1,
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
  assessButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  assessButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  updateButton: {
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
  updateButtonText: {
    color: theme.colors.text.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  indicatorsList: {
    marginBottom: 12,
  },
  indicatorsLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
  indicatorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  indicatorText: {
    fontSize: 12,
    color: theme.colors.text.primary,
    flex: 1,
  },
  recommendationsList: {
    marginBottom: 12,
  },
  recommendationsLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
  recommendationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  recommendationText: {
    fontSize: 12,
    color: theme.colors.text.primary,
    flex: 1,
  },
  threatActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  threatActionButton: {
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
  threatActionText: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  vulnerabilityCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  vulnerabilityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  vulnerabilityInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  vulnerabilityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FF9500',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  vulnerabilityDetails: {
    flex: 1,
  },
  vulnerabilityTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  vulnerabilityDescription: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  vulnerabilityAssigned: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  vulnerabilityMeta: {
    alignItems: 'flex-end',
    gap: 4,
  },
  vulnerabilityMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
    paddingVertical: 8,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 8,
  },
  metricItem: {
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 10,
    color: theme.colors.text.secondary,
  },
  metricValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 2,
  },
  vulnerabilityDates: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  dateText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  vulnerabilityActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  vulnerabilityActionButton: {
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
  vulnerabilityActionText: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  intelligenceCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  intelligenceTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  intelligenceStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  intelligenceStat: {
    alignItems: 'center',
  },
  intelligenceStatValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  intelligenceStatLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
    textAlign: 'center',
  },
  threatCategories: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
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
  categoryTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trendText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  intelligenceSources: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  sourcesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  sourceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  sourceInfo: {
    flex: 1,
  },
  sourceName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  sourceUpdate: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  sourceStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  sourceStatusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});
