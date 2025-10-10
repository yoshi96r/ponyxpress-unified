import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

const { width } = Dimensions.get('window');

interface PredictiveModel {
  id: string;
  name: string;
  type: 'demand' | 'route' | 'cost' | 'performance' | 'maintenance';
  accuracy: number;
  lastUpdated: string;
  status: 'active' | 'training' | 'inactive';
  predictions: number;
}

interface DemandForecast {
  period: string;
  predictedVolume: number;
  confidence: number;
  factors: string[];
  recommendation: string;
}

interface RouteOptimization {
  routeId: string;
  routeName: string;
  currentEfficiency: number;
  predictedEfficiency: number;
  improvement: number;
  recommendations: string[];
}

interface CostPrediction {
  category: string;
  currentCost: number;
  predictedCost: number;
  variance: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  factors: string[];
}

interface MaintenanceAlert {
  vehicleId: string;
  vehicleName: string;
  component: string;
  predictedFailure: string;
  confidence: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  recommendedAction: string;
}

export default function PredictiveInsights() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [models, setModels] = useState<PredictiveModel[]>([]);
  const [demandForecasts, setDemandForecasts] = useState<DemandForecast[]>([]);
  const [routeOptimizations, setRouteOptimizations] = useState<RouteOptimization[]>([]);
  const [costPredictions, setCostPredictions] = useState<CostPrediction[]>([]);
  const [maintenanceAlerts, setMaintenanceAlerts] = useState<MaintenanceAlert[]>([]);
  const [activeTab, setActiveTab] = useState<'models' | 'demand' | 'routes' | 'costs' | 'maintenance'>('models');

  useEffect(() => {
    loadUserData();
    loadModels();
    loadDemandForecasts();
    loadRouteOptimizations();
    loadCostPredictions();
    loadMaintenanceAlerts();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadModels = async () => {
    // Mock predictive models data
    const mockModels: PredictiveModel[] = [
      {
        id: 'MODEL-001',
        name: 'Demand Forecasting',
        type: 'demand',
        accuracy: 94.2,
        lastUpdated: '2024-01-15T08:00:00Z',
        status: 'active',
        predictions: 1250
      },
      {
        id: 'MODEL-002',
        name: 'Route Optimization AI',
        type: 'route',
        accuracy: 91.8,
        lastUpdated: '2024-01-15T06:30:00Z',
        status: 'active',
        predictions: 890
      },
      {
        id: 'MODEL-003',
        name: 'Cost Prediction Engine',
        type: 'cost',
        accuracy: 88.5,
        lastUpdated: '2024-01-15T07:15:00Z',
        status: 'active',
        predictions: 567
      },
      {
        id: 'MODEL-004',
        name: 'Performance Analytics',
        type: 'performance',
        accuracy: 92.7,
        lastUpdated: '2024-01-15T09:00:00Z',
        status: 'training',
        predictions: 2340
      },
      {
        id: 'MODEL-005',
        name: 'Predictive Maintenance',
        type: 'maintenance',
        accuracy: 96.1,
        lastUpdated: '2024-01-15T05:45:00Z',
        status: 'active',
        predictions: 156
      }
    ];
    setModels(mockModels);
  };

  const loadDemandForecasts = async () => {
    // Mock demand forecasts data
    const mockForecasts: DemandForecast[] = [
      {
        period: 'Next Week',
        predictedVolume: 2850,
        confidence: 94.2,
        factors: ['Weather patterns', 'Historical trends', 'Local events'],
        recommendation: 'Increase driver capacity by 15% for peak days'
      },
      {
        period: 'Next Month',
        predictedVolume: 12400,
        confidence: 89.7,
        factors: ['Seasonal trends', 'Economic indicators', 'Customer growth'],
        recommendation: 'Plan for 20% volume increase, consider fleet expansion'
      },
      {
        period: 'Next Quarter',
        predictedVolume: 38900,
        confidence: 82.3,
        factors: ['Market expansion', 'Competition analysis', 'Economic forecast'],
        recommendation: 'Strategic planning needed for significant growth'
      }
    ];
    setDemandForecasts(mockForecasts);
  };

  const loadRouteOptimizations = async () => {
    // Mock route optimization data
    const mockOptimizations: RouteOptimization[] = [
      {
        routeId: 'RT-001',
        routeName: 'Downtown Express',
        currentEfficiency: 87.5,
        predictedEfficiency: 93.2,
        improvement: 5.7,
        recommendations: [
          'Adjust departure times by 15 minutes',
          'Optimize stop sequence for traffic patterns',
          'Consider alternative routes during peak hours'
        ]
      },
      {
        routeId: 'RT-002',
        routeName: 'Suburban Standard',
        currentEfficiency: 82.1,
        predictedEfficiency: 89.8,
        improvement: 7.7,
        recommendations: [
          'Consolidate nearby delivery points',
          'Implement dynamic routing based on traffic',
          'Reduce backtracking by 25%'
        ]
      },
      {
        routeId: 'RT-003',
        routeName: 'Rural Extended',
        currentEfficiency: 74.3,
        predictedEfficiency: 81.9,
        improvement: 7.6,
        recommendations: [
          'Group deliveries by geographic clusters',
          'Optimize fuel stops and rest breaks',
          'Consider larger vehicle for consolidated loads'
        ]
      }
    ];
    setRouteOptimizations(mockOptimizations);
  };

  const loadCostPredictions = async () => {
    // Mock cost predictions data
    const mockPredictions: CostPrediction[] = [
      {
        category: 'Fuel Costs',
        currentCost: 12500,
        predictedCost: 13750,
        variance: 10.0,
        trend: 'increasing',
        factors: ['Oil price trends', 'Seasonal demand', 'Route efficiency']
      },
      {
        category: 'Labor Costs',
        currentCost: 18750,
        predictedCost: 19200,
        variance: 2.4,
        trend: 'increasing',
        factors: ['Wage inflation', 'Overtime patterns', 'Driver retention']
      },
      {
        category: 'Maintenance Costs',
        currentCost: 2100,
        predictedCost: 1950,
        variance: -7.1,
        trend: 'decreasing',
        factors: ['Preventive maintenance', 'Vehicle age', 'Usage patterns']
      },
      {
        category: 'Insurance Costs',
        currentCost: 3200,
        predictedCost: 3280,
        variance: 2.5,
        trend: 'stable',
        factors: ['Claims history', 'Market rates', 'Coverage adjustments']
      }
    ];
    setCostPredictions(mockPredictions);
  };

  const loadMaintenanceAlerts = async () => {
    // Mock maintenance alerts data
    const mockAlerts: MaintenanceAlert[] = [
      {
        vehicleId: 'VH-001',
        vehicleName: 'Delivery Van #1',
        component: 'Brake Pads',
        predictedFailure: '2024-02-15',
        confidence: 96.8,
        severity: 'high',
        recommendedAction: 'Schedule brake pad replacement within 2 weeks'
      },
      {
        vehicleId: 'VH-003',
        vehicleName: 'Delivery Truck #3',
        component: 'Transmission',
        predictedFailure: '2024-03-20',
        confidence: 89.2,
        severity: 'critical',
        recommendedAction: 'Immediate inspection required, potential transmission service'
      },
      {
        vehicleId: 'VH-007',
        vehicleName: 'Delivery Van #7',
        component: 'Air Filter',
        predictedFailure: '2024-02-28',
        confidence: 78.5,
        severity: 'low',
        recommendedAction: 'Replace air filter during next scheduled maintenance'
      },
      {
        vehicleId: 'VH-012',
        vehicleName: 'Delivery Truck #12',
        component: 'Tire Wear',
        predictedFailure: '2024-02-10',
        confidence: 92.4,
        severity: 'medium',
        recommendedAction: 'Monitor tire condition, replacement needed soon'
      }
    ];
    setMaintenanceAlerts(mockAlerts);
  };

  if (!permissionService.hasPermission('predictive_insights')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="analytics" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Predictive Insights Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires predictive insights permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const getModelTypeIcon = (type: string) => {
    switch (type) {
      case 'demand': return 'trending-up';
      case 'route': return 'map';
      case 'cost': return 'cash';
      case 'performance': return 'speedometer';
      case 'maintenance': return 'build';
      default: return 'analytics';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#34C759';
      case 'training': return '#FF9500';
      case 'inactive': return '#8E8E93';
      default: return theme.colors.text.secondary;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'increasing': return '#FF3B30';
      case 'decreasing': return '#34C759';
      case 'stable': return '#8E8E93';
      default: return theme.colors.text.secondary;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return '#34C759';
      case 'medium': return '#FF9500';
      case 'high': return '#FF3B30';
      case 'critical': return '#8B0000';
      default: return theme.colors.text.secondary;
    }
  };

  const renderModels = () => (
    <ScrollView style={styles.modelsContainer}>
      <View style={styles.modelsHeader}>
        <Text style={styles.sectionTitle}>AI/ML Models</Text>
        <Text style={styles.modelsSubtitle}>Predictive analytics models and their performance</Text>
      </View>

      {models.map((model) => (
        <View key={model.id} style={styles.modelCard}>
          <View style={styles.modelHeader}>
            <View style={styles.modelInfo}>
              <View style={styles.modelTitleRow}>
                <Ionicons 
                  name={getModelTypeIcon(model.type) as any} 
                  size={24} 
                  color={theme.colors.text.primary} 
                />
                <Text style={styles.modelName}>{model.name}</Text>
              </View>
              <Text style={styles.modelType}>{model.type.toUpperCase()}</Text>
            </View>
            <View style={styles.modelStatus}>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(model.status) }]}>
                <Text style={styles.statusText}>{model.status.toUpperCase()}</Text>
              </View>
            </View>
          </View>

          <View style={styles.modelMetrics}>
            <View style={styles.modelMetric}>
              <Text style={styles.modelMetricValue}>{model.accuracy}%</Text>
              <Text style={styles.modelMetricLabel}>Accuracy</Text>
            </View>
            <View style={styles.modelMetric}>
              <Text style={styles.modelMetricValue}>{model.predictions.toLocaleString()}</Text>
              <Text style={styles.modelMetricLabel}>Predictions</Text>
            </View>
            <View style={styles.modelMetric}>
              <Text style={styles.modelMetricValue}>
                {new Date(model.lastUpdated).toLocaleDateString()}
              </Text>
              <Text style={styles.modelMetricLabel}>Last Updated</Text>
            </View>
          </View>

          <View style={styles.accuracyBar}>
            <View 
              style={[
                styles.accuracyBarFill,
                { 
                  width: `${model.accuracy}%`,
                  backgroundColor: model.accuracy >= 90 ? '#34C759' : model.accuracy >= 80 ? '#FF9500' : '#FF3B30'
                }
              ]}
            />
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const renderDemand = () => (
    <ScrollView style={styles.demandContainer}>
      <View style={styles.demandHeader}>
        <Text style={styles.sectionTitle}>Demand Forecasting</Text>
        <Text style={styles.demandSubtitle}>AI-powered delivery volume predictions</Text>
      </View>

      {demandForecasts.map((forecast, index) => (
        <View key={index} style={styles.forecastCard}>
          <View style={styles.forecastHeader}>
            <Text style={styles.forecastPeriod}>{forecast.period}</Text>
            <View style={styles.confidenceContainer}>
              <Text style={styles.confidenceValue}>{forecast.confidence}%</Text>
              <Text style={styles.confidenceLabel}>Confidence</Text>
            </View>
          </View>

          <View style={styles.volumePrediction}>
            <Text style={styles.volumeValue}>{forecast.predictedVolume.toLocaleString()}</Text>
            <Text style={styles.volumeLabel}>Predicted Deliveries</Text>
          </View>

          <View style={styles.factorsSection}>
            <Text style={styles.factorsTitle}>Key Factors:</Text>
            <View style={styles.factorsList}>
              {forecast.factors.map((factor, idx) => (
                <View key={idx} style={styles.factorBadge}>
                  <Text style={styles.factorText}>{factor}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.recommendationSection}>
            <Ionicons name="bulb" size={16} color="#FF9500" />
            <Text style={styles.recommendationText}>{forecast.recommendation}</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const renderRoutes = () => (
    <ScrollView style={styles.routesContainer}>
      <View style={styles.routesHeader}>
        <Text style={styles.sectionTitle}>Route Optimization Insights</Text>
        <Text style={styles.routesSubtitle}>AI-recommended route improvements</Text>
      </View>

      {routeOptimizations.map((route) => (
        <View key={route.routeId} style={styles.routeCard}>
          <View style={styles.routeHeader}>
            <View style={styles.routeInfo}>
              <Text style={styles.routeName}>{route.routeName}</Text>
              <Text style={styles.routeId}>{route.routeId}</Text>
            </View>
            <View style={styles.improvementBadge}>
              <Text style={styles.improvementText}>+{route.improvement}%</Text>
            </View>
          </View>

          <View style={styles.efficiencyComparison}>
            <View style={styles.efficiencyItem}>
              <Text style={styles.efficiencyValue}>{route.currentEfficiency}%</Text>
              <Text style={styles.efficiencyLabel}>Current</Text>
            </View>
            <Ionicons name="arrow-forward" size={20} color={theme.colors.text.secondary} />
            <View style={styles.efficiencyItem}>
              <Text style={[styles.efficiencyValue, { color: '#34C759' }]}>
                {route.predictedEfficiency}%
              </Text>
              <Text style={styles.efficiencyLabel}>Predicted</Text>
            </View>
          </View>

          <View style={styles.recommendationsSection}>
            <Text style={styles.recommendationsTitle}>Recommendations:</Text>
            {route.recommendations.map((rec, idx) => (
              <View key={idx} style={styles.recommendationItem}>
                <Ionicons name="checkmark-circle" size={16} color="#34C759" />
                <Text style={styles.recommendationItemText}>{rec}</Text>
              </View>
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const renderCosts = () => (
    <ScrollView style={styles.costsContainer}>
      <View style={styles.costsHeader}>
        <Text style={styles.sectionTitle}>Cost Predictions</Text>
        <Text style={styles.costsSubtitle}>AI-powered cost forecasting and trends</Text>
      </View>

      {costPredictions.map((prediction, index) => (
        <View key={index} style={styles.costCard}>
          <View style={styles.costHeader}>
            <Text style={styles.costCategory}>{prediction.category}</Text>
            <View style={[styles.trendBadge, { backgroundColor: getTrendColor(prediction.trend) }]}>
              <Text style={styles.trendText}>{prediction.trend.toUpperCase()}</Text>
            </View>
          </View>

          <View style={styles.costComparison}>
            <View style={styles.costItem}>
              <Text style={styles.costValue}>${prediction.currentCost.toLocaleString()}</Text>
              <Text style={styles.costLabel}>Current</Text>
            </View>
            <Ionicons name="arrow-forward" size={20} color={theme.colors.text.secondary} />
            <View style={styles.costItem}>
              <Text style={[
                styles.costValue,
                { color: prediction.variance > 0 ? '#FF3B30' : '#34C759' }
              ]}>
                ${prediction.predictedCost.toLocaleString()}
              </Text>
              <Text style={styles.costLabel}>Predicted</Text>
            </View>
          </View>

          <View style={styles.varianceSection}>
            <Text style={[
              styles.varianceText,
              { color: prediction.variance > 0 ? '#FF3B30' : '#34C759' }
            ]}>
              {prediction.variance > 0 ? '+' : ''}{prediction.variance}% variance
            </Text>
          </View>

          <View style={styles.factorsSection}>
            <Text style={styles.factorsTitle}>Influencing Factors:</Text>
            <View style={styles.factorsList}>
              {prediction.factors.map((factor, idx) => (
                <View key={idx} style={styles.factorBadge}>
                  <Text style={styles.factorText}>{factor}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const renderMaintenance = () => (
    <ScrollView style={styles.maintenanceContainer}>
      <View style={styles.maintenanceHeader}>
        <Text style={styles.sectionTitle}>Predictive Maintenance</Text>
        <Text style={styles.maintenanceSubtitle}>AI-powered maintenance predictions and alerts</Text>
      </View>

      {maintenanceAlerts.map((alert) => (
        <View key={alert.vehicleId} style={styles.alertCard}>
          <View style={styles.alertHeader}>
            <View style={styles.alertInfo}>
              <Text style={styles.vehicleName}>{alert.vehicleName}</Text>
              <Text style={styles.vehicleId}>{alert.vehicleId}</Text>
            </View>
            <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(alert.severity) }]}>
              <Text style={styles.severityText}>{alert.severity.toUpperCase()}</Text>
            </View>
          </View>

          <View style={styles.alertDetails}>
            <View style={styles.alertDetail}>
              <Text style={styles.alertDetailLabel}>Component:</Text>
              <Text style={styles.alertDetailValue}>{alert.component}</Text>
            </View>
            <View style={styles.alertDetail}>
              <Text style={styles.alertDetailLabel}>Predicted Failure:</Text>
              <Text style={styles.alertDetailValue}>
                {new Date(alert.predictedFailure).toLocaleDateString()}
              </Text>
            </View>
            <View style={styles.alertDetail}>
              <Text style={styles.alertDetailLabel}>Confidence:</Text>
              <Text style={styles.alertDetailValue}>{alert.confidence}%</Text>
            </View>
          </View>

          <View style={styles.actionSection}>
            <Ionicons name="warning" size={16} color="#FF9500" />
            <Text style={styles.actionText}>{alert.recommendedAction}</Text>
          </View>

          <View style={styles.confidenceBar}>
            <View 
              style={[
                styles.confidenceBarFill,
                { 
                  width: `${alert.confidence}%`,
                  backgroundColor: alert.confidence >= 90 ? '#34C759' : alert.confidence >= 80 ? '#FF9500' : '#FF3B30'
                }
              ]}
            />
          </View>
        </View>
      ))}
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Predictive Insights</Text>
        <TouchableOpacity style={styles.refreshButton}>
          <Ionicons name="refresh" size={20} color="#FFFFFF" />
          <Text style={styles.refreshButtonText}>Refresh Models</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabContainer}>
        {[
          { key: 'models', label: 'Models', icon: 'analytics' },
          { key: 'demand', label: 'Demand', icon: 'trending-up' },
          { key: 'routes', label: 'Routes', icon: 'map' },
          { key: 'costs', label: 'Costs', icon: 'cash' },
          { key: 'maintenance', label: 'Maintenance', icon: 'build' }
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key as any)}
          >
            <Ionicons 
              name={tab.icon as any} 
              size={16} 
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

      {activeTab === 'models' && renderModels()}
      {activeTab === 'demand' && renderDemand()}
      {activeTab === 'routes' && renderRoutes()}
      {activeTab === 'costs' && renderCosts()}
      {activeTab === 'maintenance' && renderMaintenance()}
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
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    gap: 4,
  },
  refreshButtonText: {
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
    paddingVertical: 12,
    gap: 4,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.accent,
  },
  tabText: {
    fontSize: 10,
    fontWeight: '600',
  },
  modelsContainer: {
    flex: 1,
    padding: 16,
  },
  modelsHeader: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  modelsSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  modelCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  modelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  modelInfo: {
    flex: 1,
  },
  modelTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  modelName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  modelType: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  modelStatus: {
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
  modelMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modelMetric: {
    alignItems: 'center',
  },
  modelMetricValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  modelMetricLabel: {
    fontSize: 10,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  accuracyBar: {
    height: 4,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 2,
    overflow: 'hidden',
  },
  accuracyBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  demandContainer: {
    flex: 1,
    padding: 16,
  },
  demandHeader: {
    marginBottom: 24,
  },
  demandSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  forecastCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  forecastHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  forecastPeriod: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  confidenceContainer: {
    alignItems: 'center',
  },
  confidenceValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#34C759',
  },
  confidenceLabel: {
    fontSize: 10,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  volumePrediction: {
    alignItems: 'center',
    marginBottom: 16,
  },
  volumeValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  volumeLabel: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  factorsSection: {
    marginBottom: 16,
  },
  factorsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  factorsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  factorBadge: {
    backgroundColor: theme.colors.background.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  factorText: {
    fontSize: 10,
    color: theme.colors.text.secondary,
  },
  recommendationSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  recommendationText: {
    flex: 1,
    fontSize: 12,
    color: theme.colors.text.primary,
    lineHeight: 16,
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
  improvementBadge: {
    backgroundColor: '#34C759',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  improvementText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  efficiencyComparison: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  efficiencyItem: {
    alignItems: 'center',
  },
  efficiencyValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  efficiencyLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  recommendationsSection: {
    gap: 8,
  },
  recommendationsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  recommendationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  recommendationItemText: {
    flex: 1,
    fontSize: 12,
    color: theme.colors.text.primary,
    lineHeight: 16,
  },
  costsContainer: {
    flex: 1,
    padding: 16,
  },
  costsHeader: {
    marginBottom: 24,
  },
  costsSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  costCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  costHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  costCategory: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  trendBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  trendText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  costComparison: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  costItem: {
    alignItems: 'center',
  },
  costValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  costLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  varianceSection: {
    alignItems: 'center',
    marginBottom: 16,
  },
  varianceText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  maintenanceContainer: {
    flex: 1,
    padding: 16,
  },
  maintenanceHeader: {
    marginBottom: 24,
  },
  maintenanceSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  alertCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  alertInfo: {
    flex: 1,
  },
  vehicleName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  vehicleId: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  severityText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  alertDetails: {
    gap: 8,
    marginBottom: 16,
  },
  alertDetail: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  alertDetailLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  alertDetailValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  actionSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 12,
  },
  actionText: {
    flex: 1,
    fontSize: 12,
    color: theme.colors.text.primary,
    lineHeight: 16,
  },
  confidenceBar: {
    height: 4,
    backgroundColor: theme.colors.background.primary,
    borderRadius: 2,
    overflow: 'hidden',
  },
  confidenceBarFill: {
    height: '100%',
    borderRadius: 2,
  },
});
