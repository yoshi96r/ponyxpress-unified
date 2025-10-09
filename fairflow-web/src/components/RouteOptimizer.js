import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import { Button, Card } from './';

const RouteOptimizer = ({ deliveries, onRouteOptimized }) => {
  const [optimizedRoutes, setOptimizedRoutes] = useState([]);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [routeMetrics, setRouteMetrics] = useState(null);

  useEffect(() => {
    if (deliveries && deliveries.length > 0) {
      optimizeRoutes();
    }
  }, [deliveries]);

  const optimizeRoutes = async () => {
    try {
      setIsOptimizing(true);
      
      // Mock route optimization algorithm
      // In real app, this would use Google Maps API, HERE API, or similar
      const routes = await calculateOptimalRoutes(deliveries);
      
      setOptimizedRoutes(routes);
      
      // Calculate route metrics
      const metrics = calculateRouteMetrics(routes);
      setRouteMetrics(metrics);
      
      onRouteOptimized?.(routes, metrics);
    } catch (error) {
      Alert.alert('Error', 'Failed to optimize routes. Please try again.');
    } finally {
      setIsOptimizing(false);
    }
  };

  const calculateOptimalRoutes = async (deliveries) => {
    // Mock optimization algorithm - in real app, use proper routing service
    const depot = { lat: 40.7128, lng: -74.0060, address: 'Warehouse - 123 Main St, NYC' };
    
    // Group deliveries by geographic clusters
    const clusters = clusterDeliveries(deliveries);
    
    const routes = clusters.map((cluster, index) => {
      const sortedDeliveries = sortDeliveriesByDistance(cluster, depot);
      
      return {
        id: `route_${index + 1}`,
        routeNumber: index + 1,
        driverId: null,
        vehicleId: null,
        depot,
        deliveries: sortedDeliveries,
        estimatedDistance: calculateTotalDistance(sortedDeliveries, depot),
        estimatedDuration: calculateTotalDuration(sortedDeliveries),
        estimatedFuel: calculateFuelConsumption(sortedDeliveries, depot),
        priority: calculateRoutePriority(sortedDeliveries),
        status: 'planned',
        optimizationScore: Math.random() * 20 + 80, // Mock score 80-100
      };
    });

    return routes;
  };

  const clusterDeliveries = (deliveries) => {
    // Simple geographic clustering - in real app, use k-means or similar
    const maxDeliveriesPerRoute = 15;
    const clusters = [];
    
    for (let i = 0; i < deliveries.length; i += maxDeliveriesPerRoute) {
      clusters.push(deliveries.slice(i, i + maxDeliveriesPerRoute));
    }
    
    return clusters;
  };

  const sortDeliveriesByDistance = (deliveries, depot) => {
    // Mock nearest neighbor algorithm
    return deliveries.sort((a, b) => {
      const distA = Math.random() * 50; // Mock distance
      const distB = Math.random() * 50;
      return distA - distB;
    }).map((delivery, index) => ({
      ...delivery,
      stopNumber: index + 1,
      estimatedArrival: new Date(Date.now() + (index + 1) * 45 * 60 * 1000).toISOString(),
      estimatedDuration: Math.floor(Math.random() * 15) + 5, // 5-20 minutes
    }));
  };

  const calculateTotalDistance = (deliveries, depot) => {
    // Mock distance calculation
    return Math.floor(Math.random() * 100) + 50; // 50-150 miles
  };

  const calculateTotalDuration = (deliveries) => {
    // Mock duration calculation
    const baseTime = deliveries.length * 10; // 10 min per stop
    const drivingTime = Math.floor(Math.random() * 180) + 120; // 2-5 hours driving
    return baseTime + drivingTime;
  };

  const calculateFuelConsumption = (deliveries, depot) => {
    const distance = calculateTotalDistance(deliveries, depot);
    const mpg = 8; // Delivery truck average
    return Math.round((distance / mpg) * 100) / 100;
  };

  const calculateRoutePriority = (deliveries) => {
    const hasUrgent = deliveries.some(d => d.priority === 'urgent');
    const hasExpress = deliveries.some(d => d.serviceType === 'express');
    
    if (hasUrgent) return 'high';
    if (hasExpress) return 'medium';
    return 'normal';
  };

  const calculateRouteMetrics = (routes) => {
    const totalDeliveries = routes.reduce((sum, route) => sum + route.deliveries.length, 0);
    const totalDistance = routes.reduce((sum, route) => sum + route.estimatedDistance, 0);
    const totalDuration = routes.reduce((sum, route) => sum + route.estimatedDuration, 0);
    const totalFuel = routes.reduce((sum, route) => sum + route.estimatedFuel, 0);
    const avgOptimizationScore = routes.reduce((sum, route) => sum + route.optimizationScore, 0) / routes.length;

    return {
      totalRoutes: routes.length,
      totalDeliveries,
      totalDistance: Math.round(totalDistance),
      totalDuration: Math.round(totalDuration),
      totalFuel: Math.round(totalFuel * 100) / 100,
      avgOptimizationScore: Math.round(avgOptimizationScore),
      estimatedCost: Math.round(totalDistance * 0.56 + totalFuel * 3.50), // IRS rate + fuel
      co2Savings: Math.round((totalDistance * 0.1) * 100) / 100, // Mock CO2 savings
    };
  };

  const assignDriver = (routeId) => {
    Alert.alert(
      'Assign Driver',
      'Select a driver for this route',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'John Smith', onPress: () => updateRouteDriver(routeId, 'John Smith') },
        { text: 'Sarah Johnson', onPress: () => updateRouteDriver(routeId, 'Sarah Johnson') },
        { text: 'Mike Wilson', onPress: () => updateRouteDriver(routeId, 'Mike Wilson') },
      ]
    );
  };

  const updateRouteDriver = (routeId, driverName) => {
    setOptimizedRoutes(routes =>
      routes.map(route =>
        route.id === routeId ? { ...route, driverId: driverName } : route
      )
    );
    Alert.alert('Driver Assigned', `${driverName} has been assigned to this route.`);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return Colors.error;
      case 'medium': return Colors.warning;
      default: return Colors.success;
    }
  };

  const renderRouteCard = ({ item: route }) => (
    <Card style={styles.routeCard}>
      <View style={styles.routeHeader}>
        <View style={styles.routeInfo}>
          <Text style={styles.routeTitle}>Route #{route.routeNumber}</Text>
          <Text style={styles.routeSubtitle}>
            {route.deliveries.length} deliveries • {route.estimatedDistance} miles
          </Text>
        </View>
        <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(route.priority) }]}>
          <Text style={styles.priorityText}>{route.priority.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.routeMetrics}>
        <View style={styles.metricItem}>
          <Text style={styles.metricValue}>{Math.floor(route.estimatedDuration / 60)}h {route.estimatedDuration % 60}m</Text>
          <Text style={styles.metricLabel}>Duration</Text>
        </View>
        <View style={styles.metricItem}>
          <Text style={styles.metricValue}>{route.estimatedFuel}gal</Text>
          <Text style={styles.metricLabel}>Fuel</Text>
        </View>
        <View style={styles.metricItem}>
          <Text style={styles.metricValue}>{route.optimizationScore}%</Text>
          <Text style={styles.metricLabel}>Efficiency</Text>
        </View>
      </View>

      <View style={styles.routeDetails}>
        <Text style={styles.detailsTitle}>Delivery Stops:</Text>
        {route.deliveries.slice(0, 3).map((delivery, index) => (
          <Text key={index} style={styles.stopText}>
            {index + 1}. {delivery.recipientInfo?.name || 'Unknown'} - {delivery.recipientInfo?.address || 'No address'}
          </Text>
        ))}
        {route.deliveries.length > 3 && (
          <Text style={styles.moreStops}>
            +{route.deliveries.length - 3} more stops
          </Text>
        )}
      </View>

      <View style={styles.routeActions}>
        <Button
          title={route.driverId ? `Assigned: ${route.driverId}` : "Assign Driver"}
          onPress={() => assignDriver(route.id)}
          variant={route.driverId ? "outline" : "primary"}
          size="small"
          style={styles.actionButton}
        />
        <Button
          title="View Details"
          onPress={() => Alert.alert('Route Details', 'Detailed route view coming soon!')}
          variant="outline"
          size="small"
          style={styles.actionButton}
        />
      </View>
    </Card>
  );

  const renderMetricsSummary = () => {
    if (!routeMetrics) return null;

    return (
      <Card style={styles.metricsCard}>
        <Text style={styles.metricsTitle}>Route Optimization Summary</Text>
        
        <View style={styles.metricsGrid}>
          <View style={styles.metricBox}>
            <Text style={styles.metricNumber}>{routeMetrics.totalRoutes}</Text>
            <Text style={styles.metricText}>Routes</Text>
          </View>
          <View style={styles.metricBox}>
            <Text style={styles.metricNumber}>{routeMetrics.totalDeliveries}</Text>
            <Text style={styles.metricText}>Deliveries</Text>
          </View>
          <View style={styles.metricBox}>
            <Text style={styles.metricNumber}>{routeMetrics.totalDistance}</Text>
            <Text style={styles.metricText}>Miles</Text>
          </View>
          <View style={styles.metricBox}>
            <Text style={styles.metricNumber}>{routeMetrics.avgOptimizationScore}%</Text>
            <Text style={styles.metricText}>Efficiency</Text>
          </View>
        </View>

        <View style={styles.costSavings}>
          <Text style={styles.savingsText}>
            Estimated Cost: ${routeMetrics.estimatedCost} • CO₂ Savings: {routeMetrics.co2Savings} lbs
          </Text>
        </View>
      </Card>
    );
  };

  if (isOptimizing) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Optimizing routes...</Text>
        <Text style={styles.loadingSubtext}>
          Calculating optimal delivery sequences and driver assignments
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Route Optimization</Text>
        <Text style={styles.subtitle}>
          AI-powered route planning for maximum efficiency
        </Text>
      </View>

      {renderMetricsSummary()}

      <View style={styles.routesHeader}>
        <Text style={styles.routesTitle}>Optimized Routes</Text>
        <Button
          title="Re-optimize"
          onPress={optimizeRoutes}
          variant="outline"
          size="small"
        />
      </View>

      <FlatList
        data={optimizedRoutes}
        renderItem={renderRouteCard}
        keyExtractor={item => item.id}
        style={styles.routesList}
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
  metricsCard: {
    margin: Spacing.md,
    padding: Spacing.md,
  },
  metricsTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  metricsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: Spacing.md,
  },
  metricBox: {
    alignItems: 'center',
  },
  metricNumber: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  metricText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  costSavings: {
    backgroundColor: Colors.backgroundSecondary,
    padding: Spacing.sm,
    borderRadius: 8,
  },
  savingsText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  routesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  routesTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  routesList: {
    flex: 1,
    padding: Spacing.sm,
  },
  routeCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  routeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  routeInfo: {
    flex: 1,
  },
  routeTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  routeSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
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
  routeMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 8,
  },
  metricItem: {
    alignItems: 'center',
  },
  metricValue: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  metricLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  routeDetails: {
    marginBottom: Spacing.md,
  },
  detailsTitle: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  stopText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  moreStops: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary,
    fontStyle: 'italic',
  },
  routeActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionButton: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  loadingText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  loadingSubtext: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});

export default RouteOptimizer;
