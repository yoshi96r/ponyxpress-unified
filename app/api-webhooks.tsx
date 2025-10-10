import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet, TextInput, Modal, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface Webhook {
  id: string;
  name: string;
  url: string;
  events: string[];
  status: 'active' | 'inactive' | 'error';
  secret: string;
  retryCount: number;
  lastTriggered?: string;
  successRate: number;
  totalCalls: number;
  failedCalls: number;
  headers: { [key: string]: string };
}

interface WebhookEvent {
  id: string;
  webhookId: string;
  event: string;
  payload: any;
  timestamp: string;
  status: 'success' | 'failed' | 'pending' | 'retrying';
  responseCode?: number;
  responseTime?: number;
  errorMessage?: string;
  retryAttempts: number;
}

interface EventType {
  name: string;
  description: string;
  category: 'order' | 'delivery' | 'payment' | 'system' | 'user';
  enabled: boolean;
}

export default function APIWebhooks() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [events, setEvents] = useState<WebhookEvent[]>([]);
  const [eventTypes, setEventTypes] = useState<EventType[]>([]);
  const [activeTab, setActiveTab] = useState<'webhooks' | 'events' | 'logs' | 'settings'>('webhooks');
  const [selectedWebhook, setSelectedWebhook] = useState<Webhook | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showTestModal, setShowTestModal] = useState(false);

  useEffect(() => {
    loadUserData();
    loadWebhooks();
    loadEvents();
    loadEventTypes();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadWebhooks = async () => {
    // Mock webhooks data
    const mockWebhooks: Webhook[] = [
      {
        id: 'WH-001',
        name: 'Order Status Updates',
        url: 'https://api.customer.com/webhooks/orders',
        events: ['order.created', 'order.updated', 'order.completed'],
        status: 'active',
        secret: 'whsec_***************',
        retryCount: 3,
        lastTriggered: '2024-01-15T14:30:00Z',
        successRate: 98.5,
        totalCalls: 1250,
        failedCalls: 19,
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': 'api_key_***************'
        }
      },
      {
        id: 'WH-002',
        name: 'Delivery Notifications',
        url: 'https://webhook.site/delivery-updates',
        events: ['delivery.started', 'delivery.completed', 'delivery.failed'],
        status: 'active',
        secret: 'whsec_***************',
        retryCount: 5,
        lastTriggered: '2024-01-15T13:45:00Z',
        successRate: 95.2,
        totalCalls: 890,
        failedCalls: 43,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer token_***************'
        }
      },
      {
        id: 'WH-003',
        name: 'Payment Events',
        url: 'https://api.billing.com/webhooks/payments',
        events: ['payment.succeeded', 'payment.failed', 'payment.refunded'],
        status: 'error',
        secret: 'whsec_***************',
        retryCount: 3,
        lastTriggered: '2024-01-15T12:00:00Z',
        successRate: 87.3,
        totalCalls: 567,
        failedCalls: 72,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    ];
    setWebhooks(mockWebhooks);
  };

  const loadEvents = async () => {
    // Mock webhook events data
    const mockEvents: WebhookEvent[] = [
      {
        id: 'EVT-001',
        webhookId: 'WH-001',
        event: 'order.completed',
        payload: {
          orderId: 'ORD-12345',
          status: 'completed',
          customerId: 'CUST-001',
          deliveryTime: '2024-01-15T14:30:00Z'
        },
        timestamp: '2024-01-15T14:30:00Z',
        status: 'success',
        responseCode: 200,
        responseTime: 245,
        retryAttempts: 0
      },
      {
        id: 'EVT-002',
        webhookId: 'WH-002',
        event: 'delivery.started',
        payload: {
          deliveryId: 'DEL-67890',
          driverId: 'DRV-001',
          estimatedTime: '2024-01-15T15:00:00Z'
        },
        timestamp: '2024-01-15T13:45:00Z',
        status: 'success',
        responseCode: 200,
        responseTime: 189,
        retryAttempts: 0
      },
      {
        id: 'EVT-003',
        webhookId: 'WH-003',
        event: 'payment.failed',
        payload: {
          paymentId: 'PAY-11111',
          orderId: 'ORD-54321',
          errorCode: 'insufficient_funds'
        },
        timestamp: '2024-01-15T12:00:00Z',
        status: 'failed',
        responseCode: 500,
        errorMessage: 'Internal server error',
        retryAttempts: 3
      }
    ];
    setEvents(mockEvents);
  };

  const loadEventTypes = async () => {
    // Mock event types data
    const mockEventTypes: EventType[] = [
      { name: 'order.created', description: 'New order created', category: 'order', enabled: true },
      { name: 'order.updated', description: 'Order status updated', category: 'order', enabled: true },
      { name: 'order.completed', description: 'Order completed', category: 'order', enabled: true },
      { name: 'order.cancelled', description: 'Order cancelled', category: 'order', enabled: false },
      { name: 'delivery.started', description: 'Delivery started', category: 'delivery', enabled: true },
      { name: 'delivery.completed', description: 'Delivery completed', category: 'delivery', enabled: true },
      { name: 'delivery.failed', description: 'Delivery failed', category: 'delivery', enabled: true },
      { name: 'payment.succeeded', description: 'Payment successful', category: 'payment', enabled: true },
      { name: 'payment.failed', description: 'Payment failed', category: 'payment', enabled: true },
      { name: 'payment.refunded', description: 'Payment refunded', category: 'payment', enabled: false },
      { name: 'user.created', description: 'New user registered', category: 'user', enabled: false },
      { name: 'system.maintenance', description: 'System maintenance', category: 'system', enabled: false }
    ];
    setEventTypes(mockEventTypes);
  };

  if (!permissionService.hasPermission('api_webhooks')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="link" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>API Webhooks Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires API webhooks permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#34C759';
      case 'inactive': return '#8E8E93';
      case 'error': return '#FF3B30';
      default: return theme.colors.text.secondary;
    }
  };

  const getEventStatusColor = (status: string) => {
    switch (status) {
      case 'success': return '#34C759';
      case 'failed': return '#FF3B30';
      case 'pending': return '#FF9500';
      case 'retrying': return '#007AFF';
      default: return theme.colors.text.secondary;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'order': return '#007AFF';
      case 'delivery': return '#34C759';
      case 'payment': return '#FF9500';
      case 'user': return '#5856D6';
      case 'system': return '#8E8E93';
      default: return theme.colors.text.secondary;
    }
  };

  const handleWebhookAction = (webhookId: string, action: 'activate' | 'deactivate' | 'test' | 'delete') => {
    const webhook = webhooks.find(w => w.id === webhookId);
    if (!webhook) return;

    switch (action) {
      case 'activate':
        setWebhooks(prev => prev.map(w => 
          w.id === webhookId ? { ...w, status: 'active' } : w
        ));
        Alert.alert('Webhook Activated', `${webhook.name} has been activated`);
        break;
      case 'deactivate':
        setWebhooks(prev => prev.map(w => 
          w.id === webhookId ? { ...w, status: 'inactive' } : w
        ));
        Alert.alert('Webhook Deactivated', `${webhook.name} has been deactivated`);
        break;
      case 'test':
        setSelectedWebhook(webhook);
        setShowTestModal(true);
        break;
      case 'delete':
        Alert.alert(
          'Delete Webhook',
          `Are you sure you want to delete ${webhook.name}?`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: () => {
                setWebhooks(prev => prev.filter(w => w.id !== webhookId));
                Alert.alert('Webhook Deleted', `${webhook.name} has been deleted`);
              }
            }
          ]
        );
        break;
    }
  };

  const renderWebhooks = () => (
    <ScrollView style={styles.webhooksContainer}>
      <View style={styles.webhooksHeader}>
        <Text style={styles.sectionTitle}>Configured Webhooks</Text>
        <TouchableOpacity 
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.createButtonText}>Create Webhook</Text>
        </TouchableOpacity>
      </View>

      {webhooks.map((webhook) => (
        <View key={webhook.id} style={styles.webhookCard}>
          <View style={styles.webhookHeader}>
            <View style={styles.webhookInfo}>
              <Text style={styles.webhookName}>{webhook.name}</Text>
              <Text style={styles.webhookUrl}>{webhook.url}</Text>
            </View>
            <View style={styles.webhookStatus}>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(webhook.status) }]}>
                <Text style={styles.statusText}>{webhook.status.toUpperCase()}</Text>
              </View>
            </View>
          </View>

          <View style={styles.webhookMetrics}>
            <View style={styles.webhookMetric}>
              <Text style={styles.webhookMetricValue}>{webhook.successRate}%</Text>
              <Text style={styles.webhookMetricLabel}>Success Rate</Text>
            </View>
            <View style={styles.webhookMetric}>
              <Text style={styles.webhookMetricValue}>{webhook.totalCalls}</Text>
              <Text style={styles.webhookMetricLabel}>Total Calls</Text>
            </View>
            <View style={styles.webhookMetric}>
              <Text style={styles.webhookMetricValue}>{webhook.failedCalls}</Text>
              <Text style={styles.webhookMetricLabel}>Failed</Text>
            </View>
          </View>

          <View style={styles.webhookEvents}>
            <Text style={styles.eventsTitle}>Events:</Text>
            <View style={styles.eventsList}>
              {webhook.events.slice(0, 3).map((event, index) => (
                <View key={index} style={styles.eventBadge}>
                  <Text style={styles.eventText}>{event}</Text>
                </View>
              ))}
              {webhook.events.length > 3 && (
                <Text style={styles.moreEvents}>+{webhook.events.length - 3} more</Text>
              )}
            </View>
          </View>

          {webhook.lastTriggered && (
            <Text style={styles.lastTriggered}>
              Last triggered: {new Date(webhook.lastTriggered).toLocaleString()}
            </Text>
          )}

          <View style={styles.webhookActions}>
            {webhook.status === 'inactive' && (
              <TouchableOpacity
                style={[styles.actionButton, styles.activateButton]}
                onPress={() => handleWebhookAction(webhook.id, 'activate')}
              >
                <Ionicons name="play" size={16} color="#FFFFFF" />
                <Text style={styles.actionButtonText}>Activate</Text>
              </TouchableOpacity>
            )}
            {webhook.status === 'active' && (
              <TouchableOpacity
                style={[styles.actionButton, styles.deactivateButton]}
                onPress={() => handleWebhookAction(webhook.id, 'deactivate')}
              >
                <Ionicons name="pause" size={16} color="#FFFFFF" />
                <Text style={styles.actionButtonText}>Deactivate</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.actionButton, styles.testButton]}
              onPress={() => handleWebhookAction(webhook.id, 'test')}
            >
              <Ionicons name="flash" size={16} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Test</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.editButton]}
              onPress={() => {
                setSelectedWebhook(webhook);
                setShowCreateModal(true);
              }}
            >
              <Ionicons name="pencil" size={16} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton]}
              onPress={() => handleWebhookAction(webhook.id, 'delete')}
            >
              <Ionicons name="trash" size={16} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {webhooks.length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="link-outline" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.emptyStateText}>No Webhooks Configured</Text>
          <Text style={styles.emptyStateSubtext}>Create your first webhook to receive real-time notifications</Text>
        </View>
      )}
    </ScrollView>
  );

  const renderSettings = () => {
    const [globalSettings, setGlobalSettings] = useState({
      retryAttempts: 3,
      retryDelay: 5,
      timeout: 30,
      enableLogging: true,
      enableSignatures: true,
      secretKey: 'wh_secret_key_12345',
      rateLimitEnabled: true,
      rateLimitPerMinute: 100,
      enableBatching: false,
      batchSize: 10,
      batchDelay: 60,
    });

    const updateSetting = (key: string, value: any) => {
      setGlobalSettings(prev => ({ ...prev, [key]: value }));
    };

    const regenerateSecret = () => {
      Alert.alert(
        'Regenerate Secret Key',
        'This will invalidate the current secret key. All webhooks will need to be updated with the new key.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Regenerate',
            style: 'destructive',
            onPress: () => {
              const newSecret = `wh_secret_key_${Date.now()}`;
              updateSetting('secretKey', newSecret);
              Alert.alert('Success', 'New secret key generated successfully!');
            }
          },
        ]
      );
    };

    const testWebhookDelivery = () => {
      Alert.alert(
        'Test Webhook Delivery',
        'This will send a test event to all active webhooks.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Send Test',
            onPress: () => {
              Alert.alert('Test Sent', 'Test webhook events have been sent to all active endpoints.');
            }
          },
        ]
      );
    };

    return (
      <ScrollView style={styles.settingsContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Delivery Settings</Text>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Retry Attempts</Text>
            <TextInput
              style={styles.settingInput}
              value={globalSettings.retryAttempts.toString()}
              onChangeText={(value) => updateSetting('retryAttempts', parseInt(value) || 0)}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Retry Delay (seconds)</Text>
            <TextInput
              style={styles.settingInput}
              value={globalSettings.retryDelay.toString()}
              onChangeText={(value) => updateSetting('retryDelay', parseInt(value) || 0)}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Request Timeout (seconds)</Text>
            <TextInput
              style={styles.settingInput}
              value={globalSettings.timeout.toString()}
              onChangeText={(value) => updateSetting('timeout', parseInt(value) || 0)}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Enable Request Logging</Text>
            <Switch
              value={globalSettings.enableLogging}
              onValueChange={(value) => updateSetting('enableLogging', value)}
              trackColor={{ false: '#767577', true: theme.colors.accent }}
            />
          </View>
        </View>

        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Security</Text>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Enable Webhook Signatures</Text>
            <Switch
              value={globalSettings.enableSignatures}
              onValueChange={(value) => updateSetting('enableSignatures', value)}
              trackColor={{ false: '#767577', true: theme.colors.accent }}
            />
          </View>

          <View style={styles.secretKeySection}>
            <Text style={styles.settingLabel}>Secret Key</Text>
            <View style={styles.secretKeyRow}>
              <TextInput
                style={[styles.settingInput, styles.secretKeyInput]}
                value={globalSettings.secretKey}
                editable={false}
                secureTextEntry
              />
              <TouchableOpacity style={styles.regenerateButton} onPress={regenerateSecret}>
                <Ionicons name="refresh" size={16} color="#FFFFFF" />
                <Text style={styles.regenerateButtonText}>Regenerate</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.secretKeyHelp}>
              Use this key to verify webhook signatures in your application
            </Text>
          </View>
        </View>

        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Rate Limiting</Text>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Enable Rate Limiting</Text>
            <Switch
              value={globalSettings.rateLimitEnabled}
              onValueChange={(value) => updateSetting('rateLimitEnabled', value)}
              trackColor={{ false: '#767577', true: theme.colors.accent }}
            />
          </View>

          {globalSettings.rateLimitEnabled && (
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>Requests per Minute</Text>
              <TextInput
                style={styles.settingInput}
                value={globalSettings.rateLimitPerMinute.toString()}
                onChangeText={(value) => updateSetting('rateLimitPerMinute', parseInt(value) || 0)}
                keyboardType="numeric"
              />
            </View>
          )}
        </View>

        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Batching</Text>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Enable Event Batching</Text>
            <Switch
              value={globalSettings.enableBatching}
              onValueChange={(value) => updateSetting('enableBatching', value)}
              trackColor={{ false: '#767577', true: theme.colors.accent }}
            />
          </View>

          {globalSettings.enableBatching && (
            <>
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Batch Size</Text>
                <TextInput
                  style={styles.settingInput}
                  value={globalSettings.batchSize.toString()}
                  onChangeText={(value) => updateSetting('batchSize', parseInt(value) || 0)}
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Batch Delay (seconds)</Text>
                <TextInput
                  style={styles.settingInput}
                  value={globalSettings.batchDelay.toString()}
                  onChangeText={(value) => updateSetting('batchDelay', parseInt(value) || 0)}
                  keyboardType="numeric"
                />
              </View>
            </>
          )}
        </View>

        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Testing</Text>

          <TouchableOpacity style={styles.testButton} onPress={testWebhookDelivery}>
            <Ionicons name="flash" size={20} color="#FFFFFF" />
            <Text style={styles.testButtonText}>Send Test Event</Text>
          </TouchableOpacity>

          <Text style={styles.testHelp}>
            This will send a test event to all active webhook endpoints to verify they are working correctly.
          </Text>
        </View>

        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Monitoring</Text>

          <View style={styles.monitoringGrid}>
            <View style={styles.monitoringCard}>
              <Text style={styles.monitoringValue}>99.2%</Text>
              <Text style={styles.monitoringLabel}>Success Rate</Text>
            </View>

            <View style={styles.monitoringCard}>
              <Text style={styles.monitoringValue}>145ms</Text>
              <Text style={styles.monitoringLabel}>Avg Response Time</Text>
            </View>

            <View style={styles.monitoringCard}>
              <Text style={styles.monitoringValue}>1,247</Text>
              <Text style={styles.monitoringLabel}>Events Today</Text>
            </View>

            <View style={styles.monitoringCard}>
              <Text style={styles.monitoringValue}>12</Text>
              <Text style={styles.monitoringLabel}>Failed Deliveries</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    );
  };

  const renderEvents = () => (
    <ScrollView style={styles.eventsContainer}>
      <View style={styles.eventsHeader}>
        <Text style={styles.sectionTitle}>Available Event Types</Text>
        <Text style={styles.eventsSubtitle}>Configure which events trigger webhooks</Text>
      </View>

      {['order', 'delivery', 'payment', 'user', 'system'].map((category) => (
        <View key={category} style={styles.categorySection}>
          <Text style={styles.categoryTitle}>{category.toUpperCase()} EVENTS</Text>
          {eventTypes.filter(et => et.category === category).map((eventType, index) => (
            <View key={index} style={styles.eventTypeCard}>
              <View style={styles.eventTypeInfo}>
                <View style={styles.eventTypeHeader}>
                  <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(category) }]}>
                    <Text style={styles.categoryBadgeText}>{category}</Text>
                  </View>
                  <Text style={styles.eventTypeName}>{eventType.name}</Text>
                </View>
                <Text style={styles.eventTypeDescription}>{eventType.description}</Text>
              </View>
              <Switch
                value={eventType.enabled}
                onValueChange={() => {
                  setEventTypes(prev => prev.map(et => 
                    et.name === eventType.name ? { ...et, enabled: !et.enabled } : et
                  ));
                }}
                trackColor={{ false: '#767577', true: theme.colors.accent }}
                thumbColor={eventType.enabled ? '#FFFFFF' : '#f4f3f4'}
              />
            </View>
          ))}
        </View>
      ))}
    </ScrollView>
  );

  const renderLogs = () => (
    <ScrollView style={styles.logsContainer}>
      <View style={styles.logsHeader}>
        <Text style={styles.sectionTitle}>Webhook Event Logs</Text>
        <Text style={styles.logsSubtitle}>Recent webhook delivery attempts</Text>
      </View>

      {events.map((event) => {
        const webhook = webhooks.find(w => w.id === event.webhookId);
        return (
          <View key={event.id} style={styles.eventCard}>
            <View style={styles.eventHeader}>
              <View style={styles.eventInfo}>
                <Text style={styles.eventName}>{event.event}</Text>
                <Text style={styles.eventWebhook}>{webhook?.name || 'Unknown Webhook'}</Text>
                <Text style={styles.eventTime}>
                  {new Date(event.timestamp).toLocaleString()}
                </Text>
              </View>
              <View style={styles.eventMeta}>
                <View style={[styles.statusBadge, { backgroundColor: getEventStatusColor(event.status) }]}>
                  <Text style={styles.statusText}>{event.status.toUpperCase()}</Text>
                </View>
                {event.responseCode && (
                  <Text style={styles.responseCode}>HTTP {event.responseCode}</Text>
                )}
              </View>
            </View>

            {event.responseTime && (
              <Text style={styles.responseTime}>Response time: {event.responseTime}ms</Text>
            )}

            {event.errorMessage && (
              <View style={styles.errorSection}>
                <Text style={styles.errorTitle}>Error:</Text>
                <Text style={styles.errorMessage}>{event.errorMessage}</Text>
              </View>
            )}

            {event.retryAttempts > 0 && (
              <Text style={styles.retryInfo}>
                Retry attempts: {event.retryAttempts}
              </Text>
            )}

            <TouchableOpacity style={styles.viewPayloadButton}>
              <Ionicons name="code" size={16} color={theme.colors.accent} />
              <Text style={styles.viewPayloadText}>View Payload</Text>
            </TouchableOpacity>
          </View>
        );
      })}
    </ScrollView>
  );

  const renderCreateModal = () => (
    <Modal
      visible={showCreateModal}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowCreateModal(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>
            {selectedWebhook ? 'Edit Webhook' : 'Create Webhook'}
          </Text>
          <TouchableOpacity onPress={() => {
            setShowCreateModal(false);
            setSelectedWebhook(null);
          }}>
            <Ionicons name="close" size={24} color={theme.colors.text.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Webhook Name</Text>
            <TextInput
              style={styles.formInput}
              placeholder="Enter webhook name"
              defaultValue={selectedWebhook?.name}
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Endpoint URL</Text>
            <TextInput
              style={styles.formInput}
              placeholder="https://your-api.com/webhooks"
              defaultValue={selectedWebhook?.url}
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Secret Key (Optional)</Text>
            <TextInput
              style={styles.formInput}
              placeholder="Webhook secret for verification"
              secureTextEntry
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Events to Subscribe</Text>
            <View style={styles.eventCheckboxes}>
              {eventTypes.filter(et => et.enabled).map((eventType, index) => (
                <TouchableOpacity key={index} style={styles.eventCheckbox}>
                  <Ionicons 
                    name={selectedWebhook?.events.includes(eventType.name) ? "checkbox" : "square-outline"} 
                    size={20} 
                    color={theme.colors.accent} 
                  />
                  <Text style={styles.eventCheckboxText}>{eventType.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Custom Headers</Text>
            <TextInput
              style={[styles.formInput, styles.headersInput]}
              placeholder='{"Authorization": "Bearer token", "X-API-Key": "key"}'
              multiline
              numberOfLines={3}
            />
          </View>
        </ScrollView>

        <View style={styles.modalActions}>
          <TouchableOpacity style={styles.saveButton}>
            <Text style={styles.saveButtonText}>
              {selectedWebhook ? 'Update Webhook' : 'Create Webhook'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const renderTestModal = () => (
    <Modal
      visible={showTestModal}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowTestModal(false)}
    >
      {selectedWebhook && (
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Test Webhook</Text>
            <TouchableOpacity onPress={() => setShowTestModal(false)}>
              <Ionicons name="close" size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <Text style={styles.testWebhookName}>{selectedWebhook.name}</Text>
            <Text style={styles.testWebhookUrl}>{selectedWebhook.url}</Text>

            <View style={styles.testSection}>
              <Text style={styles.testSectionTitle}>Select Test Event</Text>
              {selectedWebhook.events.map((event, index) => (
                <TouchableOpacity key={index} style={styles.testEventOption}>
                  <Ionicons name="radio-button-off" size={20} color={theme.colors.accent} />
                  <Text style={styles.testEventText}>{event}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.testSection}>
              <Text style={styles.testSectionTitle}>Test Payload</Text>
              <View style={styles.payloadContainer}>
                <Text style={styles.payloadText}>
                  {JSON.stringify({
                    event: "order.created",
                    data: {
                      orderId: "ORD-TEST-123",
                      customerId: "CUST-001",
                      status: "created",
                      timestamp: new Date().toISOString()
                    }
                  }, null, 2)}
                </Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.testButton}>
              <Ionicons name="flash" size={20} color="#FFFFFF" />
              <Text style={styles.testButtonText}>Send Test Event</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>API Webhooks</Text>
        <TouchableOpacity style={styles.docsButton}>
          <Ionicons name="document-text" size={20} color="#FFFFFF" />
          <Text style={styles.docsButtonText}>Documentation</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabContainer}>
        {[
          { key: 'webhooks', label: 'Webhooks', icon: 'link' },
          { key: 'events', label: 'Events', icon: 'flash' },
          { key: 'logs', label: 'Logs', icon: 'list' },
          { key: 'settings', label: 'Settings', icon: 'settings' }
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key as any)}
          >
            <Ionicons 
              name={tab.icon as any} 
              size={20} 
              color={activeTab === tab.key ? theme.colors.accent : theme.colors.text.secondary} 
            />
            <Text style={[
              styles.tabText,
              { color: activeTab === tab.key ? theme.colors.accent : theme.colors.text.secondary }
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 'webhooks' && renderWebhooks()}
      {activeTab === 'events' && renderEvents()}
      {activeTab === 'logs' && renderLogs()}
      {activeTab === 'settings' && renderSettings()}

      {renderCreateModal()}
      {renderTestModal()}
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
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: theme.colors.accent,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  docsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    gap: 4,
  },
  docsButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.accent,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  webhooksContainer: {
    flex: 1,
    padding: 16,
  },
  webhooksHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#34C759',
    borderRadius: 8,
    gap: 4,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  webhookCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  webhookHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  webhookInfo: {
    flex: 1,
  },
  webhookName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  webhookUrl: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  webhookStatus: {
    alignItems: 'flex-end',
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
  webhookMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  webhookMetric: {
    alignItems: 'center',
  },
  webhookMetricValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  webhookMetricLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  webhookEvents: {
    marginBottom: 12,
  },
  eventsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  eventsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  eventBadge: {
    backgroundColor: theme.colors.background.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  eventText: {
    fontSize: 10,
    color: theme.colors.text.secondary,
  },
  moreEvents: {
    fontSize: 10,
    color: theme.colors.text.secondary,
    fontStyle: 'italic',
  },
  lastTriggered: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 16,
  },
  webhookActions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  activateButton: {
    backgroundColor: '#34C759',
  },
  deactivateButton: {
    backgroundColor: '#FF3B30',
  },
  testButton: {
    backgroundColor: '#FF9500',
  },
  editButton: {
    backgroundColor: '#007AFF',
  },
  deleteButton: {
    backgroundColor: '#8E8E93',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 16,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
  eventsContainer: {
    flex: 1,
    padding: 16,
  },
  eventsHeader: {
    marginBottom: 24,
  },
  eventsSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  categorySection: {
    marginBottom: 24,
  },
  categoryTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  eventTypeCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  eventTypeInfo: {
    flex: 1,
  },
  eventTypeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  categoryBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  categoryBadgeText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  eventTypeName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  eventTypeDescription: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  logsContainer: {
    flex: 1,
    padding: 16,
  },
  logsHeader: {
    marginBottom: 24,
  },
  logsSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  eventCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  eventInfo: {
    flex: 1,
  },
  eventName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  eventWebhook: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  eventTime: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  eventMeta: {
    alignItems: 'flex-end',
    gap: 8,
  },
  responseCode: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  responseTime: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
  errorSection: {
    backgroundColor: '#FF3B30',
    borderRadius: 6,
    padding: 8,
    marginBottom: 8,
  },
  errorTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  errorMessage: {
    fontSize: 12,
    color: '#FFFFFF',
  },
  retryInfo: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
  viewPayloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewPayloadText: {
    fontSize: 12,
    color: theme.colors.accent,
  },
  settingsContainer: {
    flex: 1,
  },
  comingSoon: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  comingSoonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 16,
    textAlign: 'center',
  },
  comingSoonSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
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
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  formSection: {
    marginBottom: 24,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  formInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: theme.colors.text.primary,
    backgroundColor: theme.colors.background.secondary,
  },
  headersInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  eventCheckboxes: {
    gap: 12,
  },
  eventCheckbox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eventCheckboxText: {
    fontSize: 14,
    color: theme.colors.text.primary,
  },
  modalActions: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  saveButton: {
    paddingVertical: 16,
    backgroundColor: '#34C759',
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  testWebhookName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  testWebhookUrl: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 24,
  },
  testSection: {
    marginBottom: 24,
  },
  testSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  testEventOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  testEventText: {
    fontSize: 14,
    color: theme.colors.text.primary,
  },
  payloadContainer: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  payloadText: {
    fontSize: 12,
    color: theme.colors.text.primary,
    fontFamily: 'monospace',
  },
  testButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  // Settings Styles
  settingsContainer: {
    flex: 1,
    padding: 16,
  },
  settingsSection: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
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
    fontSize: 16,
    color: theme.colors.text.primary,
    flex: 1,
  },
  settingInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    color: theme.colors.text.primary,
    backgroundColor: theme.colors.background.primary,
    minWidth: 80,
    textAlign: 'center',
  },
  secretKeySection: {
    marginTop: 12,
  },
  secretKeyRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  secretKeyInput: {
    flex: 1,
    textAlign: 'left',
  },
  regenerateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  regenerateButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  secretKeyHelp: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    fontStyle: 'italic',
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
    marginBottom: 12,
  },
  testButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  testHelp: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  monitoringGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  monitoringCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: theme.colors.background.primary,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  monitoringValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  monitoringLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
});
