import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

const { width } = Dimensions.get('window');

interface Camera {
  id: string;
  name: string;
  location: string;
  type: 'indoor' | 'outdoor' | 'vehicle' | 'warehouse' | 'entrance';
  status: 'online' | 'offline' | 'maintenance' | 'recording';
  resolution: string;
  lastActivity: string;
  recordingEnabled: boolean;
  motionDetection: boolean;
  nightVision: boolean;
  coordinates: { x: number; y: number; };
}

interface SecurityEvent {
  id: string;
  cameraId: string;
  cameraName: string;
  type: 'motion_detected' | 'person_detected' | 'vehicle_detected' | 'intrusion' | 'loitering' | 'object_left';
  timestamp: string;
  confidence: number;
  description: string;
  location: string;
  severity: 'low' | 'medium' | 'high';
  reviewed: boolean;
}

interface SurveillanceMetrics {
  totalCameras: number;
  onlineCameras: number;
  recordingCameras: number;
  eventsToday: number;
  storageUsed: number;
  storageTotal: number;
}

export default function SurveillanceCenter() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [metrics, setMetrics] = useState<SurveillanceMetrics | null>(null);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'cameras' | 'events' | 'recordings'>('overview');
  const [selectedCamera, setSelectedCamera] = useState<Camera | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  useEffect(() => {
    loadUserData();
    loadSurveillanceData();
    
    // Simulate real-time updates
    const interval = setInterval(() => {
      updateRealTimeData();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadSurveillanceData = async () => {
    // Mock camera data
    const mockCameras: Camera[] = [
      {
        id: 'CAM-001',
        name: 'Main Entrance',
        location: 'Building A - Front Door',
        type: 'entrance',
        status: 'online',
        resolution: '1920x1080',
        lastActivity: '2024-01-15T14:30:00Z',
        recordingEnabled: true,
        motionDetection: true,
        nightVision: true,
        coordinates: { x: 50, y: 30 }
      },
      {
        id: 'CAM-002',
        name: 'Warehouse Floor',
        location: 'Warehouse - Section A',
        type: 'warehouse',
        status: 'online',
        resolution: '1920x1080',
        lastActivity: '2024-01-15T14:25:00Z',
        recordingEnabled: true,
        motionDetection: true,
        nightVision: false,
        coordinates: { x: 150, y: 80 }
      },
      {
        id: 'CAM-003',
        name: 'Loading Dock',
        location: 'Warehouse - Loading Bay 1',
        type: 'outdoor',
        status: 'recording',
        resolution: '2560x1440',
        lastActivity: '2024-01-15T14:28:00Z',
        recordingEnabled: true,
        motionDetection: true,
        nightVision: true,
        coordinates: { x: 200, y: 120 }
      },
      {
        id: 'CAM-004',
        name: 'Parking Lot',
        location: 'Outdoor - Employee Parking',
        type: 'outdoor',
        status: 'online',
        resolution: '1920x1080',
        lastActivity: '2024-01-15T14:20:00Z',
        recordingEnabled: true,
        motionDetection: true,
        nightVision: true,
        coordinates: { x: 80, y: 160 }
      },
      {
        id: 'CAM-005',
        name: 'Office Hallway',
        location: 'Building A - 2nd Floor',
        type: 'indoor',
        status: 'maintenance',
        resolution: '1920x1080',
        lastActivity: '2024-01-15T10:00:00Z',
        recordingEnabled: false,
        motionDetection: false,
        nightVision: false,
        coordinates: { x: 120, y: 50 }
      },
      {
        id: 'CAM-006',
        name: 'Delivery Vehicle',
        location: 'Mobile Unit - Truck 001',
        type: 'vehicle',
        status: 'online',
        resolution: '1280x720',
        lastActivity: '2024-01-15T14:32:00Z',
        recordingEnabled: true,
        motionDetection: false,
        nightVision: true,
        coordinates: { x: 250, y: 100 }
      }
    ];

    // Mock security events
    const mockEvents: SecurityEvent[] = [
      {
        id: 'EVT-001',
        cameraId: 'CAM-001',
        cameraName: 'Main Entrance',
        type: 'person_detected',
        timestamp: '2024-01-15T14:30:00Z',
        confidence: 95,
        description: 'Person detected entering building',
        location: 'Building A - Front Door',
        severity: 'low',
        reviewed: false
      },
      {
        id: 'EVT-002',
        cameraId: 'CAM-003',
        cameraName: 'Loading Dock',
        type: 'vehicle_detected',
        timestamp: '2024-01-15T14:28:00Z',
        confidence: 88,
        description: 'Delivery truck arrived at loading dock',
        location: 'Warehouse - Loading Bay 1',
        severity: 'low',
        reviewed: true
      },
      {
        id: 'EVT-003',
        cameraId: 'CAM-004',
        cameraName: 'Parking Lot',
        type: 'loitering',
        timestamp: '2024-01-15T14:15:00Z',
        confidence: 72,
        description: 'Person standing in parking lot for extended period',
        location: 'Outdoor - Employee Parking',
        severity: 'medium',
        reviewed: false
      },
      {
        id: 'EVT-004',
        cameraId: 'CAM-002',
        cameraName: 'Warehouse Floor',
        type: 'motion_detected',
        timestamp: '2024-01-15T14:25:00Z',
        confidence: 85,
        description: 'Motion detected in warehouse after hours',
        location: 'Warehouse - Section A',
        severity: 'high',
        reviewed: false
      }
    ];

    // Mock metrics
    const mockMetrics: SurveillanceMetrics = {
      totalCameras: mockCameras.length,
      onlineCameras: mockCameras.filter(c => c.status === 'online' || c.status === 'recording').length,
      recordingCameras: mockCameras.filter(c => c.recordingEnabled && c.status !== 'offline').length,
      eventsToday: 24,
      storageUsed: 2.4, // TB
      storageTotal: 10.0 // TB
    };

    setCameras(mockCameras);
    setEvents(mockEvents);
    setMetrics(mockMetrics);
  };

  const updateRealTimeData = () => {
    // Simulate new events
    const newEventTypes = ['motion_detected', 'person_detected', 'vehicle_detected'];
    const randomType = newEventTypes[Math.floor(Math.random() * newEventTypes.length)];
    const randomCamera = cameras[Math.floor(Math.random() * cameras.length)];
    
    if (randomCamera && Math.random() > 0.7) { // 30% chance of new event
      const newEvent: SecurityEvent = {
        id: `EVT-${Date.now()}`,
        cameraId: randomCamera.id,
        cameraName: randomCamera.name,
        type: randomType as any,
        timestamp: new Date().toISOString(),
        confidence: Math.floor(Math.random() * 30) + 70,
        description: `${randomType.replace('_', ' ')} detected`,
        location: randomCamera.location,
        severity: Math.random() > 0.8 ? 'high' : Math.random() > 0.5 ? 'medium' : 'low',
        reviewed: false
      };
      
      setEvents(prev => [newEvent, ...prev.slice(0, 19)]); // Keep last 20 events
    }
  };

  if (!permissionService.hasPermission('surveillance')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="videocam" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Surveillance Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires surveillance permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return '#34C759';
      case 'recording': return '#FF9500';
      case 'offline': return '#FF3B30';
      case 'maintenance': return '#8E8E93';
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

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'indoor': return 'home';
      case 'outdoor': return 'sunny';
      case 'vehicle': return 'car';
      case 'warehouse': return 'business';
      case 'entrance': return 'enter';
      default: return 'videocam';
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'motion_detected': return 'walk';
      case 'person_detected': return 'person';
      case 'vehicle_detected': return 'car';
      case 'intrusion': return 'warning';
      case 'loitering': return 'time';
      case 'object_left': return 'cube';
      default: return 'alert-circle';
    }
  };

  const handleCameraControl = (cameraId: string, action: string) => {
    Alert.alert(
      "Camera Control",
      `${action} camera ${cameraId}?`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Confirm", 
          onPress: () => {
            if (action === 'Start Recording') {
              setCameras(prev => prev.map(cam => 
                cam.id === cameraId 
                  ? { ...cam, status: 'recording', recordingEnabled: true }
                  : cam
              ));
            } else if (action === 'Stop Recording') {
              setCameras(prev => prev.map(cam => 
                cam.id === cameraId 
                  ? { ...cam, status: 'online', recordingEnabled: false }
                  : cam
              ));
            }
            Alert.alert("Success", `Camera ${action.toLowerCase()} completed`);
          }
        }
      ]
    );
  };

  const renderOverviewTab = () => (
    <View style={styles.tabContent}>
      {/* Metrics */}
      {metrics && (
        <View style={styles.metricsSection}>
          <Text style={styles.sectionTitle}>System Overview</Text>
          <View style={styles.metricsGrid}>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{metrics.totalCameras}</Text>
              <Text style={styles.metricLabel}>Total Cameras</Text>
              <Ionicons name="videocam" size={24} color="#007AFF" />
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{metrics.onlineCameras}</Text>
              <Text style={styles.metricLabel}>Online</Text>
              <Ionicons name="checkmark-circle" size={24} color="#34C759" />
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{metrics.recordingCameras}</Text>
              <Text style={styles.metricLabel}>Recording</Text>
              <Ionicons name="radio-button-on" size={24} color="#FF9500" />
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{metrics.eventsToday}</Text>
              <Text style={styles.metricLabel}>Events Today</Text>
              <Ionicons name="alert-circle" size={24} color="#5856D6" />
            </View>
          </View>
        </View>
      )}

      {/* Storage Status */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Storage Status</Text>
        <View style={styles.storageCard}>
          <View style={styles.storageInfo}>
            <Text style={styles.storageUsed}>
              {metrics?.storageUsed.toFixed(1)} TB used
            </Text>
            <Text style={styles.storageTotal}>
              of {metrics?.storageTotal.toFixed(1)} TB total
            </Text>
          </View>
          <View style={styles.storageBar}>
            <View 
              style={[
                styles.storageFill, 
                { 
                  width: `${metrics ? (metrics.storageUsed / metrics.storageTotal) * 100 : 0}%`,
                  backgroundColor: metrics && (metrics.storageUsed / metrics.storageTotal) > 0.8 ? '#FF3B30' : '#34C759'
                }
              ]} 
            />
          </View>
          <Text style={styles.storagePercentage}>
            {metrics ? Math.round((metrics.storageUsed / metrics.storageTotal) * 100) : 0}% used
          </Text>
        </View>
      </View>

      {/* Live Feed Grid */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Live Feeds</Text>
        <View style={styles.feedGrid}>
          {cameras.filter(cam => cam.status === 'online' || cam.status === 'recording').slice(0, 4).map((camera) => (
            <TouchableOpacity 
              key={camera.id} 
              style={styles.feedCard}
              onPress={() => setSelectedCamera(camera)}
            >
              <View style={styles.feedHeader}>
                <Text style={styles.feedName}>{camera.name}</Text>
                <View style={[styles.feedStatus, { backgroundColor: getStatusColor(camera.status) }]} />
              </View>
              <View style={styles.feedPreview}>
                <Ionicons name="videocam" size={32} color={theme.colors.text.secondary} />
                <Text style={styles.feedResolution}>{camera.resolution}</Text>
              </View>
              <Text style={styles.feedLocation}>{camera.location}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Recent Events */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Events</Text>
          <TouchableOpacity onPress={() => setSelectedTab('events')}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>
        {events.slice(0, 3).map((event) => (
          <View key={event.id} style={styles.eventCard}>
            <View style={styles.eventHeader}>
              <View style={styles.eventIcon}>
                <Ionicons 
                  name={getEventIcon(event.type) as any} 
                  size={20} 
                  color="#FFFFFF" 
                />
              </View>
              <View style={styles.eventInfo}>
                <Text style={styles.eventDescription}>{event.description}</Text>
                <Text style={styles.eventCamera}>{event.cameraName}</Text>
                <Text style={styles.eventTimestamp}>
                  {new Date(event.timestamp).toLocaleString()}
                </Text>
              </View>
              <View style={styles.eventMeta}>
                <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(event.severity) }]}>
                  <Text style={styles.severityText}>{event.severity.toUpperCase()}</Text>
                </View>
                <Text style={styles.confidenceText}>{event.confidence}%</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  const renderCamerasTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Cameras ({cameras.length})</Text>
        <TouchableOpacity style={styles.addCameraButton}>
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.addCameraButtonText}>Add Camera</Text>
        </TouchableOpacity>
      </View>

      {cameras.map((camera) => (
        <View key={camera.id} style={styles.cameraCard}>
          <View style={styles.cameraHeader}>
            <View style={styles.cameraInfo}>
              <View style={styles.cameraIcon}>
                <Ionicons 
                  name={getTypeIcon(camera.type) as any} 
                  size={20} 
                  color="#FFFFFF" 
                />
              </View>
              <View style={styles.cameraDetails}>
                <Text style={styles.cameraName}>{camera.name}</Text>
                <Text style={styles.cameraLocation}>{camera.location}</Text>
                <Text style={styles.cameraResolution}>{camera.resolution}</Text>
              </View>
            </View>
            <View style={styles.cameraMeta}>
              <View style={[styles.cameraStatus, { backgroundColor: getStatusColor(camera.status) }]}>
                <Text style={styles.cameraStatusText}>{camera.status.toUpperCase()}</Text>
              </View>
            </View>
          </View>

          <View style={styles.cameraFeatures}>
            <View style={styles.featureItem}>
              <Ionicons 
                name={camera.recordingEnabled ? 'radio-button-on' : 'radio-button-off'} 
                size={16} 
                color={camera.recordingEnabled ? '#34C759' : '#8E8E93'} 
              />
              <Text style={styles.featureText}>Recording</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons 
                name={camera.motionDetection ? 'walk' : 'walk-outline'} 
                size={16} 
                color={camera.motionDetection ? '#34C759' : '#8E8E93'} 
              />
              <Text style={styles.featureText}>Motion</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons 
                name={camera.nightVision ? 'moon' : 'moon-outline'} 
                size={16} 
                color={camera.nightVision ? '#34C759' : '#8E8E93'} 
              />
              <Text style={styles.featureText}>Night Vision</Text>
            </View>
          </View>

          <View style={styles.cameraActions}>
            <TouchableOpacity 
              style={styles.cameraActionButton}
              onPress={() => handleCameraControl(camera.id, 'View Live')}
            >
              <Ionicons name="eye" size={16} color="#007AFF" />
              <Text style={styles.cameraActionText}>View</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.cameraActionButton}
              onPress={() => handleCameraControl(camera.id, camera.recordingEnabled ? 'Stop Recording' : 'Start Recording')}
            >
              <Ionicons 
                name={camera.recordingEnabled ? 'stop' : 'play'} 
                size={16} 
                color={camera.recordingEnabled ? '#FF3B30' : '#34C759'} 
              />
              <Text style={styles.cameraActionText}>
                {camera.recordingEnabled ? 'Stop' : 'Record'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cameraActionButton}>
              <Ionicons name="settings" size={16} color="#8E8E93" />
              <Text style={styles.cameraActionText}>Settings</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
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
                name={getEventIcon(event.type) as any} 
                size={20} 
                color="#FFFFFF" 
              />
            </View>
            <View style={styles.eventInfo}>
              <Text style={styles.eventDescription}>{event.description}</Text>
              <Text style={styles.eventCamera}>{event.cameraName} • {event.location}</Text>
              <Text style={styles.eventTimestamp}>
                {new Date(event.timestamp).toLocaleString()}
              </Text>
            </View>
            <View style={styles.eventMeta}>
              <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(event.severity) }]}>
                <Text style={styles.severityText}>{event.severity.toUpperCase()}</Text>
              </View>
              <Text style={styles.confidenceText}>{event.confidence}% confidence</Text>
              {!event.reviewed && (
                <View style={styles.unreviewedBadge}>
                  <Text style={styles.unreviewedText}>NEW</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.eventActions}>
            <TouchableOpacity style={styles.eventActionButton}>
              <Ionicons name="play" size={16} color="#007AFF" />
              <Text style={styles.eventActionText}>View Recording</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.eventActionButton}>
              <Ionicons name="checkmark" size={16} color="#34C759" />
              <Text style={styles.eventActionText}>Mark Reviewed</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.eventActionButton}>
              <Ionicons name="share" size={16} color="#FF9500" />
              <Text style={styles.eventActionText}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </View>
  );

  const renderRecordingsTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Recordings</Text>
        <TouchableOpacity style={styles.searchButton}>
          <Ionicons name="search" size={20} color={theme.colors.text.primary} />
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.recordingsFilters}>
        <TouchableOpacity style={styles.dateFilter}>
          <Ionicons name="calendar" size={16} color={theme.colors.text.primary} />
          <Text style={styles.dateFilterText}>Today</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cameraFilter}>
          <Ionicons name="videocam" size={16} color={theme.colors.text.primary} />
          <Text style={styles.cameraFilterText}>All Cameras</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.recordingsList}>
        {cameras.filter(cam => cam.recordingEnabled).map((camera) => (
          <View key={camera.id} style={styles.recordingCard}>
            <View style={styles.recordingHeader}>
              <Text style={styles.recordingCamera}>{camera.name}</Text>
              <Text style={styles.recordingDuration}>2h 34m</Text>
            </View>
            <Text style={styles.recordingTime}>
              14:00 - 16:34 • {new Date().toLocaleDateString()}
            </Text>
            <View style={styles.recordingActions}>
              <TouchableOpacity style={styles.recordingActionButton}>
                <Ionicons name="play" size={16} color="#007AFF" />
                <Text style={styles.recordingActionText}>Play</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.recordingActionButton}>
                <Ionicons name="download" size={16} color="#34C759" />
                <Text style={styles.recordingActionText}>Download</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.recordingActionButton}>
                <Ionicons name="share" size={16} color="#FF9500" />
                <Text style={styles.recordingActionText}>Share</Text>
              </TouchableOpacity>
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
        <Text style={styles.headerTitle}>Surveillance Center</Text>
        <TouchableOpacity style={styles.emergencyButton}>
          <Ionicons name="warning" size={24} color="#FF3B30" />
        </TouchableOpacity>
      </View>

      <View style={styles.tabSelector}>
        {[
          { key: 'overview', label: 'Overview', icon: 'grid' },
          { key: 'cameras', label: 'Cameras', icon: 'videocam' },
          { key: 'events', label: 'Events', icon: 'alert-circle' },
          { key: 'recordings', label: 'Recordings', icon: 'film' }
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
        {selectedTab === 'overview' && renderOverviewTab()}
        {selectedTab === 'cameras' && renderCamerasTab()}
        {selectedTab === 'events' && renderEventsTab()}
        {selectedTab === 'recordings' && renderRecordingsTab()}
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
  emergencyButton: {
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
    width: (width - 44) / 2,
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
  viewAllText: {
    fontSize: 14,
    color: theme.colors.accent,
    fontWeight: '600',
  },
  storageCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  storageInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  storageUsed: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  storageTotal: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  storageBar: {
    height: 8,
    backgroundColor: theme.colors.border,
    borderRadius: 4,
    marginBottom: 8,
  },
  storageFill: {
    height: 8,
    borderRadius: 4,
  },
  storagePercentage: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  feedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  feedCard: {
    width: (width - 44) / 2,
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  feedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  feedName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    flex: 1,
  },
  feedStatus: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  feedPreview: {
    height: 80,
    backgroundColor: '#000000',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  feedResolution: {
    fontSize: 10,
    color: '#FFFFFF',
    marginTop: 4,
  },
  feedLocation: {
    fontSize: 10,
    color: theme.colors.text.secondary,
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
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  eventInfo: {
    flex: 1,
  },
  eventDescription: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  eventCamera: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  eventTimestamp: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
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
  confidenceText: {
    fontSize: 10,
    color: theme.colors.text.secondary,
  },
  unreviewedBadge: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  unreviewedText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#FFFFFF',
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
  addCameraButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  addCameraButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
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
  searchButton: {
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
  searchButtonText: {
    color: theme.colors.text.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  cameraCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cameraHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  cameraInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  cameraIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cameraDetails: {
    flex: 1,
  },
  cameraName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  cameraLocation: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  cameraResolution: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  cameraMeta: {
    alignItems: 'flex-end',
  },
  cameraStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  cameraStatusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  cameraFeatures: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  featureText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  cameraActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  cameraActionButton: {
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
  cameraActionText: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  recordingsFilters: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  dateFilter: {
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
  dateFilterText: {
    fontSize: 14,
    color: theme.colors.text.primary,
  },
  cameraFilter: {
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
  cameraFilterText: {
    fontSize: 14,
    color: theme.colors.text.primary,
  },
  recordingsList: {
    flex: 1,
  },
  recordingCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  recordingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  recordingCamera: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  recordingDuration: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  recordingTime: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 12,
  },
  recordingActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  recordingActionButton: {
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
  recordingActionText: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
});
