import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Modal,
  FlatList,
  Switch,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme, useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';
import AsyncStorage from "@react-native-async-storage/async-storage";

const { width } = Dimensions.get("window");

interface AnalyticsData {
  deliveryPerformance: {
    onTimeRate: number;
    averageDeliveryTime: number;
    customerSatisfaction: number;
    packagesPerHour: number;
    totalDeliveries: number;
    failedDeliveries: number;
    averageRating: number;
    repeatCustomers: number;
  };
  fuelEfficiency: {
    mpg: number;
    fuelCost: number;
    co2Emissions: number;
    trend: "up" | "down" | "stable";
    totalMiles: number;
    fuelSavings: number;
    carbonOffset: number;
  };
  routeOptimization: {
    milesReduced: number;
    timeReduced: number;
    costSavings: number;
    efficiency: number;
    optimizedRoutes: number;
    averageStops: number;
  };
  safetyMetrics: {
    safetyScore: number;
    incidents: number;
    trainingCompliance: number;
    violations: number;
    accidentFreedays: number;
    safetyTrainingHours: number;
  };
  financialMetrics: {
    revenue: number;
    profit: number;
    costPerDelivery: number;
    revenueGrowth: number;
    profitMargin: number;
    operatingCosts: number;
  };
  driverMetrics: {
    totalDrivers: number;
    activeDrivers: number;
    averageRating: number;
    productivityScore: number;
    retentionRate: number;
    trainingCompletion: number;
  };
  customerMetrics: {
    totalCustomers: number;
    activeCustomers: number;
    customerRetention: number;
    averageOrderValue: number;
    customerLifetimeValue: number;
    churnRate: number;
  };
}

interface PredictiveInsight {
  id: string;
  type: 'demand' | 'cost' | 'efficiency' | 'risk';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  confidence: number;
  timeframe: string;
  recommendation: string;
  potentialSavings?: number;
}

interface PerformanceTrend {
  period: string;
  value: number;
  change: number;
  target?: number;
}

