import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

const { width } = Dimensions.get('window');

interface PerformanceMetrics {
  deliverySuccess: number;
  onTimeDelivery: number;
  customerSatisfaction: number;
  driverEfficiency: number;
  routeOptimization: number;
  costEfficiency: number;
  averageDeliveryTime: number;
  totalDeliveries: number;
}

interface KPITrend {
  metric: string;
  current: number;
  previous: number;
  change: number;
  trend: 'up' | 'down' | 'stable';
  target: number;
}

interface DriverPerformance {
  driverId: string;
  driverName: string;
  deliveries: number;
  onTimeRate: number;
  customerRating: number;
  efficiency: number;
  revenue: number;
  rank: number;
}

interface RoutePerformance {
  routeId: string;
  routeName: string;
  deliveries: number;
  avgDeliveryTime: number;
  onTimeRate: number;
  costPerDelivery: number;
  efficiency: 'high' | 'medium' | 'low';
}

export default function PerformanceAnalytics() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [kpiTrends, setKpiTrends] = useState<KPITrend[]>([]);
  const [driverPerformance, setDriverPerformance] = useState<DriverPerformance[]>([]);
  const [routePerformance, setRoutePerformance] = useState<RoutePerformance[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'drivers' | 'routes' | 'trends'>('overview');
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter' | 'year'>('month');

  useEffect(() => {
    loadUserData();
    loadMetrics();
    loadKPITrends();
    loadDriverPerformance();
    loadRoutePerformance();
  }, [timeRange]);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadMetrics = async () => {
    // Mock performance metrics data
    const mockMetrics: PerformanceMetrics = {
      deliverySuccess: 96.8,
      onTimeDelivery: 89.2,
      customerSatisfaction: 4.6,
      driverEfficiency: 87.5,
      routeOptimization: 82.3,
      costEfficiency: 91.7,
      averageDeliveryTime: 28.5,
      totalDeliveries: 3567
    };
    setMetrics(mockMetrics);
  };

  const loadKPITrends = async () => {
    // Mock KPI trends data
    const mockKPITrends: KPITrend[] = [
      {
        metric: 'Delivery Success Rate',
        current: 96.8,
        previous: 95.2,
        change: 1.6,
        trend: 'up',
        target: 98.0
      },
      {
        metric: 'On-Time Delivery',
        current: 89.2,
        previous: 91.5,
        change: -2.3,
        trend: 'down',
        target: 95.0
      },
      {
        metric: 'Customer Satisfaction',
        current: 4.6,
        previous: 4.5,
        change: 0.1,
        trend: 'up',
        target: 4.8
      },
      {
        metric: 'Driver Efficiency',
        current: 87.5,
        previous: 86.8,
        change: 0.7,
        trend: 'up',
        target: 90.0
      },
      {
        metric: 'Route Optimization',
        current: 82.3,
        previous: 82.1,
        change: 0.2,
        trend: 'stable',
        target: 85.0
      },
      {
        metric: 'Cost Efficiency',
        current: 91.7,
        previous: 89.4,
        change: 2.3,
        trend: 'up',
        target: 93.0
      }
    ];
    setKpiTrends(mockKPITrends);
  };

  const loadDriverPerformance = async () => {
    // Mock driver performance data
    const mockDriverPerformance: DriverPerformance[] = [
      {
        driverId: 'DRV-001',
        driverName: 'Alex Rodriguez',
        deliveries: 245,
        onTimeRate: 94.7,
        customerRating: 4.8,
        efficiency: 92.3,
        revenue: 3675.50,
        rank: 1
      },
      {
        driverId: 'DRV-002',
        driverName: 'Sarah Johnson',
        deliveries: 238,
        onTimeRate: 91.2,
        customerRating: 4.7,
        efficiency: 89.1,
        revenue: 3542.25,
        rank: 2
      },
      {
        driverId: 'DRV-003',
        driverName: 'Mike Chen',
        deliveries: 252,
        onTimeRate: 88.9,
        customerRating: 4.6,
        efficiency: 87.8,
        revenue: 3789.75,
        rank: 3
      },
      {
        driverId: 'DRV-004',
        driverName: 'Emily Davis',
        deliveries: 221,
        onTimeRate: 92.8,
        customerRating: 4.9,
        efficiency: 91.5,
        revenue: 3298.50,
        rank: 4
      },
      {
        driverId: 'DRV-005',
        driverName: 'James Wilson',
        deliveries: 198,
        onTimeRate: 86.4,
        customerRating: 4.4,
        efficiency: 84.2,
        revenue: 2967.00,
        rank: 5
      }
    ];
    setDriverPerformance(mockDriverPerformance);
  };

  const loadRoutePerformance = async () => {
    // Mock route performance data
    const mockRoutePerformance: RoutePerformance[] = [
      {
        routeId: 'RT-001',
        routeName: 'Downtown Express',
        deliveries: 456,
        avgDeliveryTime: 22.5,
        onTimeRate: 93.2,
        costPerDelivery: 13.45,
        efficiency: 'high'
      },
      {
        routeId: 'RT-002',
        routeName: 'Suburban Standard',
        deliveries: 623,
        avgDeliveryTime: 28.7,
        onTimeRate: 89.8,
        costPerDelivery: 14.20,
        efficiency: 'high'
      },
      {
        routeId: 'RT-003',
        routeName: 'City Center',
        deliveries: 389,
        avgDeliveryTime: 19.3,
        onTimeRate: 95.1,
        costPerDelivery: 11.85,
        efficiency: 'high'
      },
      {
        routeId: 'RT-004',
        routeName: 'Industrial Zone',
        deliveries: 298,
        avgDeliveryTime: 35.2,
        onTimeRate: 82.4,
        costPerDelivery: 16.75,
        efficiency: 'medium'
      },
      {
        routeId: 'RT-005',
        routeName: 'Rural Extended',
        deliveries: 156,
        avgDeliveryTime: 45.8,
        onTimeRate: 76.9,
        costPerDelivery: 24.30,
        efficiency: 'low'
      }
    ];
    setRoutePerformance(mockRoutePerformance);
  };

  if (!permissionService.hasPermission('performance_analytics')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="analytics" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Performance Analytics Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires performance analytics permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return '#34C759';
      case 'down': return '#FF3B30';
      case 'stable': return '#8E8E93';
      default: return theme.colors.text.secondary;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return 'trending-up';
      case 'down': return 'trending-down';
      case 'stable': return 'remove';
      default: return 'remove';
    }
  };

  const getEfficiencyColor = (efficiency: string) => {
    switch (efficiency) {
      case 'high': return '#34C759';
      case 'medium': return '#FF9500';
      case 'low': return '#FF3B30';
      default: return theme.colors.text.secondary;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1: return '#FFD700';
      case 2: return '#C0C0C0';
      case 3: return '#CD7F32';
      default: return theme.colors.text.secondary;
    }
  };

  const renderOverview = () => (
    <ScrollView style={styles.overviewContainer}>
      {metrics && (
        <>
          <View style={styles.metricsGrid}>
            <View style={styles.metricCard}>
              <Ionicons name="checkmark-circle" size={24} color="#34C759" />
              <Text style={styles.metricValue}>{metrics.deliverySuccess}%</Text>
              <Text style={styles.metricLabel}>Delivery Success</Text>
            </View>
            <View style={styles.metricCard}>
              <Ionicons name="time" size={24} color="#007AFF" />
              <Text style={styles.metricValue}>{metrics.onTimeDelivery}%</Text>
              <Text style={styles.metricLabel}>On-Time Delivery</Text>
            </View>
            <View style={styles.metricCard}>
              <Ionicons name="star" size={24} color="#FF9500" />
              <Text style={styles.metricValue}>{metrics.customerSatisfaction}</Text>
              <Text style={styles.metricLabel}>Customer Rating</Text>
            </View>
          </View>

          <View style={styles.secondaryMetrics}>
            <View style={styles.secondaryMetricCard}>
              <Text style={styles.secondaryMetricValue}>{metrics.driverEfficiency}%</Text>
              <Text style={styles.secondaryMetricLabel}>Driver Efficiency</Text>
            </View>
            <View style={styles.secondaryMetricCard}>
              <Text style={styles.secondaryMetricValue}>{metrics.routeOptimization}%</Text>
              <Text style={styles.secondaryMetricLabel}>Route Optimization</Text>
            </View>
            <View style={styles.secondaryMetricCard}>
              <Text style={styles.secondaryMetricValue}>{metrics.costEfficiency}%</Text>
              <Text style={styles.secondaryMetricLabel}>Cost Efficiency</Text>
            </View>
          </View>

          <View style={styles.summarySection}>
            <Text style={styles.sectionTitle}>Performance Summary</Text>
            <View style={styles.summaryCard}>
              <View style={styles.summaryItem}>
                <Ionicons name="cube" size={20} color="#007AFF" />
                <Text style={styles.summaryText}>
                  {metrics.totalDeliveries.toLocaleString()} total deliveries this {timeRange}
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Ionicons name="speedometer" size={20} color="#34C759" />
                <Text style={styles.summaryText}>
                  {metrics.averageDeliveryTime} minutes average delivery time
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Ionicons name="trending-up" size={20} color="#FF9500" />
                <Text style={styles.summaryText}>
                  Performance improved by 3.2% compared to last {timeRange}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.alertsSection}>
            <Text style={styles.sectionTitle}>Performance Alerts</Text>
            <View style={styles.alertCard}>
              <Ionicons name="warning" size={20} color="#FF9500" />
              <View style={styles.alertContent}>
                <Text style={styles.alertTitle}>On-Time Delivery Below Target</Text>
                <Text style={styles.alertDescription}>
                  Current rate (89.2%) is below target (95%). Consider route optimization.
                </Text>
              </View>
            </View>
            <View style={styles.alertCard}>
              <Ionicons name="information-circle" size={20} color="#007AFF" />
              <View style={styles.alertContent}>
                <Text style={styles.alertTitle}>Route Optimization Opportunity</Text>
                <Text style={styles.alertDescription}>
                  Rural Extended route shows low efficiency. Review for potential improvements.
                </Text>
              </View>
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );

  const renderDrivers = () => (
    <ScrollView style={styles.driversContainer}>
      <View style={styles.driversHeader}>
        <Text style={styles.sectionTitle}>Driver Performance Rankings</Text>
        <Text style={styles.driversSubtitle}>Top performers this {timeRange}</Text>
      </View>

      {driverPerformance.map((driver) => (
        <View key={driver.driverId} style={styles.driverCard}>
          <View style={styles.driverHeader}>
            <View style={styles.driverInfo}>
              <View style={styles.driverNameRow}>
                <View style={[styles.rankBadge, { backgroundColor: getRankColor(driver.rank) }]}>
                  <Text style={styles.rankText}>#{driver.rank}</Text>
                </View>
                <Text style={styles.driverName}>{driver.driverName}</Text>
              </View>
              <Text style={styles.driverId}>{driver.driverId}</Text>
            </View>
            <View style={styles.driverRevenue}>
              <Text style={styles.revenueValue}>${driver.revenue.toLocaleString()}</Text>
              <Text style={styles.revenueLabel}>Revenue</Text>
            </View>
          </View>

          <View style={styles.driverMetrics}>
            <View style={styles.driverMetric}>
              <Text style={styles.driverMetricValue}>{driver.deliveries}</Text>
              <Text style={styles.driverMetricLabel}>Deliveries</Text>
            </View>
            <View style={styles.driverMetric}>
              <Text style={[
                styles.driverMetricValue,
                { color: driver.onTimeRate >= 90 ? '#34C759' : driver.onTimeRate >= 85 ? '#FF9500' : '#FF3B30' }
              ]}>
                {driver.onTimeRate}%
              </Text>
              <Text style={styles.driverMetricLabel}>On-Time</Text>
            </View>
            <View style={styles.driverMetric}>
              <Text style={styles.driverMetricValue}>{driver.customerRating}</Text>
              <Text style={styles.driverMetricLabel}>Rating</Text>
            </View>
            <View style={styles.driverMetric}>
              <Text style={[
                styles.driverMetricValue,
                { color: driver.efficiency >= 90 ? '#34C759' : driver.efficiency >= 85 ? '#FF9500' : '#FF3B30' }
              ]}>
                {driver.efficiency}%
              </Text>
              <Text style={styles.driverMetricLabel}>Efficiency</Text>
            </View>
          </View>

          <View style={styles.performanceBar}>
            <View 
              style={[
                styles.performanceBarFill,
                { 
                  width: `${driver.efficiency}%`,
                  backgroundColor: driver.efficiency >= 90 ? '#34C759' : driver.efficiency >= 85 ? '#FF9500' : '#FF3B30'
                }
              ]}
            />
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const renderRoutes = () => (
    <ScrollView style={styles.routesContainer}>
      <View style={styles.routesHeader}>
        <Text style={styles.sectionTitle}>Route Performance Analysis</Text>
        <Text style={styles.routesSubtitle}>Efficiency metrics by route</Text>
      </View>

      {routePerformance.map((route) => (
        <View key={route.routeId} style={styles.routeCard}>
          <View style={styles.routeHeader}>
            <View style={styles.routeInfo}>
              <Text style={styles.routeName}>{route.routeName}</Text>
              <Text style={styles.routeId}>{route.routeId}</Text>
            </View>
            <View style={styles.routeEfficiency}>
              <View style={[
                styles.efficiencyBadge,
                { backgroundColor: getEfficiencyColor(route.efficiency) }
              ]}>
                <Text style={styles.efficiencyText}>{route.efficiency.toUpperCase()}</Text>
              </View>
            </View>
          </View>

          <View style={styles.routeMetrics}>
            <View style={styles.routeMetric}>
              <Text style={styles.routeMetricValue}>{route.deliveries}</Text>
              <Text style={styles.routeMetricLabel}>Deliveries</Text>
            </View>
            <View style={styles.routeMetric}>
              <Text style={styles.routeMetricValue}>{route.avgDeliveryTime}m</Text>
              <Text style={styles.routeMetricLabel}>Avg Time</Text>
            </View>
            <View style={styles.routeMetric}>
              <Text style={[
                styles.routeMetricValue,
                { color: route.onTimeRate >= 90 ? '#34C759' : route.onTimeRate >= 80 ? '#FF9500' : '#FF3B30' }
              ]}>
                {route.onTimeRate}%
              </Text>
              <Text style={styles.routeMetricLabel}>On-Time</Text>
            </View>
            <View style={styles.routeMetric}>
              <Text style={styles.routeMetricValue}>${route.costPerDelivery}</Text>
              <Text style={styles.routeMetricLabel}>Cost/Delivery</Text>
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const renderTrends = () => (
    <ScrollView style={styles.trendsContainer}>
      <View style={styles.trendsHeader}>
        <Text style={styles.sectionTitle}>KPI Trends & Targets</Text>
        <Text style={styles.trendsSubtitle}>Performance vs targets</Text>
      </View>

      {kpiTrends.map((kpi, index) => (
        <View key={index} style={styles.kpiCard}>
          <View style={styles.kpiHeader}>
            <Text style={styles.kpiMetric}>{kpi.metric}</Text>
            <View style={styles.kpiTrend}>
              <Ionicons 
                name={getTrendIcon(kpi.trend) as any} 
                size={16} 
                color={getTrendColor(kpi.trend)} 
              />
              <Text style={[styles.trendText, { color: getTrendColor(kpi.trend) }]}>
                {kpi.change > 0 ? '+' : ''}{kpi.change}%
              </Text>
            </View>
          </View>

          <View style={styles.kpiValues}>
            <View style={styles.kpiValue}>
              <Text style={styles.kpiValueNumber}>{kpi.current}%</Text>
              <Text style={styles.kpiValueLabel}>Current</Text>
            </View>
            <View style={styles.kpiValue}>
              <Text style={styles.kpiValueNumber}>{kpi.previous}%</Text>
              <Text style={styles.kpiValueLabel}>Previous</Text>
            </View>
            <View style={styles.kpiValue}>
              <Text style={styles.kpiValueNumber}>{kpi.target}%</Text>
              <Text style={styles.kpiValueLabel}>Target</Text>
            </View>
          </View>

          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill,
                  { 
                    width: `${(kpi.current / kpi.target) * 100}%`,
                    backgroundColor: kpi.current >= kpi.target ? '#34C759' : '#FF9500'
                  }
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {((kpi.current / kpi.target) * 100).toFixed(1)}% of target
            </Text>
          </View>
        </View>
      ))}

      <View style={styles.improvementSection}>
        <Text style={styles.sectionTitle}>Improvement Recommendations</Text>
        <View style={styles.recommendationCard}>
          <Ionicons name="bulb" size={20} color="#FF9500" />
          <View style={styles.recommendationContent}>
            <Text style={styles.recommendationTitle}>Optimize Route Scheduling</Text>
            <Text style={styles.recommendationDescription}>
              Implement dynamic routing to improve on-time delivery rates by 5-8%
            </Text>
          </View>
        </View>
        <View style={styles.recommendationCard}>
          <Ionicons name="people" size={20} color="#007AFF" />
          <View style={styles.recommendationContent}>
            <Text style={styles.recommendationTitle}>Driver Training Program</Text>
            <Text style={styles.recommendationDescription}>
              Focus on customer service training to boost satisfaction scores
            </Text>
          </View>
        </View>
        <View style={styles.recommendationCard}>
          <Ionicons name="analytics" size={20} color="#34C759" />
          <View style={styles.recommendationContent}>
            <Text style={styles.recommendationTitle}>Performance Incentives</Text>
            <Text style={styles.recommendationDescription}>
              Implement performance-based bonuses to increase driver efficiency
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Performance Analytics</Text>
        <View style={styles.timeRangeSelector}>
          {['week', 'month', 'quarter', 'year'].map((range) => (
            <TouchableOpacity
              key={range}
              style={[
                styles.timeRangeButton,
                timeRange === range && styles.timeRangeButtonActive
              ]}
              onPress={() => setTimeRange(range as any)}
            >
              <Text style={[
                styles.timeRangeButtonText,
                { color: timeRange === range ? '#FFFFFF' : theme.colors.text.primary }
              ]}>
                {range.charAt(0).toUpperCase() + range.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.tabContainer}>
        {[
          { key: 'overview', label: 'Overview', icon: 'pie-chart' },
          { key: 'drivers', label: 'Drivers', icon: 'people' },
          { key: 'routes', label: 'Routes', icon: 'map' },
          { key: 'trends', label: 'Trends', icon: 'trending-up' }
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

      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'drivers' && renderDrivers()}
      {activeTab === 'routes' && renderRoutes()}
      {activeTab === 'trends' && renderTrends()}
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
  timeRangeSelector: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.primary,
    borderRadius: 8,
    padding: 2,
  },
  timeRangeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  timeRangeButtonActive: {
    backgroundColor: theme.colors.accent,
  },
  timeRangeButtonText: {
    fontSize: 12,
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
    fontSize: 12,
    fontWeight: '600',
  },
  overviewContainer: {
    flex: 1,
    padding: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  metricCard: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 8,
  },
  metricLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginTop: 4,
  },
  secondaryMetrics: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  secondaryMetricCard: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  secondaryMetricValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  secondaryMetricLabel: {
    fontSize: 10,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginTop: 4,
  },
  summarySection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  summaryCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  summaryText: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.text.primary,
    lineHeight: 20,
  },
  alertsSection: {
    marginBottom: 24,
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 12,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  alertDescription: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    lineHeight: 16,
  },
  driversContainer: {
    flex: 1,
    padding: 16,
  },
  driversHeader: {
    marginBottom: 24,
  },
  driversSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  driverCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  driverHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  driverInfo: {
    flex: 1,
  },
  driverNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  rankBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  rankText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  driverName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  driverId: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  driverRevenue: {
    alignItems: 'flex-end',
  },
  revenueValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  revenueLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  driverMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  driverMetric: {
    alignItems: 'center',
  },
  driverMetricValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  driverMetricLabel: {
    fontSize: 10,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  performanceBar: {
    height: 4,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 2,
    overflow: 'hidden',
  },
  performanceBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  routesContainer: {
    flex: 1,
    padding: 16,
  },
  routesHeader: {
    marginBottom: 24,
  },
  routesSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  routeCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  routeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  routeInfo: {
    flex: 1,
  },
  routeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  routeId: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  routeEfficiency: {
    alignItems: 'flex-end',
  },
  efficiencyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  efficiencyText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  routeMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  routeMetric: {
    alignItems: 'center',
  },
  routeMetricValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  routeMetricLabel: {
    fontSize: 10,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  trendsContainer: {
    flex: 1,
    padding: 16,
  },
  trendsHeader: {
    marginBottom: 24,
  },
  trendsSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  kpiCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  kpiHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  kpiMetric: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    flex: 1,
  },
  kpiTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trendText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  kpiValues: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  kpiValue: {
    alignItems: 'center',
  },
  kpiValueNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  kpiValueLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  progressContainer: {
    gap: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  improvementSection: {
    marginTop: 24,
  },
  recommendationCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 12,
  },
  recommendationContent: {
    flex: 1,
  },
  recommendationTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  recommendationDescription: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    lineHeight: 16,
  },
});
