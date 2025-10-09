import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, TextInput } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import { Button, Card } from './';

const ReturnsManager = ({ onReturnsUpdate }) => {
  const [returns, setReturns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');

  useEffect(() => {
    loadReturnsData();
  }, []);

  const loadReturnsData = async () => {
    try {
      setIsLoading(true);
      
      // Mock returns data - in real app, fetch from API
      const mockReturns = [
        {
          id: 'RMA001',
          rmaNumber: 'RMA-2024-001',
          originalTrackingNumber: 'FF20240115ABCD',
          customerInfo: {
            name: 'John Doe',
            email: 'john.doe@email.com',
            phone: '+1-555-0123',
            address: '123 Main St, New York, NY 10001'
          },
          returnReason: 'damaged_in_transit',
          description: 'Package arrived with damaged contents - electronics not working',
          status: 'pending_approval',
          priority: 'high',
          createdDate: '2024-01-20',
          estimatedValue: 299.99,
          returnMethod: 'pickup_scheduled',
          refundAmount: 299.99,
          restockingFee: 0,
          images: ['damage1.jpg', 'damage2.jpg'],
          assignedAgent: 'Sarah Wilson',
          timeline: [
            { date: '2024-01-20', action: 'Return request submitted', status: 'submitted' },
            { date: '2024-01-20', action: 'Under review', status: 'pending_approval' }
          ]
        },
        {
          id: 'RMA002',
          rmaNumber: 'RMA-2024-002',
          originalTrackingNumber: 'FF20240118EFGH',
          customerInfo: {
            name: 'Jane Smith',
            email: 'jane.smith@email.com',
            phone: '+1-555-0124',
            address: '456 Oak Ave, Brooklyn, NY 11201'
          },
          returnReason: 'wrong_item',
          description: 'Received wrong size - ordered Large, received Small',
          status: 'approved',
          priority: 'medium',
          createdDate: '2024-01-19',
          estimatedValue: 89.99,
          returnMethod: 'customer_dropoff',
          refundAmount: 89.99,
          restockingFee: 0,
          images: ['wrong_item.jpg'],
          assignedAgent: 'Mike Johnson',
          timeline: [
            { date: '2024-01-19', action: 'Return request submitted', status: 'submitted' },
            { date: '2024-01-19', action: 'Approved for return', status: 'approved' },
            { date: '2024-01-20', action: 'Return label generated', status: 'label_sent' }
          ]
        },
        {
          id: 'RMA003',
          rmaNumber: 'RMA-2024-003',
          originalTrackingNumber: 'FF20240116IJKL',
          customerInfo: {
            name: 'Bob Wilson',
            email: 'bob.wilson@email.com',
            phone: '+1-555-0125',
            address: '789 Pine St, Queens, NY 11375'
          },
          returnReason: 'defective',
          description: 'Product stopped working after 2 days of use',
          status: 'in_transit',
          priority: 'medium',
          createdDate: '2024-01-18',
          estimatedValue: 149.99,
          returnMethod: 'pickup_completed',
          refundAmount: 149.99,
          restockingFee: 15.00,
          images: ['defective.jpg'],
          assignedAgent: 'Lisa Chen',
          returnTrackingNumber: 'RET20240120ABCD',
          timeline: [
            { date: '2024-01-18', action: 'Return request submitted', status: 'submitted' },
            { date: '2024-01-18', action: 'Approved for return', status: 'approved' },
            { date: '2024-01-19', action: 'Pickup scheduled', status: 'pickup_scheduled' },
            { date: '2024-01-20', action: 'Item picked up', status: 'in_transit' }
          ]
        },
        {
          id: 'RMA004',
          rmaNumber: 'RMA-2024-004',
          originalTrackingNumber: 'FF20240115MNOP',
          customerInfo: {
            name: 'Alice Brown',
            email: 'alice.brown@email.com',
            phone: '+1-555-0126',
            address: '321 Elm St, Bronx, NY 10451'
          },
          returnReason: 'not_as_described',
          description: 'Color different from website photos',
          status: 'received',
          priority: 'low',
          createdDate: '2024-01-17',
          estimatedValue: 59.99,
          returnMethod: 'customer_dropoff',
          refundAmount: 59.99,
          restockingFee: 0,
          images: ['color_diff.jpg'],
          assignedAgent: 'Tom Davis',
          returnTrackingNumber: 'RET20240119EFGH',
          timeline: [
            { date: '2024-01-17', action: 'Return request submitted', status: 'submitted' },
            { date: '2024-01-17', action: 'Approved for return', status: 'approved' },
            { date: '2024-01-18', action: 'Return label sent', status: 'label_sent' },
            { date: '2024-01-19', action: 'Item received at warehouse', status: 'received' }
          ]
        },
        {
          id: 'RMA005',
          rmaNumber: 'RMA-2024-005',
          originalTrackingNumber: 'FF20240114QRST',
          customerInfo: {
            name: 'Charlie Green',
            email: 'charlie.green@email.com',
            phone: '+1-555-0127',
            address: '654 Maple Dr, Staten Island, NY 10301'
          },
          returnReason: 'customer_changed_mind',
          description: 'No longer needed - changed mind about purchase',
          status: 'completed',
          priority: 'low',
          createdDate: '2024-01-16',
          estimatedValue: 199.99,
          returnMethod: 'customer_dropoff',
          refundAmount: 179.99,
          restockingFee: 20.00,
          images: [],
          assignedAgent: 'Emma White',
          returnTrackingNumber: 'RET20240118IJKL',
          completedDate: '2024-01-21',
          timeline: [
            { date: '2024-01-16', action: 'Return request submitted', status: 'submitted' },
            { date: '2024-01-16', action: 'Approved with restocking fee', status: 'approved' },
            { date: '2024-01-17', action: 'Return label sent', status: 'label_sent' },
            { date: '2024-01-18', action: 'Item received at warehouse', status: 'received' },
            { date: '2024-01-19', action: 'Item inspected and processed', status: 'processed' },
            { date: '2024-01-21', action: 'Refund issued', status: 'completed' }
          ]
        }
      ];
      
      setReturns(mockReturns);
      onReturnsUpdate?.(mockReturns);
    } catch (error) {
      Alert.alert('Error', 'Failed to load returns data');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending_approval': return Colors.warning;
      case 'approved': return Colors.info;
      case 'in_transit': return Colors.primary;
      case 'received': return Colors.secondary;
      case 'processed': return Colors.success;
      case 'completed': return Colors.success;
      case 'rejected': return Colors.error;
      default: return Colors.textSecondary;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return Colors.error;
      case 'medium': return Colors.warning;
      case 'low': return Colors.success;
      default: return Colors.textSecondary;
    }
  };

  const getReasonText = (reason) => {
    const reasons = {
      'damaged_in_transit': 'Damaged in Transit',
      'wrong_item': 'Wrong Item',
      'defective': 'Defective Product',
      'not_as_described': 'Not as Described',
      'customer_changed_mind': 'Customer Changed Mind',
      'late_delivery': 'Late Delivery',
      'quality_issues': 'Quality Issues'
    };
    return reasons[reason] || reason;
  };

  const approveReturn = (returnId) => {
    Alert.alert(
      'Approve Return',
      'Approve this return request?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: () => {
            setReturns(returns.map(r =>
              r.id === returnId ? {
                ...r,
                status: 'approved',
                timeline: [...r.timeline, {
                  date: new Date().toISOString().split('T')[0],
                  action: 'Approved for return',
                  status: 'approved'
                }]
              } : r
            ));
            Alert.alert('Return Approved', 'Return has been approved and customer will be notified.');
          }
        }
      ]
    );
  };

  const rejectReturn = (returnId) => {
    Alert.prompt(
      'Reject Return',
      'Please provide a reason for rejection:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          onPress: (reason) => {
            setReturns(returns.map(r =>
              r.id === returnId ? {
                ...r,
                status: 'rejected',
                rejectionReason: reason,
                timeline: [...r.timeline, {
                  date: new Date().toISOString().split('T')[0],
                  action: `Rejected: ${reason}`,
                  status: 'rejected'
                }]
              } : r
            ));
            Alert.alert('Return Rejected', 'Return has been rejected and customer will be notified.');
          }
        }
      ],
      'plain-text'
    );
  };

  const processRefund = (returnId) => {
    const returnItem = returns.find(r => r.id === returnId);
    if (!returnItem) return;

    Alert.alert(
      'Process Refund',
      `Process refund of $${returnItem.refundAmount} for ${returnItem.customerInfo.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Process',
          onPress: () => {
            setReturns(returns.map(r =>
              r.id === returnId ? {
                ...r,
                status: 'completed',
                completedDate: new Date().toISOString().split('T')[0],
                timeline: [...r.timeline, {
                  date: new Date().toISOString().split('T')[0],
                  action: 'Refund processed',
                  status: 'completed'
                }]
              } : r
            ));
            Alert.alert('Refund Processed', `Refund of $${returnItem.refundAmount} has been processed.`);
          }
        }
      ]
    );
  };

  const filteredReturns = returns.filter(returnItem => {
    const matchesSearch = returnItem.rmaNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         returnItem.customerInfo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         returnItem.originalTrackingNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || returnItem.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const statusOptions = ['all', 'pending_approval', 'approved', 'in_transit', 'received', 'processed', 'completed', 'rejected'];

  const renderReturnCard = ({ item: returnItem }) => (
    <Card style={styles.returnCard}>
      <View style={styles.returnHeader}>
        <View style={styles.returnInfo}>
          <Text style={styles.returnTitle}>{returnItem.rmaNumber}</Text>
          <Text style={styles.returnSubtitle}>
            {returnItem.customerInfo.name} • ${returnItem.estimatedValue}
          </Text>
          <Text style={styles.returnDetail}>
            Reason: {getReasonText(returnItem.returnReason)}
          </Text>
        </View>
        <View style={styles.badgeContainer}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(returnItem.status) }]}>
            <Text style={styles.statusText}>{returnItem.status.replace('_', ' ').toUpperCase()}</Text>
          </View>
          <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(returnItem.priority) }]}>
            <Text style={styles.priorityText}>{returnItem.priority.toUpperCase()}</Text>
          </View>
        </View>
      </View>

      <View style={styles.returnDetails}>
        <Text style={styles.detailText}>Original Order: {returnItem.originalTrackingNumber}</Text>
        <Text style={styles.detailText}>Created: {returnItem.createdDate}</Text>
        <Text style={styles.detailText}>Agent: {returnItem.assignedAgent}</Text>
        {returnItem.returnTrackingNumber && (
          <Text style={styles.detailText}>Return Tracking: {returnItem.returnTrackingNumber}</Text>
        )}
      </View>

      <View style={styles.refundInfo}>
        <View style={styles.refundRow}>
          <Text style={styles.refundLabel}>Refund Amount:</Text>
          <Text style={styles.refundValue}>${returnItem.refundAmount}</Text>
        </View>
        {returnItem.restockingFee > 0 && (
          <View style={styles.refundRow}>
            <Text style={styles.refundLabel}>Restocking Fee:</Text>
            <Text style={styles.refundValue}>-${returnItem.restockingFee}</Text>
          </View>
        )}
      </View>

      <Text style={styles.descriptionText}>{returnItem.description}</Text>

      <View style={styles.returnActions}>
        {returnItem.status === 'pending_approval' && (
          <>
            <Button
              title="Approve"
              onPress={() => approveReturn(returnItem.id)}
              size="small"
              style={styles.actionButton}
            />
            <Button
              title="Reject"
              onPress={() => rejectReturn(returnItem.id)}
              variant="outline"
              size="small"
              style={styles.actionButton}
            />
          </>
        )}
        
        {returnItem.status === 'received' && (
          <Button
            title="Process Refund"
            onPress={() => processRefund(returnItem.id)}
            size="small"
            style={styles.fullWidthButton}
          />
        )}
        
        <Button
          title="View Details"
          onPress={() => Alert.alert('Return Details', 'Detailed return view coming soon!')}
          variant="outline"
          size="small"
          style={returnItem.status === 'pending_approval' ? styles.fullWidthButton : styles.actionButton}
        />
      </View>
    </Card>
  );

  const renderStatusFilter = () => (
    <View style={styles.filterContainer}>
      <Text style={styles.filterLabel}>Status:</Text>
      <View style={styles.statusButtons}>
        {statusOptions.slice(0, 4).map(status => (
          <Button
            key={status}
            title={status === 'all' ? 'All' : status.replace('_', ' ')}
            onPress={() => setSelectedStatus(status)}
            variant={selectedStatus === status ? 'primary' : 'outline'}
            size="small"
            style={styles.statusButton}
          />
        ))}
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading returns data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Returns Management</Text>
        <Text style={styles.subtitle}>
          Process return requests and manage reverse logistics
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by RMA number, customer, or tracking..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {renderStatusFilter()}

      <View style={styles.summaryContainer}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{returns.length}</Text>
          <Text style={styles.summaryLabel}>Total Returns</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: Colors.warning }]}>
            {returns.filter(r => r.status === 'pending_approval').length}
          </Text>
          <Text style={styles.summaryLabel}>Pending</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: Colors.success }]}>
            {returns.filter(r => r.status === 'completed').length}
          </Text>
          <Text style={styles.summaryLabel}>Completed</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>
            ${returns.reduce((sum, r) => sum + r.refundAmount, 0).toFixed(0)}
          </Text>
          <Text style={styles.summaryLabel}>Total Refunds</Text>
        </View>
      </View>

      <FlatList
        data={filteredReturns}
        renderItem={renderReturnCard}
        keyExtractor={item => item.id}
        style={styles.returnsList}
        showsVerticalScrollIndicator={false}
      />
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
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  searchContainer: {
    padding: Spacing.md,
    backgroundColor: Colors.white,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: Spacing.sm,
    fontSize: Typography.fontSize.base,
  },
  filterContainer: {
    padding: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  filterLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  statusButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  statusButton: {
    minWidth: 80,
  },
  summaryContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  summaryLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  returnsList: {
    flex: 1,
    padding: Spacing.sm,
  },
  returnCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  returnHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  returnInfo: {
    flex: 1,
  },
  returnTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  returnSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  returnDetail: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  badgeContainer: {
    alignItems: 'flex-end',
    gap: Spacing.xs,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 4,
  },
  statusText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
  },
  priorityBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 4,
  },
  priorityText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
  },
  returnDetails: {
    marginBottom: Spacing.md,
  },
  detailText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  refundInfo: {
    backgroundColor: Colors.backgroundSecondary,
    padding: Spacing.sm,
    borderRadius: 8,
    marginBottom: Spacing.md,
  },
  refundRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  refundLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  refundValue: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
  descriptionText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
    fontStyle: 'italic',
    marginBottom: Spacing.md,
    padding: Spacing.sm,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 8,
  },
  returnActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionButton: {
    flex: 1,
  },
  fullWidthButton: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
  },
});

export default ReturnsManager;