export default function AdvancedAnalyticsScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<"week" | "month" | "quarter" | "year">("month");
  const [selectedMetric, setSelectedMetric] = useState<"performance" | "financial" | "operational" | "predictive">("performance");
  const [predictiveInsights, setPredictiveInsights] = useState<PredictiveInsight[]>([]);
  const [performanceTrends, setPerformanceTrends] = useState<PerformanceTrend[]>([]);
  const [showInsightsModal, setShowInsightsModal] = useState(false);
  const [showTrendsModal, setShowTrendsModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [realTimeUpdates, setRealTimeUpdates] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    loadUserData();
    loadAnalyticsData();
    loadPredictiveInsights();
    loadPerformanceTrends();

    if (autoRefresh) {
      const interval = setInterval(loadAnalyticsData, 30000); // Refresh every 30 seconds
      return () => clearInterval(interval);
    }
  }, [selectedPeriod, autoRefresh]);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadAnalyticsData = async () => {
    try {
      const stored = await AsyncStorage.getItem(`analytics-${selectedPeriod}`);
      if (stored) {
        setAnalyticsData(JSON.parse(stored));
      } else {
        // Generate comprehensive sample data
        const sampleData: AnalyticsData = {
          deliveryPerformance: {
            onTimeRate: 94.5,
            averageDeliveryTime: 12.3,
            customerSatisfaction: 4.7,
            packagesPerHour: 8.2,
            totalDeliveries: 1247,
            failedDeliveries: 23,
            averageRating: 4.6,
            repeatCustomers: 78.5,
          },
          fuelEfficiency: {
            mpg: 8.4,
            fuelCost: 245.67,
            co2Emissions: 2.1,
            trend: "up",
            totalMiles: 3456,
            fuelSavings: 89.23,
            carbonOffset: 1.2,
          },
          routeOptimization: {
            milesReduced: 23.4,
            timeReduced: 45,
            costSavings: 156.78,
            efficiency: 87.3,
            optimizedRoutes: 156,
            averageStops: 12.4,
          },
          safetyMetrics: {
            safetyScore: 96.2,
            incidents: 2,
            trainingCompliance: 98.5,
            violations: 1,
            accidentFreedays: 127,
            safetyTrainingHours: 245,
          },
          financialMetrics: {
            revenue: 45678.90,
            profit: 12345.67,
            costPerDelivery: 8.45,
            revenueGrowth: 15.2,
            profitMargin: 27.0,
            operatingCosts: 33333.23,
          },
          driverMetrics: {
            totalDrivers: 24,
            activeDrivers: 22,
            averageRating: 4.5,
            productivityScore: 89.3,
            retentionRate: 92.1,
            trainingCompletion: 95.8,
          },
          customerMetrics: {
            totalCustomers: 567,
            activeCustomers: 423,
            customerRetention: 85.2,
            averageOrderValue: 67.89,
            customerLifetimeValue: 1234.56,
            churnRate: 4.2,
          },
        };
        setAnalyticsData(sampleData);
        await AsyncStorage.setItem(
          `analytics-${selectedPeriod}`,
          JSON.stringify(sampleData),
        );
      }
    } catch (error) {
      console.error("Error loading analytics data:", error);
    }
  };

  const loadPredictiveInsights = async () => {
    // Generate AI-powered predictive insights
    const insights: PredictiveInsight[] = [
      {
        id: 'insight_001',
        type: 'demand',
        title: 'Peak Demand Forecast',
        description: 'Delivery demand expected to increase by 25% next week due to holiday shopping.',
        impact: 'high',
        confidence: 87,
        timeframe: 'Next 7 days',
        recommendation: 'Schedule 3 additional drivers and optimize routes for high-demand areas.',
        potentialSavings: 1250
      },
      {
        id: 'insight_002',
        type: 'efficiency',
        title: 'Route Optimization Opportunity',
        description: 'Current downtown routes can be optimized to reduce travel time by 15%.',
        impact: 'medium',
        confidence: 92,
        timeframe: 'Immediate',
        recommendation: 'Implement suggested route changes for downtown delivery zone.',
        potentialSavings: 890
      },
      {
        id: 'insight_003',
        type: 'cost',
        title: 'Fuel Cost Reduction',
        description: 'Switching to hybrid vehicles for short routes could reduce fuel costs by 30%.',
        impact: 'high',
        confidence: 78,
        timeframe: 'Next quarter',
        recommendation: 'Consider hybrid vehicle pilot program for routes under 50 miles.',
        potentialSavings: 2340
      },
      {
        id: 'insight_004',
        type: 'risk',
        title: 'Driver Retention Alert',
        description: 'Driver satisfaction scores indicate potential turnover risk for 3 drivers.',
        impact: 'medium',
        confidence: 85,
        timeframe: 'Next 30 days',
        recommendation: 'Schedule one-on-one meetings and review compensation packages.',
      }
    ];
    setPredictiveInsights(insights);
  };

  const loadPerformanceTrends = async () => {
    // Generate performance trend data
    const trends: PerformanceTrend[] = [
      { period: 'Jan', value: 89.2, change: 2.1, target: 90 },
      { period: 'Feb', value: 91.5, change: 2.3, target: 90 },
      { period: 'Mar', value: 88.7, change: -2.8, target: 90 },
      { period: 'Apr', value: 93.1, change: 4.4, target: 90 },
      { period: 'May', value: 94.5, change: 1.4, target: 90 },
      { period: 'Jun', value: 92.8, change: -1.7, target: 90 },
    ];
    setPerformanceTrends(trends);
  };

  const getScoreColor = (score: number, threshold: { good: number; warning: number }) => {
    if (score >= threshold.good) return "#10B981";
    if (score >= threshold.warning) return "#F59E0B";
    return "#EF4444";
  };

  const getImpactColor = (impact: PredictiveInsight['impact']): string => {
    switch (impact) {
      case 'high': return '#EF4444';
      case 'medium': return '#F59E0B';
      default: return '#10B981';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return <Ionicons name="trending-up" size={16} color="#10B981" />;
      case "down":
        return <Ionicons name="trending-down" size={16} color="#EF4444" />;
      default:
        return <Ionicons name="remove" size={16} color="#6B7280" />;
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatPercentage = (value: number): string => {
    return `${value.toFixed(1)}%`;
  };

  const exportData = async (format: 'csv' | 'pdf' | 'excel') => {
    // Mock export functionality
    Alert.alert(
      'Export Data',
      `Analytics data exported as ${format.toUpperCase()} format.`,
      [{ text: 'OK' }]
    );
    setShowExportModal(false);
  };
  if (!analyticsData) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <Ionicons name="analytics" size={48} color={theme.colors.primary} />
          <Text style={styles.loadingText}>Loading Advanced Analytics...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Advanced Analytics</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => setShowExportModal(true)} style={styles.actionButton}>
            <Ionicons name="download" size={20} color={theme.colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setRealTimeUpdates(!realTimeUpdates)} style={styles.actionButton}>
            <Ionicons
              name={realTimeUpdates ? "pause" : "play"}
              size={20}
              color={realTimeUpdates ? "#EF4444" : "#10B981"}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Period Selector */}
      <View style={styles.periodSelector}>
        {['week', 'month', 'quarter', 'year'].map((period) => (
          <TouchableOpacity
            key={period}
            style={[styles.periodButton, selectedPeriod === period && styles.activePeriodButton]}
            onPress={() => setSelectedPeriod(period as any)}
          >
            <Text style={[styles.periodButtonText, selectedPeriod === period && styles.activePeriodButtonText]}>
              {period.charAt(0).toUpperCase() + period.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Metric Tabs */}
      <View style={styles.tabContainer}>
        {[
          { key: 'performance', label: 'Performance', icon: 'speedometer' },
          { key: 'financial', label: 'Financial', icon: 'cash' },
          { key: 'operational', label: 'Operations', icon: 'settings' },
          { key: 'predictive', label: 'AI Insights', icon: 'bulb' }
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, selectedMetric === tab.key && styles.activeTab]}
            onPress={() => setSelectedMetric(tab.key as any)}
          >
            <Ionicons
              name={tab.icon as any}
              size={18}
              color={selectedMetric === tab.key ? theme.colors.primary : theme.colors.text.secondary}
            />
            <Text style={[styles.tabText, selectedMetric === tab.key && styles.activeTabText]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tab Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {selectedMetric === 'performance' && (
          <View style={styles.tabContent}>
            {/* Performance KPIs */}
            <View style={styles.kpiGrid}>
              <View style={styles.kpiCard}>
                <Ionicons name="checkmark-circle" size={24} color="#10B981" />
                <Text style={styles.kpiValue}>{formatPercentage(analyticsData.deliveryPerformance.onTimeRate)}</Text>
                <Text style={styles.kpiLabel}>On-Time Rate</Text>
                <Text style={styles.kpiChange}>+2.3% vs last period</Text>
              </View>
              <View style={styles.kpiCard}>
                <Ionicons name="star" size={24} color="#F59E0B" />
                <Text style={styles.kpiValue}>{analyticsData.deliveryPerformance.averageRating.toFixed(1)}</Text>
                <Text style={styles.kpiLabel}>Avg Rating</Text>
                <Text style={styles.kpiChange}>+0.2 vs last period</Text>
              </View>
              <View style={styles.kpiCard}>
                <Ionicons name="time" size={24} color="#3B82F6" />
                <Text style={styles.kpiValue}>{analyticsData.deliveryPerformance.averageDeliveryTime.toFixed(1)}m</Text>
                <Text style={styles.kpiLabel}>Avg Delivery Time</Text>
                <Text style={styles.kpiChange}>-1.2m vs last period</Text>
              </View>
              <View style={styles.kpiCard}>
                <Ionicons name="cube" size={24} color="#8B5CF6" />
                <Text style={styles.kpiValue}>{analyticsData.deliveryPerformance.packagesPerHour.toFixed(1)}</Text>
                <Text style={styles.kpiLabel}>Packages/Hour</Text>
                <Text style={styles.kpiChange}>+0.5 vs last period</Text>
              </View>
            </View>

            {/* Delivery Performance Details */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="analytics" size={24} color={theme.colors.primary} />
                <Text style={styles.cardTitle}>Delivery Performance</Text>
                <TouchableOpacity onPress={() => setShowTrendsModal(true)}>
                  <Ionicons name="trending-up" size={20} color={theme.colors.primary} />
                </TouchableOpacity>
              </View>
              <View style={styles.performanceGrid}>
                <View style={styles.performanceItem}>
                  <Text style={styles.performanceValue}>{analyticsData.deliveryPerformance.totalDeliveries}</Text>
                  <Text style={styles.performanceLabel}>Total Deliveries</Text>
                </View>
                <View style={styles.performanceItem}>
                  <Text style={styles.performanceValue}>{analyticsData.deliveryPerformance.failedDeliveries}</Text>
                  <Text style={styles.performanceLabel}>Failed Deliveries</Text>
                </View>
                <View style={styles.performanceItem}>
                  <Text style={styles.performanceValue}>{formatPercentage(analyticsData.deliveryPerformance.repeatCustomers)}</Text>
                  <Text style={styles.performanceLabel}>Repeat Customers</Text>
                </View>
              </View>
            </View>

            {/* Driver Performance */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="people" size={24} color={theme.colors.primary} />
                <Text style={styles.cardTitle}>Driver Performance</Text>
              </View>
              <View style={styles.driverStats}>
                <View style={styles.driverStatItem}>
                  <Text style={styles.driverStatValue}>{analyticsData.driverMetrics.activeDrivers}/{analyticsData.driverMetrics.totalDrivers}</Text>
                  <Text style={styles.driverStatLabel}>Active Drivers</Text>
                </View>
                <View style={styles.driverStatItem}>
                  <Text style={styles.driverStatValue}>{analyticsData.driverMetrics.averageRating.toFixed(1)}</Text>
                  <Text style={styles.driverStatLabel}>Avg Rating</Text>
                </View>
                <View style={styles.driverStatItem}>
                  <Text style={styles.driverStatValue}>{formatPercentage(analyticsData.driverMetrics.productivityScore)}</Text>
                  <Text style={styles.driverStatLabel}>Productivity</Text>
                </View>
                <View style={styles.driverStatItem}>
                  <Text style={styles.driverStatValue}>{formatPercentage(analyticsData.driverMetrics.retentionRate)}</Text>
                  <Text style={styles.driverStatLabel}>Retention Rate</Text>
                </View>
              </View>
            </View>
          </View>
        )}
        {selectedMetric === 'financial' && (
          <View style={styles.tabContent}>
            {/* Financial KPIs */}
            <View style={styles.kpiGrid}>
              <View style={styles.kpiCard}>
                <Ionicons name="cash" size={24} color="#10B981" />
                <Text style={styles.kpiValue}>{formatCurrency(analyticsData.financialMetrics.revenue)}</Text>
                <Text style={styles.kpiLabel}>Revenue</Text>
                <Text style={styles.kpiChange}>+{formatPercentage(analyticsData.financialMetrics.revenueGrowth)} growth</Text>
              </View>
              <View style={styles.kpiCard}>
                <Ionicons name="trending-up" size={24} color="#3B82F6" />
                <Text style={styles.kpiValue}>{formatCurrency(analyticsData.financialMetrics.profit)}</Text>
                <Text style={styles.kpiLabel}>Profit</Text>
                <Text style={styles.kpiChange}>{formatPercentage(analyticsData.financialMetrics.profitMargin)} margin</Text>
              </View>
              <View style={styles.kpiCard}>
                <Ionicons name="calculator" size={24} color="#F59E0B" />
                <Text style={styles.kpiValue}>{formatCurrency(analyticsData.financialMetrics.costPerDelivery)}</Text>
                <Text style={styles.kpiLabel}>Cost per Delivery</Text>
                <Text style={styles.kpiChange}>-$0.23 vs last period</Text>
              </View>
              <View style={styles.kpiCard}>
                <Ionicons name="wallet" size={24} color="#8B5CF6" />
                <Text style={styles.kpiValue}>{formatCurrency(analyticsData.customerMetrics.averageOrderValue)}</Text>
                <Text style={styles.kpiLabel}>Avg Order Value</Text>
                <Text style={styles.kpiChange}>+$3.45 vs last period</Text>
              </View>
            </View>

            {/* Financial Breakdown */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="pie-chart" size={24} color={theme.colors.primary} />
                <Text style={styles.cardTitle}>Financial Breakdown</Text>
              </View>
              <View style={styles.financialGrid}>
                <View style={styles.financialItem}>
                  <Text style={styles.financialLabel}>Operating Costs</Text>
                  <Text style={styles.financialValue}>{formatCurrency(analyticsData.financialMetrics.operatingCosts)}</Text>
                </View>
                <View style={styles.financialItem}>
                  <Text style={styles.financialLabel}>Customer LTV</Text>
                  <Text style={styles.financialValue}>{formatCurrency(analyticsData.customerMetrics.customerLifetimeValue)}</Text>
                </View>
                <View style={styles.financialItem}>
                  <Text style={styles.financialLabel}>Churn Rate</Text>
                  <Text style={styles.financialValue}>{formatPercentage(analyticsData.customerMetrics.churnRate)}</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {selectedMetric === 'operational' && (
          <View style={styles.tabContent}>
            {/* Operational KPIs */}
            <View style={styles.kpiGrid}>
              <View style={styles.kpiCard}>
                <Ionicons name="speedometer" size={24} color="#10B981" />
                <Text style={styles.kpiValue}>{formatPercentage(analyticsData.routeOptimization.efficiency)}</Text>
                <Text style={styles.kpiLabel}>Route Efficiency</Text>
                <Text style={styles.kpiChange}>+3.2% improvement</Text>
              </View>
              <View style={styles.kpiCard}>
                <Ionicons name="car" size={24} color="#3B82F6" />
                <Text style={styles.kpiValue}>{analyticsData.fuelEfficiency.mpg.toFixed(1)} MPG</Text>
                <Text style={styles.kpiLabel}>Fuel Efficiency</Text>
                <Text style={styles.kpiChange}>{getTrendIcon(analyticsData.fuelEfficiency.trend)}</Text>
              </View>
              <View style={styles.kpiCard}>
                <Ionicons name="shield-checkmark" size={24} color="#F59E0B" />
                <Text style={styles.kpiValue}>{formatPercentage(analyticsData.safetyMetrics.safetyScore)}</Text>
                <Text style={styles.kpiLabel}>Safety Score</Text>
                <Text style={styles.kpiChange}>{analyticsData.safetyMetrics.accidentFreedays} days accident-free</Text>
              </View>
              <View style={styles.kpiCard}>
                <Ionicons name="people" size={24} color="#8B5CF6" />
                <Text style={styles.kpiValue}>{formatPercentage(analyticsData.driverMetrics.trainingCompletion)}</Text>
                <Text style={styles.kpiLabel}>Training Completion</Text>
                <Text style={styles.kpiChange}>+2.1% vs last period</Text>
              </View>
            </View>

            {/* Route Optimization */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="map" size={24} color={theme.colors.primary} />
                <Text style={styles.cardTitle}>Route Optimization</Text>
              </View>
              <View style={styles.optimizationGrid}>
                <View style={styles.optimizationItem}>
                  <Text style={styles.optimizationValue}>{analyticsData.routeOptimization.milesReduced.toFixed(1)} mi</Text>
                  <Text style={styles.optimizationLabel}>Miles Reduced</Text>
                </View>
                <View style={styles.optimizationItem}>
                  <Text style={styles.optimizationValue}>{analyticsData.routeOptimization.timeReduced} min</Text>
                  <Text style={styles.optimizationLabel}>Time Saved</Text>
                </View>
                <View style={styles.optimizationItem}>
                  <Text style={styles.optimizationValue}>{formatCurrency(analyticsData.routeOptimization.costSavings)}</Text>
                  <Text style={styles.optimizationLabel}>Cost Savings</Text>
                </View>
                <View style={styles.optimizationItem}>
                  <Text style={styles.optimizationValue}>{analyticsData.routeOptimization.averageStops.toFixed(1)}</Text>
                  <Text style={styles.optimizationLabel}>Avg Stops/Route</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {selectedMetric === 'predictive' && (
          <View style={styles.tabContent}>
            {/* AI Insights Header */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="bulb" size={24} color={theme.colors.primary} />
                <Text style={styles.cardTitle}>AI-Powered Insights</Text>
                <TouchableOpacity onPress={() => setShowInsightsModal(true)}>
                  <Ionicons name="information-circle" size={20} color={theme.colors.primary} />
                </TouchableOpacity>
              </View>
              <Text style={styles.insightsDescription}>
                Machine learning algorithms analyze your data to provide actionable insights and predictions.
              </Text>
            </View>

            {/* Predictive Insights */}
            {predictiveInsights.map((insight) => (
              <View key={insight.id} style={styles.insightCard}>
                <View style={styles.insightHeader}>
                  <View style={[styles.insightType, { backgroundColor: getImpactColor(insight.impact) + '20' }]}>
                    <Text style={[styles.insightTypeText, { color: getImpactColor(insight.impact) }]}>
                      {insight.type.toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.insightConfidence}>
                    <Text style={styles.confidenceText}>{insight.confidence}% confidence</Text>
                  </View>
                </View>
                <Text style={styles.insightTitle}>{insight.title}</Text>
                <Text style={styles.insightDescription}>{insight.description}</Text>
                <Text style={styles.insightTimeframe}>Timeframe: {insight.timeframe}</Text>
                <View style={styles.insightRecommendation}>
                  <Text style={styles.recommendationLabel}>Recommendation:</Text>
                  <Text style={styles.recommendationText}>{insight.recommendation}</Text>
                </View>
                {insight.potentialSavings && (
                  <View style={styles.insightSavings}>
                    <Ionicons name="cash" size={16} color="#10B981" />
                    <Text style={styles.savingsText}>
                      Potential savings: {formatCurrency(insight.potentialSavings)}
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );

}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.primary,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
  },
  periodSelector: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.primary,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginHorizontal: 4,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: theme.colors.background.primary,
  },
  activePeriodButton: {
    backgroundColor: theme.colors.primary,
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text.secondary,
  },
  activePeriodButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.primary,
  },
  tab: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.primary,
  },
  tabText: {
    fontSize: 12,
    marginTop: 4,
    color: theme.colors.text.secondary,
  },
  activeTabText: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  tabContent: {
    padding: 20,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  kpiCard: {
    width: '48%',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
  },
  kpiValue: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginTop: 8,
  },
  kpiLabel: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginTop: 4,
  },
  kpiChange: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
    textAlign: 'center',
  },
  card: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginLeft: 8,
  },
  performanceGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  performanceItem: {
    alignItems: 'center',
  },
  performanceValue: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  performanceLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
    textAlign: 'center',
  },
  driverStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  driverStatItem: {
    alignItems: 'center',
  },
  driverStatValue: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  driverStatLabel: {
    fontSize: 11,
    color: theme.colors.text.secondary,
    marginTop: 4,
    textAlign: 'center',
  },
  financialGrid: {
    marginTop: 8,
  },
  financialItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.primary,
  },
  financialLabel: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  financialValue: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  optimizationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  optimizationItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 12,
  },
  optimizationValue: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  optimizationLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
    textAlign: 'center',
  },
  insightsDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
  insightCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
  },
  insightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  insightType: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  insightTypeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  insightConfidence: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 4,
  },
  confidenceText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  insightDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
    marginBottom: 8,
  },
  insightTimeframe: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 12,
  },
  insightRecommendation: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  recommendationLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  recommendationText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 18,
  },
  insightSavings: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.primary,
  },
  savingsText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
    marginLeft: 4,
  },
});

