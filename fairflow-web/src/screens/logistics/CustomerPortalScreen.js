import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, RefreshControl } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card } from '../../components';

const CustomerPortalScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('track');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingResult, setTrackingResult] = useState(null);
  const [deliveryHistory, setDeliveryHistory] = useState([]);
  const [supportTickets, setSupportTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [newTicket, setNewTicket] = useState({ subject: '', description: '' });

  useEffect(() => {
    loadCustomerData();
  }, []);

  const loadCustomerData = async () => {
    try {
      // Mock customer delivery history
      const mockHistory = [
        {
          id: 'DEL001',
          trackingNumber: 'FF20241205001',
          status: 'delivered',
          deliveryDate: '2024-12-04T15:30:00Z',
          fromAddress: 'Amazon Warehouse, Newark, NJ',
          toAddress: '123 Main St, New York, NY 10001',
          packageType: 'Standard',
          weight: '2.5 lbs',
          deliveredTo: 'John Smith',
          rating: 5
        },
        {
          id: 'DEL002',
          trackingNumber: 'FF20241203002',
          status: 'delivered',
          deliveryDate: '2024-12-03T14:15:00Z',
          fromAddress: 'Best Buy Distribution, Queens, NY',
          toAddress: '123 Main St, New York, NY 10001',
          packageType: 'Express',
          weight: '1.8 lbs',
          deliveredTo: 'John Smith',
          rating: 4
        }
      ];

      // Mock support tickets
      const mockTickets = [
        {
          id: 'TKT001',
          subject: 'Package delivered to wrong address',
          status: 'resolved',
          priority: 'high',
          createdDate: '2024-12-01T10:00:00Z',
          resolvedDate: '2024-12-01T16:30:00Z',
          trackingNumber: 'FF20241201001',
          description: 'Package was delivered to neighbor instead of my address',
          resolution: 'Package retrieved from neighbor and redelivered successfully'
        },
        {
          id: 'TKT002',
          subject: 'Delivery time preference',
          status: 'open',
          priority: 'medium',
          createdDate: '2024-12-04T09:15:00Z',
          trackingNumber: 'FF20241205001',
          description: 'Request delivery between 2-4 PM due to work schedule'
        }
      ];

      setDeliveryHistory(mockHistory);
      setSupportTickets(mockTickets);
    } catch (error) {
      Alert.alert('Error', 'Failed to load customer data');
    }
  };

  const handleTrackPackage = async () => {
    if (!trackingNumber.trim()) {
      Alert.alert('Invalid Input', 'Please enter a tracking number');
      return;
    }

    setIsLoading(true);
    try {
      // Mock tracking data
      const mockTrackingData = {
        trackingNumber: trackingNumber,
        status: 'out_for_delivery',
        estimatedDelivery: '2024-12-05T16:00:00Z',
        currentLocation: 'Local Distribution Center, Brooklyn, NY',
        deliveryAddress: '123 Main St, New York, NY 10001',
        packageType: 'Standard',
        weight: '2.5 lbs',
        sender: 'Amazon.com',
        timeline: [
          {
            date: '2024-12-03T08:00:00Z',
            status: 'package_created',
            location: 'Amazon Warehouse, Newark, NJ',
            description: 'Package information received'
          },
          {
            date: '2024-12-03T14:30:00Z',
            status: 'picked_up',
            location: 'Amazon Warehouse, Newark, NJ',
            description: 'Package picked up by FairFlow'
          },
          {
            date: '2024-12-04T09:15:00Z',
            status: 'in_transit',
            location: 'FairFlow Hub, Manhattan, NY',
            description: 'Package arrived at sorting facility'
          },
          {
            date: '2024-12-05T07:30:00Z',
            status: 'out_for_delivery',
            location: 'Local Distribution Center, Brooklyn, NY',
            description: 'Package out for delivery'
          }
        ],
        deliveryPreferences: {
          timeWindow: 'Any time',
          instructions: 'Leave at front door if no answer',
          notifications: ['SMS', 'Email']
        }
      };

      setTrackingResult(mockTrackingData);
    } catch (error) {
      Alert.alert('Tracking Error', 'Package not found. Please check your tracking number.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadCustomerData();
    setIsRefreshing(false);
  };

  const handleCreateTicket = () => {
    if (!newTicket.subject.trim() || !newTicket.description.trim()) {
      Alert.alert('Invalid Input', 'Please fill in all fields');
      return;
    }

    const ticket = {
      id: `TKT${Date.now()}`,
      subject: newTicket.subject,
      description: newTicket.description,
      status: 'open',
      priority: 'medium',
      createdDate: new Date().toISOString(),
      trackingNumber: trackingNumber || null
    };

    setSupportTickets(prev => [ticket, ...prev]);
    setNewTicket({ subject: '', description: '' });
    Alert.alert('Ticket Created', 'Your support ticket has been submitted successfully.');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered': return Colors.success;
      case 'out_for_delivery': return Colors.warning;
      case 'in_transit': return Colors.info;
      case 'package_created': return Colors.textSecondary;
      case 'picked_up': return Colors.primary;
      default: return Colors.textSecondary;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'delivered': return '✅';
      case 'out_for_delivery': return '🚚';
      case 'in_transit': return '📦';
      case 'package_created': return '📋';
      case 'picked_up': return '🏭';
      default: return '📍';
    }
  };

  const renderTabButton = (tab, title, icon) => (
    <TouchableOpacity
      style={[styles.tabButton, activeTab === tab && styles.activeTab]}
      onPress={() => setActiveTab(tab)}
    >
      <Text style={styles.tabIcon}>{icon}</Text>
      <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  const renderTrackingTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <Card style={styles.trackingCard}>
        <Text style={styles.sectionTitle}>Track Your Package</Text>
        
        <View style={styles.trackingInput}>
          <TextInput
            style={styles.textInput}
            value={trackingNumber}
            onChangeText={setTrackingNumber}
            placeholder="Enter tracking number (e.g., FF20241205001)"
            placeholderTextColor={Colors.textSecondary}
          />
          <Button
            title={isLoading ? "Tracking..." : "Track"}
            onPress={handleTrackPackage}
            style={styles.trackButton}
            disabled={isLoading}
          />
        </View>
      </Card>

      {trackingResult && (
        <Card style={styles.resultCard}>
          <View style={styles.resultHeader}>
            <Text style={styles.resultTitle}>Tracking Results</Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(trackingResult.status) + '20' }]}>
              <Text style={[styles.statusText, { color: getStatusColor(trackingResult.status) }]}>
                {trackingResult.status.replace('_', ' ').toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.packageInfo}>
            <Text style={styles.infoLabel}>Tracking Number:</Text>
            <Text style={styles.infoValue}>{trackingResult.trackingNumber}</Text>
            
            <Text style={styles.infoLabel}>Current Location:</Text>
            <Text style={styles.infoValue}>{trackingResult.currentLocation}</Text>
            
            <Text style={styles.infoLabel}>Estimated Delivery:</Text>
            <Text style={styles.infoValue}>
              {new Date(trackingResult.estimatedDelivery).toLocaleString()}
            </Text>
            
            <Text style={styles.infoLabel}>Delivery Address:</Text>
            <Text style={styles.infoValue}>{trackingResult.deliveryAddress}</Text>
          </View>

          <Text style={styles.timelineTitle}>Delivery Timeline</Text>
          <View style={styles.timeline}>
            {trackingResult.timeline.map((event, index) => (
              <View key={index} style={styles.timelineItem}>
                <View style={styles.timelineIcon}>
                  <Text style={styles.timelineEmoji}>{getStatusIcon(event.status)}</Text>
                </View>
                <View style={styles.timelineContent}>
                  <Text style={styles.timelineDate}>
                    {new Date(event.date).toLocaleString()}
                  </Text>
                  <Text style={styles.timelineDescription}>{event.description}</Text>
                  <Text style={styles.timelineLocation}>{event.location}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.deliveryPreferences}>
            <Text style={styles.preferencesTitle}>Delivery Preferences</Text>
            <Text style={styles.preferenceItem}>
              🕐 Time Window: {trackingResult.deliveryPreferences.timeWindow}
            </Text>
            <Text style={styles.preferenceItem}>
              📝 Instructions: {trackingResult.deliveryPreferences.instructions}
            </Text>
            <Text style={styles.preferenceItem}>
              🔔 Notifications: {trackingResult.deliveryPreferences.notifications.join(', ')}
            </Text>
          </View>
        </Card>
      )}
    </ScrollView>
  );

  const renderHistoryTab = () => (
    <ScrollView 
      style={styles.tabContent} 
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />}
      showsVerticalScrollIndicator={false}
    >
      {deliveryHistory.map(delivery => (
        <Card key={delivery.id} style={styles.historyCard}>
          <View style={styles.historyHeader}>
            <Text style={styles.historyTracking}>{delivery.trackingNumber}</Text>
            <View style={[styles.statusBadge, { backgroundColor: Colors.success + '20' }]}>
              <Text style={[styles.statusText, { color: Colors.success }]}>DELIVERED</Text>
            </View>
          </View>
          
          <Text style={styles.historyDate}>
            Delivered: {new Date(delivery.deliveryDate).toLocaleString()}
          </Text>
          
          <View style={styles.historyDetails}>
            <Text style={styles.historyRoute}>
              📍 {delivery.fromAddress} → {delivery.toAddress}
            </Text>
            <Text style={styles.historyMeta}>
              📦 {delivery.packageType} • {delivery.weight} • Delivered to: {delivery.deliveredTo}
            </Text>
          </View>

          <View style={styles.historyActions}>
            <TouchableOpacity style={styles.historyButton}>
              <Text style={styles.historyButtonText}>📄 View Receipt</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.historyButton}>
              <Text style={styles.historyButtonText}>🔄 Reorder</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.historyButton}>
              <Text style={styles.historyButtonText}>⭐ Rate: {delivery.rating}/5</Text>
            </TouchableOpacity>
          </View>
        </Card>
      ))}
    </ScrollView>
  );

  const renderSupportTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <Card style={styles.supportCard}>
        <Text style={styles.sectionTitle}>Create Support Ticket</Text>
        
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Subject</Text>
          <TextInput
            style={styles.textInput}
            value={newTicket.subject}
            onChangeText={(text) => setNewTicket(prev => ({ ...prev, subject: text }))}
            placeholder="Brief description of your issue"
            placeholderTextColor={Colors.textSecondary}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Description</Text>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            value={newTicket.description}
            onChangeText={(text) => setNewTicket(prev => ({ ...prev, description: text }))}
            placeholder="Detailed description of your issue..."
            placeholderTextColor={Colors.textSecondary}
            multiline
            numberOfLines={4}
          />
        </View>

        <Button
          title="Submit Ticket"
          onPress={handleCreateTicket}
          style={styles.submitButton}
        />
      </Card>

      <Text style={styles.ticketsTitle}>Your Support Tickets</Text>
      
      {supportTickets.map(ticket => (
        <Card key={ticket.id} style={styles.ticketCard}>
          <View style={styles.ticketHeader}>
            <Text style={styles.ticketSubject}>{ticket.subject}</Text>
            <View style={[
              styles.statusBadge, 
              { backgroundColor: ticket.status === 'resolved' ? Colors.success + '20' : Colors.warning + '20' }
            ]}>
              <Text style={[
                styles.statusText, 
                { color: ticket.status === 'resolved' ? Colors.success : Colors.warning }
              ]}>
                {ticket.status.toUpperCase()}
              </Text>
            </View>
          </View>
          
          <Text style={styles.ticketDescription}>{ticket.description}</Text>
          
          <View style={styles.ticketMeta}>
            <Text style={styles.ticketDate}>
              Created: {new Date(ticket.createdDate).toLocaleString()}
            </Text>
            {ticket.trackingNumber && (
              <Text style={styles.ticketTracking}>
                Related to: {ticket.trackingNumber}
              </Text>
            )}
          </View>

          {ticket.resolution && (
            <View style={styles.ticketResolution}>
              <Text style={styles.resolutionTitle}>Resolution:</Text>
              <Text style={styles.resolutionText}>{ticket.resolution}</Text>
            </View>
          )}
        </Card>
      ))}
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Customer Portal</Text>
        <Text style={styles.subtitle}>Track packages and manage deliveries</Text>
      </View>

      <View style={styles.tabContainer}>
        {renderTabButton('track', 'Track', '📦')}
        {renderTabButton('history', 'History', '📋')}
        {renderTabButton('support', 'Support', '🎧')}
      </View>

      <View style={styles.content}>
        {activeTab === 'track' && renderTrackingTab()}
        {activeTab === 'history' && renderHistoryTab()}
        {activeTab === 'support' && renderSupportTab()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tabButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  tabIcon: {
    fontSize: 16,
    marginBottom: Spacing.xs,
  },
  tabText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
  },
  activeTabText: {
    color: Colors.primary,
    fontWeight: Typography.fontWeight.medium,
  },
  content: {
    flex: 1,
  },
  tabContent: {
    flex: 1,
    padding: Spacing.sm,
  },
  trackingCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  trackingInput: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: Spacing.sm,
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
    backgroundColor: Colors.white,
  },
  trackButton: {
    paddingHorizontal: Spacing.lg,
  },
  resultCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  resultTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
  },
  statusText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
  },
  packageInfo: {
    marginBottom: Spacing.lg,
  },
  infoLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
  },
  infoValue: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
    marginTop: Spacing.xs,
  },
  timelineTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  timeline: {
    marginBottom: Spacing.lg,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
  },
  timelineIcon: {
    width: 40,
    alignItems: 'center',
    marginRight: Spacing.sm,
  },
  timelineEmoji: {
    fontSize: 20,
  },
  timelineContent: {
    flex: 1,
  },
  timelineDate: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
  timelineDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  timelineLocation: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  deliveryPreferences: {
    backgroundColor: Colors.backgroundSecondary,
    padding: Spacing.md,
    borderRadius: 8,
  },
  preferencesTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  preferenceItem: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  historyCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  historyTracking: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  historyDate: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  historyDetails: {
    marginBottom: Spacing.md,
  },
  historyRoute: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  historyMeta: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  historyActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  historyButton: {
    flex: 1,
    backgroundColor: Colors.backgroundSecondary,
    padding: Spacing.sm,
    borderRadius: 8,
    alignItems: 'center',
  },
  historyButtonText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
  },
  supportCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  inputGroup: {
    marginBottom: Spacing.md,
  },
  inputLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  textArea: {
    textAlignVertical: 'top',
    minHeight: 80,
  },
  submitButton: {
    marginTop: Spacing.sm,
  },
  ticketsTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    paddingHorizontal: Spacing.sm,
  },
  ticketCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  ticketSubject: {
    flex: 1,
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginRight: Spacing.sm,
  },
  ticketDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  ticketMeta: {
    marginBottom: Spacing.sm,
  },
  ticketDate: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
  },
  ticketTracking: {
    fontSize: Typography.fontSize.xs,
    color: Colors.primary,
    marginTop: Spacing.xs,
  },
  ticketResolution: {
    backgroundColor: Colors.success + '10',
    padding: Spacing.sm,
    borderRadius: 8,
  },
  resolutionTitle: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.success,
    marginBottom: Spacing.xs,
  },
  resolutionText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
  },
});

export default CustomerPortalScreen;
