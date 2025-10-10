import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface PerformanceMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  trendValue: number;
  icon: string;
  color: string;
  target?: number;
}

interface DailyPerformance {
  date: string;
  deliveries: number;
  onTime: number;
  efficiency: number;
  customerRating: number;
}

export default function BasicPerformance() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [dailyData, setDailyData] = useState<DailyPerformance[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week' | 'month'>('today');

  useEffect(() => {
    loadUserData();
    loadPerformanceData();
  }, [selectedPeriod]);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadPerformanceData = async () => {
    // Mock performance metrics
    const mockMetrics: PerformanceMetric[] = [
      {
        id: 'deliveries',
        name: 'Total Deliveries',
        value: selectedPeriod === 'today' ? 24 : selectedPeriod === 'week' ? 168 : 720,
        unit: 'deliveries',
        trend: 'up',
        trendValue: 12,
        icon: 'cube',
        color: '#007AFF',
        target: selectedPeriod === 'today' ? 30 : selectedPeriod === 'week' ? 200 : 800
      },
      {
        id: 'ontime',
        name: 'On-Time Rate',
        value: 94.5,
        unit: '%',
        trend: 'up',
        trendValue: 2.3,
        icon: 'time',
        color: '#34C759',
        target: 95
      },
      {
        id: 'efficiency',
        name: 'Route Efficiency',
        value: 87.2,
        unit: '%',
        trend: 'stable',
        trendValue: 0.5,
        icon: 'map',
        color: '#FF9500',
        target: 90
      },
      {
        id: 'rating',
        name: 'Customer Rating',
        value: 4.7,
        unit: '/5',
        trend: 'up',
        trendValue: 0.2,
        icon: 'star',
        color: '#FF3B30',
        target: 4.8
      },
      {
        id: 'fuel',
        name: 'Fuel Efficiency',
        value: 28.5,
        unit: 'mpg',
        trend: 'down',
        trendValue: -1.2,
        icon: 'car',
        color: '#5856D6',
        target: 30
      },
      {
        id: 'cost',
        name: 'Cost per Delivery',
        value: 8.45,
        unit: '$',
        trend: 'down',
        trendValue: -0.35,
        icon: 'cash',
        color: '#AF52DE',
        target: 8.0
      }
    ];

    const mockDailyData: DailyPerformance[] = [
      { date: '2024-01-15', deliveries: 24, onTime: 95, efficiency: 88, customerRating: 4.8 },
      { date: '2024-01-14', deliveries: 22, onTime: 93, efficiency: 86, customerRating: 4.6 },
      { date: '2024-01-13', deliveries: 26, onTime: 96, efficiency: 89, customerRating: 4.7 },
      { date: '2024-01-12', deliveries: 20, onTime: 92, efficiency: 85, customerRating: 4.5 },
      { date: '2024-01-11', deliveries: 25, onTime: 94, efficiency: 87, customerRating: 4.9 },
      { date: '2024-01-10', deliveries: 23, onTime: 91, efficiency: 84, customerRating: 4.4 },
      { date: '2024-01-09', deliveries: 27, onTime: 97, efficiency: 90, customerRating: 4.8 }
    ];

    setMetrics(mockMetrics);
    setDailyData(mockDailyData);
  };

  if (!permissionService.hasPermission('basic_performance')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="bar-chart" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Performance Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires performance viewing permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return 'trending-up';
      case 'down': return 'trending-down';
      case 'stable': return 'remove';
      default: return 'remove';
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return '#34C759';
      case 'down': return '#FF3B30';
      case 'stable': return '#8E8E93';
      default: return '#8E8E93';
    }
  };

  const getProgressPercentage = (value: number, target?: number) => {
    if (!target) return 0;
    return Math.min((value / target) * 100, 100);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Performance Overview</Text>
        <Text style={styles.headerSubtitle}>Track your key performance metrics</Text>
      </View>

      <View style={styles.periodSelector}>
        {[
          { key: 'today', label: 'Today' },
          { key: 'week', label: 'This Week' },
          { key: 'month', label: 'This Month' }
        ].map((period) => (
          <TouchableOpacity
            key={period.key}
            style={[
              styles.periodButton,
              selectedPeriod === period.key && styles.periodButtonActive
            ]}
            onPress={() => setSelectedPeriod(period.key as any)}
          >
            <Text style={[
              styles.periodButtonText,
              { color: selectedPeriod === period.key ? '#FFFFFF' : theme.colors.text.primary }
            ]}>
              {period.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.metricsGrid}>
          {metrics.map((metric) => (
            <View key={metric.id} style={styles.metricCard}>
              <View style={styles.metricHeader}>
                <View style={[styles.metricIcon, { backgroundColor: metric.color }]}>
                  <Ionicons name={metric.icon as any} size={20} color="#FFFFFF" />
                </View>
                <View style={styles.metricTrend}>
                  <Ionicons 
                    name={getTrendIcon(metric.trend) as any} 
                    size={16} 
                    color={getTrendColor(metric.trend)} 
                  />
                  <Text style={[styles.trendText, { color: getTrendColor(metric.trend) }]}>
                    {metric.trend === 'up' ? '+' : metric.trend === 'down' ? '-' : ''}
                    {Math.abs(metric.trendValue)}{metric.unit === '%' ? '%' : ''}
                  </Text>
                </View>
              </View>
              
              <Text style={styles.metricName}>{metric.name}</Text>
              <Text style={styles.metricValue}>
                {metric.value}{metric.unit}
              </Text>
              
              {metric.target && (
                <View style={styles.progressContainer}>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progressFill,
                        { 
                          width: `${getProgressPercentage(metric.value, metric.target)}%`,
                          backgroundColor: metric.color
                        }
                      ]}
                    />
                  </View>
                  <Text style={styles.targetText}>
                    Target: {metric.target}{metric.unit}
                  </Text>
                </View>
              )}
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Performance</Text>
          <View style={styles.dailyDataContainer}>
            {dailyData.slice(0, 5).map((day, index) => (
              <View key={day.date} style={styles.dailyDataRow}>
                <View style={styles.dailyDataDate}>
                  <Text style={styles.dailyDateText}>
                    {new Date(day.date).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </Text>
                </View>
                <View style={styles.dailyDataMetrics}>
                  <View style={styles.dailyMetric}>
                    <Text style={styles.dailyMetricValue}>{day.deliveries}</Text>
                    <Text style={styles.dailyMetricLabel}>Deliveries</Text>
                  </View>
                  <View style={styles.dailyMetric}>
                    <Text style={styles.dailyMetricValue}>{day.onTime}%</Text>
                    <Text style={styles.dailyMetricLabel}>On-Time</Text>
                  </View>
                  <View style={styles.dailyMetric}>
                    <Text style={styles.dailyMetricValue}>{day.efficiency}%</Text>
                    <Text style={styles.dailyMetricLabel}>Efficiency</Text>
                  </View>
                  <View style={styles.dailyMetric}>
                    <Text style={styles.dailyMetricValue}>{day.customerRating}</Text>
                    <Text style={styles.dailyMetricLabel}>Rating</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsContainer}>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="analytics" size={24} color="#007AFF" />
              <Text style={styles.actionButtonText}>Detailed Analytics</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="document-text" size={24} color="#34C759" />
              <Text style={styles.actionButtonText}>Generate Report</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="settings" size={24} color="#FF9500" />
              <Text style={styles.actionButtonText}>Performance Settings</Text>
            </TouchableOpacity>
          </View>
        </View>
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
  periodSelector: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginHorizontal: 4,
    borderRadius: 8,
    backgroundColor: theme.colors.background.primary,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  periodButtonActive: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  metricCard: {
    width: '48%',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  metricIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trendText: {
    fontSize: 12,
    fontWeight: '600',
  },
  metricName: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  progressContainer: {
    marginTop: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  targetText: {
    fontSize: 10,
    color: theme.colors.text.secondary,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  dailyDataContainer: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  dailyDataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  dailyDataDate: {
    width: 60,
  },
  dailyDateText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.secondary,
  },
  dailyDataMetrics: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  dailyMetric: {
    alignItems: 'center',
  },
  dailyMetricValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  dailyMetricLabel: {
    fontSize: 10,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: 8,
    textAlign: 'center',
  },
});
