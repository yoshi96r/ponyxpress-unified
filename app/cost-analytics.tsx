import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

const { width } = Dimensions.get('window');

interface CostMetrics {
  totalOperatingCost: number;
  costPerDelivery: number;
  costPerMile: number;
  fuelCosts: number;
  laborCosts: number;
  vehicleCosts: number;
  insuranceCosts: number;
  maintenanceCosts: number;
  overheadCosts: number;
}

interface CostTrend {
  period: string;
  totalCost: number;
  deliveries: number;
  costPerDelivery: number;
  efficiency: number;
}

interface CostBreakdown {
  category: string;
  amount: number;
  percentage: number;
  trend: 'up' | 'down' | 'stable';
  trendValue: number;
}

interface RouteAnalytics {
  routeId: string;
  routeName: string;
  totalCost: number;
  deliveries: number;
  miles: number;
  costPerDelivery: number;
  costPerMile: number;
  efficiency: 'high' | 'medium' | 'low';
}

export default function CostAnalytics() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [metrics, setMetrics] = useState<CostMetrics | null>(null);
  const [trends, setTrends] = useState<CostTrend[]>([]);
  const [breakdown, setBreakdown] = useState<CostBreakdown[]>([]);
  const [routeAnalytics, setRouteAnalytics] = useState<RouteAnalytics[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'trends' | 'breakdown' | 'routes'>('overview');
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter' | 'year'>('month');

  useEffect(() => {
    loadUserData();
    loadMetrics();
    loadTrends();
    loadBreakdown();
    loadRouteAnalytics();
  }, [timeRange]);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadMetrics = async () => {
    // Mock cost metrics data
    const mockMetrics: CostMetrics = {
      totalOperatingCost: 45750.00,
      costPerDelivery: 12.85,
      costPerMile: 2.45,
      fuelCosts: 12500.00,
      laborCosts: 18750.00,
      vehicleCosts: 8500.00,
      insuranceCosts: 3200.00,
      maintenanceCosts: 2100.00,
      overheadCosts: 700.00
    };
    setMetrics(mockMetrics);
  };

  const loadTrends = async () => {
    // Mock trend data
    const mockTrends: CostTrend[] = [
      {
        period: 'Week 1',
        totalCost: 11250.00,
        deliveries: 875,
        costPerDelivery: 12.86,
        efficiency: 87.5
      },
      {
        period: 'Week 2',
        totalCost: 10890.00,
        deliveries: 920,
        costPerDelivery: 11.84,
        efficiency: 91.2
      },
      {
        period: 'Week 3',
        totalCost: 11650.00,
        deliveries: 890,
        costPerDelivery: 13.09,
        efficiency: 85.8
      },
      {
        period: 'Week 4',
        totalCost: 11960.00,
        deliveries: 875,
        costPerDelivery: 13.67,
        efficiency: 83.4
      }
    ];
    setTrends(mockTrends);
  };

  const loadBreakdown = async () => {
    // Mock breakdown data
    const mockBreakdown: CostBreakdown[] = [
      {
        category: 'Labor Costs',
        amount: 18750.00,
        percentage: 41.0,
        trend: 'up',
        trendValue: 5.2
      },
      {
        category: 'Fuel Costs',
        amount: 12500.00,
        percentage: 27.3,
        trend: 'down',
        trendValue: -3.1
      },
      {
        category: 'Vehicle Costs',
        amount: 8500.00,
        percentage: 18.6,
        trend: 'stable',
        trendValue: 0.8
      },
      {
        category: 'Insurance',
        amount: 3200.00,
        percentage: 7.0,
        trend: 'stable',
        trendValue: 0.2
      },
      {
        category: 'Maintenance',
        amount: 2100.00,
        percentage: 4.6,
        trend: 'up',
        trendValue: 12.5
      },
      {
        category: 'Overhead',
        amount: 700.00,
        percentage: 1.5,
        trend: 'down',
        trendValue: -2.8
      }
    ];
    setBreakdown(mockBreakdown);
  };

  const loadRouteAnalytics = async () => {
    // Mock route analytics data
    const mockRouteAnalytics: RouteAnalytics[] = [
      {
        routeId: 'RT-001',
        routeName: 'Downtown Express',
        totalCost: 8750.00,
        deliveries: 650,
        miles: 1250,
        costPerDelivery: 13.46,
        costPerMile: 7.00,
        efficiency: 'high'
      },
      {
        routeId: 'RT-002',
        routeName: 'Suburban Standard',
        totalCost: 12500.00,
        deliveries: 890,
        miles: 2100,
        costPerDelivery: 14.04,
        costPerMile: 5.95,
        efficiency: 'medium'
      },
      {
        routeId: 'RT-003',
        routeName: 'Rural Extended',
        totalCost: 15200.00,
        deliveries: 420,
        miles: 3200,
        costPerDelivery: 36.19,
        costPerMile: 4.75,
        efficiency: 'low'
      },
      {
        routeId: 'RT-004',
        routeName: 'City Center',
        totalCost: 9300.00,
        deliveries: 780,
        miles: 980,
        costPerDelivery: 11.92,
        costPerMile: 9.49,
        efficiency: 'high'
      }
    ];
    setRouteAnalytics(mockRouteAnalytics);
  };

  if (!permissionService.hasPermission('cost_analytics')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="analytics" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Cost Analytics Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires cost analytics permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return '#FF3B30';
      case 'down': return '#34C759';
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

  const renderOverview = () => (
    <ScrollView style={styles.overviewContainer}>
      {metrics && (
        <>
          <View style={styles.metricsGrid}>
            <View style={styles.metricCard}>
              <Ionicons name="cash" size={24} color="#007AFF" />
              <Text style={styles.metricValue}>${metrics.totalOperatingCost.toLocaleString()}</Text>
              <Text style={styles.metricLabel}>Total Operating Cost</Text>
            </View>
            <View style={styles.metricCard}>
              <Ionicons name="cube" size={24} color="#34C759" />
              <Text style={styles.metricValue}>${metrics.costPerDelivery.toFixed(2)}</Text>
              <Text style={styles.metricLabel}>Cost per Delivery</Text>
            </View>
            <View style={styles.metricCard}>
              <Ionicons name="speedometer" size={24} color="#FF9500" />
              <Text style={styles.metricValue}>${metrics.costPerMile.toFixed(2)}</Text>
              <Text style={styles.metricLabel}>Cost per Mile</Text>
            </View>
          </View>

          <View style={styles.costCategoriesSection}>
            <Text style={styles.sectionTitle}>Cost Categories</Text>
            <View style={styles.categoriesGrid}>
              <View style={styles.categoryCard}>
                <Ionicons name="people" size={20} color="#007AFF" />
                <Text style={styles.categoryValue}>${metrics.laborCosts.toLocaleString()}</Text>
                <Text style={styles.categoryLabel}>Labor</Text>
              </View>
              <View style={styles.categoryCard}>
                <Ionicons name="car" size={20} color="#FF3B30" />
                <Text style={styles.categoryValue}>${metrics.fuelCosts.toLocaleString()}</Text>
                <Text style={styles.categoryLabel}>Fuel</Text>
              </View>
              <View style={styles.categoryCard}>
                <Ionicons name="car-sport" size={20} color="#8E8E93" />
                <Text style={styles.categoryValue}>${metrics.vehicleCosts.toLocaleString()}</Text>
                <Text style={styles.categoryLabel}>Vehicle</Text>
              </View>
              <View style={styles.categoryCard}>
                <Ionicons name="shield" size={20} color="#34C759" />
                <Text style={styles.categoryValue}>${metrics.insuranceCosts.toLocaleString()}</Text>
                <Text style={styles.categoryLabel}>Insurance</Text>
              </View>
              <View style={styles.categoryCard}>
                <Ionicons name="build" size={20} color="#FF9500" />
                <Text style={styles.categoryValue}>${metrics.maintenanceCosts.toLocaleString()}</Text>
                <Text style={styles.categoryLabel}>Maintenance</Text>
              </View>
              <View style={styles.categoryCard}>
                <Ionicons name="business" size={20} color="#5856D6" />
                <Text style={styles.categoryValue}>${metrics.overheadCosts.toLocaleString()}</Text>
                <Text style={styles.categoryLabel}>Overhead</Text>
              </View>
            </View>
          </View>

          <View style={styles.quickInsightsSection}>
            <Text style={styles.sectionTitle}>Quick Insights</Text>
            <View style={styles.insightCard}>
              <Ionicons name="trending-up" size={20} color="#34C759" />
              <Text style={styles.insightText}>
                Fuel costs decreased by 3.1% this month, saving $485 compared to last month
              </Text>
            </View>
            <View style={styles.insightCard}>
              <Ionicons name="warning" size={20} color="#FF9500" />
              <Text style={styles.insightText}>
                Maintenance costs increased by 12.5% - consider reviewing vehicle maintenance schedules
              </Text>
            </View>
            <View style={styles.insightCard}>
              <Ionicons name="checkmark-circle" size={20} color="#007AFF" />
              <Text style={styles.insightText}>
                Cost per delivery is within target range of $12-15 for efficient operations
              </Text>
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );

  const renderTrends = () => (
    <ScrollView style={styles.trendsContainer}>
      <View style={styles.trendsChart}>
        <Text style={styles.chartTitle}>Cost Trends Over Time</Text>
        <View style={styles.chartContainer}>
          {trends.map((trend, index) => (
            <View key={index} style={styles.trendBar}>
              <View style={styles.trendBarContainer}>
                <View 
                  style={[
                    styles.trendBarFill,
                    { 
                      height: `${(trend.costPerDelivery / 15) * 100}%`,
                      backgroundColor: trend.costPerDelivery > 13 ? '#FF3B30' : '#34C759'
                    }
                  ]}
                />
              </View>
              <Text style={styles.trendLabel}>{trend.period}</Text>
              <Text style={styles.trendValue}>${trend.costPerDelivery.toFixed(2)}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.trendDetailsSection}>
        <Text style={styles.sectionTitle}>Detailed Trends</Text>
        {trends.map((trend, index) => (
          <View key={index} style={styles.trendDetailCard}>
            <View style={styles.trendDetailHeader}>
              <Text style={styles.trendDetailPeriod}>{trend.period}</Text>
              <Text style={styles.trendDetailCost}>${trend.totalCost.toLocaleString()}</Text>
            </View>
            <View style={styles.trendDetailStats}>
              <View style={styles.trendStat}>
                <Text style={styles.trendStatLabel}>Deliveries</Text>
                <Text style={styles.trendStatValue}>{trend.deliveries}</Text>
              </View>
              <View style={styles.trendStat}>
                <Text style={styles.trendStatLabel}>Cost/Delivery</Text>
                <Text style={styles.trendStatValue}>${trend.costPerDelivery.toFixed(2)}</Text>
              </View>
              <View style={styles.trendStat}>
                <Text style={styles.trendStatLabel}>Efficiency</Text>
                <Text style={[
                  styles.trendStatValue,
                  { color: trend.efficiency > 85 ? '#34C759' : trend.efficiency > 80 ? '#FF9500' : '#FF3B30' }
                ]}>
                  {trend.efficiency}%
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const renderBreakdown = () => (
    <ScrollView style={styles.breakdownContainer}>
      <View style={styles.breakdownChart}>
        <Text style={styles.chartTitle}>Cost Breakdown by Category</Text>
        <View style={styles.pieChartContainer}>
          {breakdown.map((item, index) => (
            <View key={index} style={styles.breakdownItem}>
              <View style={styles.breakdownItemHeader}>
                <View style={styles.breakdownItemInfo}>
                  <Text style={styles.breakdownCategory}>{item.category}</Text>
                  <Text style={styles.breakdownPercentage}>{item.percentage}%</Text>
                </View>
                <View style={styles.breakdownTrend}>
                  <Ionicons 
                    name={getTrendIcon(item.trend) as any} 
                    size={16} 
                    color={getTrendColor(item.trend)} 
                  />
                  <Text style={[styles.trendText, { color: getTrendColor(item.trend) }]}>
                    {item.trend === 'up' ? '+' : item.trend === 'down' ? '-' : ''}{Math.abs(item.trendValue)}%
                  </Text>
                </View>
              </View>
              <View style={styles.breakdownAmount}>
                <Text style={styles.breakdownValue}>${item.amount.toLocaleString()}</Text>
              </View>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill,
                    { 
                      width: `${item.percentage}%`,
                      backgroundColor: index % 2 === 0 ? '#007AFF' : '#34C759'
                    }
                  ]}
                />
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.optimizationSection}>
        <Text style={styles.sectionTitle}>Cost Optimization Opportunities</Text>
        <View style={styles.optimizationCard}>
          <Ionicons name="bulb" size={20} color="#FF9500" />
          <View style={styles.optimizationContent}>
            <Text style={styles.optimizationTitle}>Reduce Fuel Costs</Text>
            <Text style={styles.optimizationDescription}>
              Implement route optimization to reduce fuel consumption by an estimated 8-12%
            </Text>
            <Text style={styles.optimizationSavings}>Potential savings: $1,000-1,500/month</Text>
          </View>
        </View>
        <View style={styles.optimizationCard}>
          <Ionicons name="people" size={20} color="#007AFF" />
          <View style={styles.optimizationContent}>
            <Text style={styles.optimizationTitle}>Optimize Labor Scheduling</Text>
            <Text style={styles.optimizationDescription}>
              Adjust driver schedules based on delivery volume patterns to reduce overtime costs
            </Text>
            <Text style={styles.optimizationSavings}>Potential savings: $800-1,200/month</Text>
          </View>
        </View>
        <View style={styles.optimizationCard}>
          <Ionicons name="build" size={20} color="#34C759" />
          <View style={styles.optimizationContent}>
            <Text style={styles.optimizationTitle}>Preventive Maintenance</Text>
            <Text style={styles.optimizationDescription}>
              Increase preventive maintenance frequency to reduce emergency repair costs
            </Text>
            <Text style={styles.optimizationSavings}>Potential savings: $300-500/month</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  const renderRoutes = () => (
    <ScrollView style={styles.routesContainer}>
      <View style={styles.routesHeader}>
        <Text style={styles.sectionTitle}>Route Cost Analysis</Text>
        <Text style={styles.routesSubtitle}>Compare cost efficiency across different routes</Text>
      </View>

      {routeAnalytics.map((route) => (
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

          <View style={styles.routeStats}>
            <View style={styles.routeStat}>
              <Text style={styles.routeStatValue}>${route.totalCost.toLocaleString()}</Text>
              <Text style={styles.routeStatLabel}>Total Cost</Text>
            </View>
            <View style={styles.routeStat}>
              <Text style={styles.routeStatValue}>{route.deliveries}</Text>
              <Text style={styles.routeStatLabel}>Deliveries</Text>
            </View>
            <View style={styles.routeStat}>
              <Text style={styles.routeStatValue}>{route.miles}</Text>
              <Text style={styles.routeStatLabel}>Miles</Text>
            </View>
          </View>

          <View style={styles.routeMetrics}>
            <View style={styles.routeMetric}>
              <Text style={styles.routeMetricLabel}>Cost per Delivery</Text>
              <Text style={styles.routeMetricValue}>${route.costPerDelivery.toFixed(2)}</Text>
            </View>
            <View style={styles.routeMetric}>
              <Text style={styles.routeMetricLabel}>Cost per Mile</Text>
              <Text style={styles.routeMetricValue}>${route.costPerMile.toFixed(2)}</Text>
            </View>
          </View>
        </View>
      ))}

      <View style={styles.routeInsightsSection}>
        <Text style={styles.sectionTitle}>Route Insights</Text>
        <View style={styles.insightCard}>
          <Ionicons name="trophy" size={20} color="#34C759" />
          <Text style={styles.insightText}>
            City Center route has the lowest cost per delivery at $11.92
          </Text>
        </View>
        <View style={styles.insightCard}>
          <Ionicons name="warning" size={20} color="#FF3B30" />
          <Text style={styles.insightText}>
            Rural Extended route has high cost per delivery ($36.19) - consider consolidation
          </Text>
        </View>
        <View style={styles.insightCard}>
          <Ionicons name="analytics" size={20} color="#007AFF" />
          <Text style={styles.insightText}>
            Downtown Express shows best balance of cost efficiency and delivery volume
          </Text>
        </View>
      </View>
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Cost Analytics</Text>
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
          { key: 'trends', label: 'Trends', icon: 'trending-up' },
          { key: 'breakdown', label: 'Breakdown', icon: 'analytics' },
          { key: 'routes', label: 'Routes', icon: 'map' }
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
      {activeTab === 'trends' && renderTrends()}
      {activeTab === 'breakdown' && renderBreakdown()}
      {activeTab === 'routes' && renderRoutes()}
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
    fontSize: 18,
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
  costCategoriesSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryCard: {
    width: (width - 56) / 3,
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  categoryValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 8,
  },
  categoryLabel: {
    fontSize: 10,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginTop: 4,
  },
  quickInsightsSection: {
    marginBottom: 24,
  },
  insightCard: {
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
  insightText: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.text.primary,
    lineHeight: 20,
  },
  trendsContainer: {
    flex: 1,
    padding: 16,
  },
  trendsChart: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
  },
  trendBar: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  trendBarContainer: {
    height: 80,
    width: 20,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 4,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  trendBarFill: {
    width: '100%',
    borderRadius: 4,
  },
  trendLabel: {
    fontSize: 10,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
  trendValue: {
    fontSize: 10,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 2,
  },
  trendDetailsSection: {
    marginBottom: 24,
  },
  trendDetailCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  trendDetailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  trendDetailPeriod: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  trendDetailCost: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  trendDetailStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  trendStat: {
    alignItems: 'center',
  },
  trendStatLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  trendStatValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 4,
  },
  breakdownContainer: {
    flex: 1,
    padding: 16,
  },
  breakdownChart: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  pieChartContainer: {
    gap: 12,
  },
  breakdownItem: {
    marginBottom: 16,
  },
  breakdownItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  breakdownItemInfo: {
    flex: 1,
  },
  breakdownCategory: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  breakdownPercentage: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  breakdownTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trendText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  breakdownAmount: {
    marginBottom: 8,
  },
  breakdownValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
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
  optimizationSection: {
    marginBottom: 24,
  },
  optimizationCard: {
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
  optimizationContent: {
    flex: 1,
  },
  optimizationTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  optimizationDescription: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    lineHeight: 16,
    marginBottom: 4,
  },
  optimizationSavings: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#34C759',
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
  routeStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  routeStat: {
    alignItems: 'center',
  },
  routeStatValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  routeStatLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  routeMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  routeMetric: {
    alignItems: 'center',
  },
  routeMetricLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  routeMetricValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 4,
  },
  routeInsightsSection: {
    marginTop: 24,
  },
});
