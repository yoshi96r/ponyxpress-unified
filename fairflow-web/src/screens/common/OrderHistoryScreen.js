import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card, Input } from '../../components';

const OrderHistoryScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');

  const orders = [
    {
      id: 'FF123456',
      type: 'rideshare',
      status: 'completed',
      date: '2024-01-15',
      amount: '$12.50',
      description: 'Ride to Downtown',
      icon: '🚗',
    },
    {
      id: 'FF123457',
      type: 'food',
      status: 'completed',
      date: '2024-01-14',
      amount: '$28.99',
      description: 'Pizza Palace Order',
      icon: '🍕',
    },
    {
      id: 'FF123458',
      type: 'courier',
      status: 'in_progress',
      date: '2024-01-13',
      amount: '$15.00',
      description: 'Package Delivery',
      icon: '📦',
    },
  ];

  const filters = [
    { id: 'all', name: 'All Orders' },
    { id: 'rideshare', name: 'Rideshare' },
    { id: 'food', name: 'Food' },
    { id: 'courier', name: 'Courier' },
    { id: 'pet', name: 'Pet Transport' },
    { id: 'business', name: 'Business' },
  ];

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         order.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = selectedFilter === 'all' || order.type === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  const handleOrderPress = (order) => {
    navigation.navigate('OrderDetails', { order });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return Colors.success;
      case 'in_progress': return Colors.warning;
      case 'cancelled': return Colors.error;
      default: return Colors.gray500;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'completed': return 'Completed';
      case 'in_progress': return 'In Progress';
      case 'cancelled': return 'Cancelled';
      default: return 'Unknown';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Order History</Text>
          <Text style={styles.subtitle}>View your past orders and bookings</Text>
        </View>

        {/* Search */}
        <View style={styles.searchSection}>
          <Input
            placeholder="Search orders..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            leftIcon={<Text style={styles.searchIcon}>🔍</Text>}
          />
        </View>

        {/* Filters */}
        <View style={styles.filtersSection}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
            {filters.map((filter) => (
              <TouchableOpacity
                key={filter.id}
                style={[
                  styles.filterChip,
                  selectedFilter === filter.id && styles.filterChipActive
                ]}
                onPress={() => setSelectedFilter(filter.id)}
              >
                <Text style={[
                  styles.filterText,
                  selectedFilter === filter.id && styles.filterTextActive
                ]}>
                  {filter.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Orders List */}
        <View style={styles.ordersSection}>
          {filteredOrders.length > 0 ? (
            filteredOrders.map((order) => (
              <Card
                key={order.id}
                style={styles.orderCard}
                onPress={() => handleOrderPress(order)}
              >
                <View style={styles.orderContent}>
                  <View style={styles.orderLeft}>
                    <Text style={styles.orderIcon}>{order.icon}</Text>
                    <View style={styles.orderInfo}>
                      <Text style={styles.orderDescription}>{order.description}</Text>
                      <Text style={styles.orderId}>Order ID: {order.id}</Text>
                      <Text style={styles.orderDate}>{order.date}</Text>
                    </View>
                  </View>
                  
                  <View style={styles.orderRight}>
                    <Text style={styles.orderAmount}>{order.amount}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) + '20' }]}>
                      <Text style={[styles.statusText, { color: getStatusColor(order.status) }]}>
                        {getStatusText(order.status)}
                      </Text>
                    </View>
                  </View>
                </View>
              </Card>
            ))
          ) : (
            <View style={styles.noOrders}>
              <Text style={styles.noOrdersIcon}>📋</Text>
              <Text style={styles.noOrdersTitle}>No orders found</Text>
              <Text style={styles.noOrdersText}>
                {searchQuery || selectedFilter !== 'all' 
                  ? 'Try adjusting your search or filter'
                  : 'You haven\'t placed any orders yet'
                }
              </Text>
              {!searchQuery && selectedFilter === 'all' && (
                <Button
                  title="Browse Services"
                  onPress={() => navigation.navigate('Services')}
                  style={styles.browseButton}
                />
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  
  scrollView: {
    flex: 1,
  },
  
  header: {
    alignItems: 'center',
    padding: Spacing.xl,
    backgroundColor: Colors.primary,
  },
  
  title: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
    marginBottom: Spacing.sm,
  },
  
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.white,
    opacity: 0.9,
    textAlign: 'center',
  },
  
  searchSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.white,
  },
  
  searchIcon: {
    fontSize: 16,
  },
  
  filtersSection: {
    paddingVertical: Spacing.lg,
    backgroundColor: Colors.backgroundSecondary,
  },
  
  filtersScroll: {
    paddingLeft: Spacing.xl,
  },
  
  filterChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    marginRight: Spacing.md,
    backgroundColor: Colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  
  filterText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
    fontWeight: Typography.fontWeight.medium,
  },
  
  filterTextActive: {
    color: Colors.white,
  },
  
  ordersSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.white,
  },
  
  orderCard: {
    marginBottom: Spacing.lg,
  },
  
  orderContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  orderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  orderIcon: {
    fontSize: 32,
    marginRight: Spacing.lg,
  },
  
  orderInfo: {
    flex: 1,
  },
  
  orderDescription: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  
  orderId: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  
  orderDate: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  
  orderRight: {
    alignItems: 'flex-end',
  },
  
  orderAmount: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  
  statusBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
  },
  
  statusText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  
  noOrders: {
    alignItems: 'center',
    padding: Spacing['4xl'],
  },
  
  noOrdersIcon: {
    fontSize: 48,
    marginBottom: Spacing.lg,
  },
  
  noOrdersTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  
  noOrdersText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  
  browseButton: {
    marginTop: Spacing.lg,
  },
});

export default OrderHistoryScreen;
