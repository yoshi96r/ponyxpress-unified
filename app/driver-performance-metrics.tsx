import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface DriverMetrics {
  id: string;
  name: string;
  employeeId: string;
  avatar?: string;
  status: 'active' | 'inactive' | 'on_break' | 'offline';
  metrics: {
    deliveriesCompleted: number;
    onTimeDeliveries: number;
    totalDistance: number;
    fuelEfficiency: number;
    customerRating: number;
    safetyScore: number;
    hoursWorked: number;
    avgDeliveryTime: number;
  };
  trends: {
    deliveries: number;
    onTime: number;
    efficiency: number;
    rating: number;
  };
  achievements: string[];
  lastActive: string;
}

interface PerformanceComparison {
  metric: string;
  driverValue: number;
  teamAverage: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
}

export default function DriverPerformanceMetrics() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [drivers, setDrivers] = useState<DriverMetrics[]>([]);
  const [selectedDriver, setSelectedDriver] = useState<DriverMetrics | null>(null);
  const [showDriverModal, setShowDriverModal] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'deliveries' | 'rating' | 'efficiency'>('deliveries');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    loadUserData();
    loadDriverMetrics();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadDriverMetrics = async () => {
    // Mock driver performance data
    const mockDrivers: DriverMetrics[] = [
      {
        id: 'DRV-001',
        name: 'John Smith',
        employeeId: 'EMP-001',
        status: 'active',
        metrics: {
          deliveriesCompleted: 156,
          onTimeDeliveries: 148,
          totalDistance: 2340.5,
          fuelEfficiency: 28.5,
          customerRating: 4.8,
          safetyScore: 95,
          hoursWorked: 168,
          avgDeliveryTime: 18.5
        },
        trends: {
          deliveries: 12,
          onTime: 3.2,
          efficiency: 1.8,
          rating: 0.3
        },
        achievements: ['Top Performer', 'Safety Champion', '100+ Deliveries'],
        lastActive: '2024-01-15T15:30:00Z'
      },
      {
        id: 'DRV-002',
        name: 'Sarah Wilson',
        employeeId: 'EMP-002',
        status: 'active',
        metrics: {
          deliveriesCompleted: 142,
          onTimeDeliveries: 135,
          totalDistance: 2180.3,
          fuelEfficiency: 30.2,
          customerRating: 4.6,
          safetyScore: 92,
          hoursWorked: 160,
          avgDeliveryTime: 16.8
        },
        trends: {
          deliveries: 8,
          onTime: 2.1,
          efficiency: 2.5,
          rating: 0.1
        },
        achievements: ['Fuel Efficiency Leader', 'Customer Favorite'],
        lastActive: '2024-01-15T14:45:00Z'
      },
      {
        id: 'DRV-003',
        name: 'Mike Rodriguez',
        employeeId: 'EMP-003',
        status: 'on_break',
        metrics: {
          deliveriesCompleted: 134,
          onTimeDeliveries: 125,
          totalDistance: 2050.7,
          fuelEfficiency: 27.8,
          customerRating: 4.7,
          safetyScore: 88,
          hoursWorked: 155,
          avgDeliveryTime: 19.2
        },
        trends: {
          deliveries: -3,
          onTime: -1.5,
          efficiency: 0.8,
          rating: 0.2
        },
        achievements: ['Reliable Driver', 'Team Player'],
        lastActive: '2024-01-15T12:00:00Z'
      },
      {
        id: 'DRV-004',
        name: 'Lisa Chen',
        employeeId: 'EMP-004',
        status: 'active',
        metrics: {
          deliveriesCompleted: 189,
          onTimeDeliveries: 182,
          totalDistance: 2890.2,
          fuelEfficiency: 29.1,
          customerRating: 4.9,
          safetyScore: 97,
          hoursWorked: 172,
          avgDeliveryTime: 15.3
        },
        trends: {
          deliveries: 18,
          onTime: 4.8,
          efficiency: 3.2,
          rating: 0.4
        },
        achievements: ['MVP', 'Speed Demon', 'Customer Champion', 'Safety Star'],
        lastActive: '2024-01-15T16:15:00Z'
      },
      {
        id: 'DRV-005',
        name: 'David Brown',
        employeeId: 'EMP-005',
        status: 'inactive',
        metrics: {
          deliveriesCompleted: 98,
          onTimeDeliveries: 89,
          totalDistance: 1520.8,
          fuelEfficiency: 26.3,
          customerRating: 4.3,
          safetyScore: 85,
          hoursWorked: 120,
          avgDeliveryTime: 22.1
        },
        trends: {
          deliveries: -8,
          onTime: -2.8,
          efficiency: -1.2,
          rating: -0.1
        },
        achievements: ['New Driver'],
        lastActive: '2024-01-14T18:30:00Z'
      }
    ];

    setDrivers(mockDrivers);
  };

  if (!permissionService.hasPermission('driver_performance_metrics')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="speedometer" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Driver Performance Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires driver performance metrics permissions</Text>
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
      case 'on_break': return '#FF9500';
      case 'offline': return '#FF3B30';
      default: return theme.colors.text.secondary;
    }
  };

  const getTrendIcon = (trend: number) => {
    if (trend > 0) return 'trending-up';
    if (trend < 0) return 'trending-down';
    return 'remove';
  };

  const getTrendColor = (trend: number) => {
    if (trend > 0) return '#34C759';
    if (trend < 0) return '#FF3B30';
    return '#8E8E93';
  };

  const getPerformanceColor = (value: number, max: number = 100) => {
    const percentage = (value / max) * 100;
    if (percentage >= 90) return '#34C759';
    if (percentage >= 75) return '#FF9500';
    return '#FF3B30';
  };

  const sortedDrivers = [...drivers].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'deliveries':
        return b.metrics.deliveriesCompleted - a.metrics.deliveriesCompleted;
      case 'rating':
        return b.metrics.customerRating - a.metrics.customerRating;
      case 'efficiency':
        return b.metrics.fuelEfficiency - a.metrics.fuelEfficiency;
      default:
        return 0;
    }
  });

  const filteredDrivers = sortedDrivers.filter(driver => 
    filterStatus === 'all' || driver.status === filterStatus
  );

  const getComparisonData = (driver: DriverMetrics): PerformanceComparison[] => {
    const teamAverages = {
      deliveries: drivers.reduce((sum, d) => sum + d.metrics.deliveriesCompleted, 0) / drivers.length,
      onTimeRate: drivers.reduce((sum, d) => sum + (d.metrics.onTimeDeliveries / d.metrics.deliveriesCompleted * 100), 0) / drivers.length,
      fuelEfficiency: drivers.reduce((sum, d) => sum + d.metrics.fuelEfficiency, 0) / drivers.length,
      customerRating: drivers.reduce((sum, d) => sum + d.metrics.customerRating, 0) / drivers.length,
      safetyScore: drivers.reduce((sum, d) => sum + d.metrics.safetyScore, 0) / drivers.length,
      avgDeliveryTime: drivers.reduce((sum, d) => sum + d.metrics.avgDeliveryTime, 0) / drivers.length
    };

    return [
      {
        metric: 'Deliveries Completed',
        driverValue: driver.metrics.deliveriesCompleted,
        teamAverage: teamAverages.deliveries,
        unit: '',
        trend: driver.trends.deliveries > 0 ? 'up' : driver.trends.deliveries < 0 ? 'down' : 'stable'
      },
      {
        metric: 'On-Time Rate',
        driverValue: (driver.metrics.onTimeDeliveries / driver.metrics.deliveriesCompleted) * 100,
        teamAverage: teamAverages.onTimeRate,
        unit: '%',
        trend: driver.trends.onTime > 0 ? 'up' : driver.trends.onTime < 0 ? 'down' : 'stable'
      },
      {
        metric: 'Fuel Efficiency',
        driverValue: driver.metrics.fuelEfficiency,
        teamAverage: teamAverages.fuelEfficiency,
        unit: 'mpg',
        trend: driver.trends.efficiency > 0 ? 'up' : driver.trends.efficiency < 0 ? 'down' : 'stable'
      },
      {
        metric: 'Customer Rating',
        driverValue: driver.metrics.customerRating,
        teamAverage: teamAverages.customerRating,
        unit: '/5',
        trend: driver.trends.rating > 0 ? 'up' : driver.trends.rating < 0 ? 'down' : 'stable'
      },
      {
        metric: 'Safety Score',
        driverValue: driver.metrics.safetyScore,
        teamAverage: teamAverages.safetyScore,
        unit: '%',
        trend: 'stable'
      },
      {
        metric: 'Avg Delivery Time',
        driverValue: driver.metrics.avgDeliveryTime,
        teamAverage: teamAverages.avgDeliveryTime,
        unit: 'min',
        trend: 'stable'
      }
    ];
  };

  const renderDriverModal = () => (
    <Modal
      visible={showDriverModal}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowDriverModal(false)}
    >
      {selectedDriver && (
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{selectedDriver.name}</Text>
            <TouchableOpacity onPress={() => setShowDriverModal(false)}>
              <Ionicons name="close" size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.driverInfoSection}>
              <View style={styles.driverBasicInfo}>
                <View style={styles.driverAvatar}>
                  <Text style={styles.driverAvatarText}>
                    {selectedDriver.name.split(' ').map(n => n[0]).join('')}
                  </Text>
                </View>
                <View style={styles.driverDetails}>
                  <Text style={styles.driverName}>{selectedDriver.name}</Text>
                  <Text style={styles.driverEmployeeId}>ID: {selectedDriver.employeeId}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(selectedDriver.status) }]}>
                    <Text style={styles.statusText}>{selectedDriver.status.replace('_', ' ').toUpperCase()}</Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.achievementsSection}>
              <Text style={styles.sectionTitle}>Achievements</Text>
              <View style={styles.achievementsContainer}>
                {selectedDriver.achievements.map((achievement, index) => (
                  <View key={index} style={styles.achievementBadge}>
                    <Ionicons name="trophy" size={16} color="#FFD700" />
                    <Text style={styles.achievementText}>{achievement}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.comparisonSection}>
              <Text style={styles.sectionTitle}>Performance vs Team Average</Text>
              {getComparisonData(selectedDriver).map((comparison, index) => (
                <View key={index} style={styles.comparisonItem}>
                  <View style={styles.comparisonHeader}>
                    <Text style={styles.comparisonMetric}>{comparison.metric}</Text>
                    <Ionicons 
                      name={getTrendIcon(comparison.driverValue - comparison.teamAverage)} 
                      size={16} 
                      color={getTrendColor(comparison.driverValue - comparison.teamAverage)} 
                    />
                  </View>
                  <View style={styles.comparisonValues}>
                    <View style={styles.comparisonValue}>
                      <Text style={styles.comparisonLabel}>Driver</Text>
                      <Text style={styles.comparisonNumber}>
                        {comparison.driverValue.toFixed(1)}{comparison.unit}
                      </Text>
                    </View>
                    <View style={styles.comparisonValue}>
                      <Text style={styles.comparisonLabel}>Team Avg</Text>
                      <Text style={styles.comparisonNumber}>
                        {comparison.teamAverage.toFixed(1)}{comparison.unit}
                      </Text>
                    </View>
                    <View style={styles.comparisonValue}>
                      <Text style={styles.comparisonLabel}>Difference</Text>
                      <Text style={[
                        styles.comparisonNumber,
                        { color: getTrendColor(comparison.driverValue - comparison.teamAverage) }
                      ]}>
                        {comparison.driverValue > comparison.teamAverage ? '+' : ''}
                        {(comparison.driverValue - comparison.teamAverage).toFixed(1)}{comparison.unit}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.modalActionButton}>
              <Ionicons name="chatbubble" size={20} color="#FFFFFF" />
              <Text style={styles.modalActionText}>Message Driver</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalActionButton}>
              <Ionicons name="document-text" size={20} color="#FFFFFF" />
              <Text style={styles.modalActionText}>View Full Report</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Driver Performance</Text>
        <Text style={styles.headerSubtitle}>Track and analyze driver metrics</Text>
      </View>

      <View style={styles.controlsContainer}>
        <View style={styles.sortContainer}>
          <Text style={styles.controlLabel}>Sort by:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {[
              { key: 'deliveries', label: 'Deliveries' },
              { key: 'rating', label: 'Rating' },
              { key: 'efficiency', label: 'Efficiency' },
              { key: 'name', label: 'Name' }
            ].map((option) => (
              <TouchableOpacity
                key={option.key}
                style={[
                  styles.sortButton,
                  sortBy === option.key && styles.sortButtonActive
                ]}
                onPress={() => setSortBy(option.key as any)}
              >
                <Text style={[
                  styles.sortButtonText,
                  { color: sortBy === option.key ? '#FFFFFF' : theme.colors.text.primary }
                ]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.filterContainer}>
          <Text style={styles.controlLabel}>Filter:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {[
              { key: 'all', label: 'All' },
              { key: 'active', label: 'Active' },
              { key: 'on_break', label: 'On Break' },
              { key: 'inactive', label: 'Inactive' }
            ].map((option) => (
              <TouchableOpacity
                key={option.key}
                style={[
                  styles.filterButton,
                  filterStatus === option.key && styles.filterButtonActive
                ]}
                onPress={() => setFilterStatus(option.key)}
              >
                <Text style={[
                  styles.filterButtonText,
                  { color: filterStatus === option.key ? '#FFFFFF' : theme.colors.text.primary }
                ]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {filteredDrivers.map((driver) => (
          <TouchableOpacity
            key={driver.id}
            style={styles.driverCard}
            onPress={() => {
              setSelectedDriver(driver);
              setShowDriverModal(true);
            }}
          >
            <View style={styles.driverCardHeader}>
              <View style={styles.driverCardInfo}>
                <View style={styles.driverCardAvatar}>
                  <Text style={styles.driverCardAvatarText}>
                    {driver.name.split(' ').map(n => n[0]).join('')}
                  </Text>
                </View>
                <View style={styles.driverCardDetails}>
                  <Text style={styles.driverCardName}>{driver.name}</Text>
                  <Text style={styles.driverCardId}>ID: {driver.employeeId}</Text>
                  <Text style={styles.driverCardLastActive}>
                    Last active: {new Date(driver.lastActive).toLocaleDateString()}
                  </Text>
                </View>
              </View>
              <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(driver.status) }]}>
                <Text style={styles.statusIndicatorText}>{driver.status.replace('_', ' ').toUpperCase()}</Text>
              </View>
            </View>

            <View style={styles.metricsGrid}>
              <View style={styles.metricItem}>
                <Text style={styles.metricValue}>{driver.metrics.deliveriesCompleted}</Text>
                <Text style={styles.metricLabel}>Deliveries</Text>
                <View style={styles.metricTrend}>
                  <Ionicons 
                    name={getTrendIcon(driver.trends.deliveries)} 
                    size={12} 
                    color={getTrendColor(driver.trends.deliveries)} 
                  />
                  <Text style={[styles.trendText, { color: getTrendColor(driver.trends.deliveries) }]}>
                    {Math.abs(driver.trends.deliveries)}
                  </Text>
                </View>
              </View>

              <View style={styles.metricItem}>
                <Text style={styles.metricValue}>
                  {((driver.metrics.onTimeDeliveries / driver.metrics.deliveriesCompleted) * 100).toFixed(1)}%
                </Text>
                <Text style={styles.metricLabel}>On-Time</Text>
                <View style={styles.metricTrend}>
                  <Ionicons 
                    name={getTrendIcon(driver.trends.onTime)} 
                    size={12} 
                    color={getTrendColor(driver.trends.onTime)} 
                  />
                  <Text style={[styles.trendText, { color: getTrendColor(driver.trends.onTime) }]}>
                    {Math.abs(driver.trends.onTime).toFixed(1)}%
                  </Text>
                </View>
              </View>

              <View style={styles.metricItem}>
                <Text style={styles.metricValue}>{driver.metrics.customerRating.toFixed(1)}</Text>
                <Text style={styles.metricLabel}>Rating</Text>
                <View style={styles.metricTrend}>
                  <Ionicons 
                    name={getTrendIcon(driver.trends.rating)} 
                    size={12} 
                    color={getTrendColor(driver.trends.rating)} 
                  />
                  <Text style={[styles.trendText, { color: getTrendColor(driver.trends.rating) }]}>
                    {Math.abs(driver.trends.rating).toFixed(1)}
                  </Text>
                </View>
              </View>

              <View style={styles.metricItem}>
                <Text style={styles.metricValue}>{driver.metrics.fuelEfficiency.toFixed(1)}</Text>
                <Text style={styles.metricLabel}>MPG</Text>
                <View style={styles.metricTrend}>
                  <Ionicons 
                    name={getTrendIcon(driver.trends.efficiency)} 
                    size={12} 
                    color={getTrendColor(driver.trends.efficiency)} 
                  />
                  <Text style={[styles.trendText, { color: getTrendColor(driver.trends.efficiency) }]}>
                    {Math.abs(driver.trends.efficiency).toFixed(1)}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.performanceBar}>
              <View style={styles.performanceBarSection}>
                <Text style={styles.performanceBarLabel}>Safety</Text>
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill,
                      { 
                        width: `${driver.metrics.safetyScore}%`,
                        backgroundColor: getPerformanceColor(driver.metrics.safetyScore)
                      }
                    ]}
                  />
                </View>
                <Text style={styles.performanceBarValue}>{driver.metrics.safetyScore}%</Text>
              </View>
            </View>

            {driver.achievements.length > 0 && (
              <View style={styles.achievementsPreview}>
                <Ionicons name="trophy" size={16} color="#FFD700" />
                <Text style={styles.achievementsPreviewText}>
                  {driver.achievements.length} achievement{driver.achievements.length !== 1 ? 's' : ''}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        ))}

        {filteredDrivers.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={64} color={theme.colors.text.secondary} />
            <Text style={styles.emptyStateText}>No Drivers Found</Text>
            <Text style={styles.emptyStateSubtext}>
              {filterStatus !== 'all' 
                ? 'Try adjusting your filter criteria'
                : 'No drivers available to display'
              }
            </Text>
          </View>
        )}
      </ScrollView>

      {renderDriverModal()}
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
    padding: 20,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  headerSubtitle: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  controlsContainer: {
    padding: 16,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  sortContainer: {
    marginBottom: 12,
  },
  filterContainer: {
    marginBottom: 4,
  },
  controlLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  sortButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    borderRadius: 16,
    backgroundColor: theme.colors.background.primary,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  sortButtonActive: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  sortButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    borderRadius: 16,
    backgroundColor: theme.colors.background.primary,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  filterButtonActive: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  driverCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  driverCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  driverCardInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  driverCardAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  driverCardAvatarText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  driverCardDetails: {
    flex: 1,
  },
  driverCardName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  driverCardId: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  driverCardLastActive: {
    fontSize: 10,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  statusIndicator: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusIndicatorText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  metricItem: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  metricValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  metricLabel: {
    fontSize: 10,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  metricTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    gap: 2,
  },
  trendText: {
    fontSize: 8,
    fontWeight: '600',
  },
  performanceBar: {
    marginBottom: 12,
  },
  performanceBarSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  performanceBarLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    minWidth: 40,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  performanceBarValue: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.primary,
    minWidth: 30,
    textAlign: 'right',
  },
  achievementsPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  achievementsPreviewText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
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
  driverInfoSection: {
    marginBottom: 24,
  },
  driverBasicInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  driverAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  driverAvatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  driverDetails: {
    flex: 1,
  },
  driverName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  driverEmployeeId: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  achievementsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  achievementsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  achievementBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 4,
  },
  achievementText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  comparisonSection: {
    marginBottom: 24,
  },
  comparisonItem: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  comparisonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  comparisonMetric: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  comparisonValues: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  comparisonValue: {
    alignItems: 'center',
  },
  comparisonLabel: {
    fontSize: 10,
    color: theme.colors.text.secondary,
  },
  comparisonNumber: {
    fontSize: 12,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 2,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  modalActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    gap: 8,
  },
  modalActionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
