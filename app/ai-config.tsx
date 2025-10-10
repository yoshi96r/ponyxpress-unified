import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  Alert,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { ArrowLeft, Brain, Settings, Zap, Target, BarChart3, Shield } from 'lucide-react-native';

interface AIModel {
  id: string;
  name: string;
  type: 'computer_vision' | 'nlp' | 'predictive' | 'optimization';
  enabled: boolean;
  accuracy: number;
  performance: number;
  description: string;
  settings: {
    threshold: number;
    batchSize: number;
    learningRate: number;
  };
}

interface AIMetrics {
  totalPredictions: number;
  accuracy: number;
  responseTime: number;
  costSavings: number;
}

export default function AIConfigScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState('models');
  const [models, setModels] = useState<AIModel[]>([]);
  const [metrics, setMetrics] = useState<AIMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  const styles = createStyles(theme);

  useEffect(() => {
    loadAIConfiguration();
  }, []);

  const loadAIConfiguration = async () => {
    try {
      setLoading(true);
      
      // Mock AI models data
      const mockModels: AIModel[] = [
        {
          id: 'cv-001',
          name: 'Package Damage Detection',
          type: 'computer_vision',
          enabled: true,
          accuracy: 94.2,
          performance: 87.5,
          description: 'Automatically detects package damage using computer vision',
          settings: {
            threshold: 0.85,
            batchSize: 32,
            learningRate: 0.001,
          },
        },
        {
          id: 'nlp-001',
          name: 'Customer Sentiment Analysis',
          type: 'nlp',
          enabled: true,
          accuracy: 91.8,
          performance: 92.3,
          description: 'Analyzes customer feedback sentiment for service improvement',
          settings: {
            threshold: 0.75,
            batchSize: 64,
            learningRate: 0.0005,
          },
        },
        {
          id: 'pred-001',
          name: 'Delivery Time Prediction',
          type: 'predictive',
          enabled: false,
          accuracy: 88.7,
          performance: 85.1,
          description: 'Predicts accurate delivery times based on historical data',
          settings: {
            threshold: 0.80,
            batchSize: 128,
            learningRate: 0.002,
          },
        },
        {
          id: 'opt-001',
          name: 'Route Optimization',
          type: 'optimization',
          enabled: true,
          accuracy: 96.5,
          performance: 94.8,
          description: 'Optimizes delivery routes using machine learning algorithms',
          settings: {
            threshold: 0.90,
            batchSize: 16,
            learningRate: 0.001,
          },
        },
      ];

      // Mock metrics data
      const mockMetrics: AIMetrics = {
        totalPredictions: 125847,
        accuracy: 92.8,
        responseTime: 145,
        costSavings: 34250,
      };

      setModels(mockModels);
      setMetrics(mockMetrics);
    } catch (error) {
      console.error('Error loading AI configuration:', error);
      Alert.alert('Error', 'Failed to load AI configuration');
    } finally {
      setLoading(false);
    }
  };

  const toggleModel = (modelId: string) => {
    setModels(prev => prev.map(model => 
      model.id === modelId 
        ? { ...model, enabled: !model.enabled }
        : model
    ));
  };

  const updateModelSettings = (modelId: string, settings: Partial<AIModel['settings']>) => {
    setModels(prev => prev.map(model => 
      model.id === modelId 
        ? { ...model, settings: { ...model.settings, ...settings } }
        : model
    ));
  };

  const getModelIcon = (type: AIModel['type']) => {
    switch (type) {
      case 'computer_vision': return <Target size={24} color={theme.colors.primary} />;
      case 'nlp': return <Brain size={24} color={theme.colors.primary} />;
      case 'predictive': return <BarChart3 size={24} color={theme.colors.primary} />;
      case 'optimization': return <Zap size={24} color={theme.colors.primary} />;
      default: return <Settings size={24} color={theme.colors.primary} />;
    }
  };

  const renderHeader = () => (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <ArrowLeft size={24} color={theme.colors.text.primary} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>AI Configuration</Text>
      <View style={styles.headerRight} />
    </View>
  );

  const renderTabs = () => (
    <View style={styles.tabContainer}>
      {[
        { id: 'models', label: 'AI Models', icon: Brain },
        { id: 'metrics', label: 'Metrics', icon: BarChart3 },
        { id: 'settings', label: 'Settings', icon: Settings },
      ].map((tab) => (
        <TouchableOpacity
          key={tab.id}
          style={[styles.tab, activeTab === tab.id && styles.activeTab]}
          onPress={() => setActiveTab(tab.id)}
        >
          <tab.icon size={20} color={activeTab === tab.id ? theme.colors.primary : theme.colors.text.secondary} />
          <Text style={[styles.tabText, activeTab === tab.id && styles.activeTabText]}>
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderModels = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      {models.map((model) => (
        <View key={model.id} style={styles.modelCard}>
          <View style={styles.modelHeader}>
            <View style={styles.modelInfo}>
              {getModelIcon(model.type)}
              <View style={styles.modelDetails}>
                <Text style={styles.modelName}>{model.name}</Text>
                <Text style={styles.modelDescription}>{model.description}</Text>
              </View>
            </View>
            <Switch
              value={model.enabled}
              onValueChange={() => toggleModel(model.id)}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
            />
          </View>
          
          <View style={styles.modelMetrics}>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Accuracy</Text>
              <Text style={styles.metricValue}>{model.accuracy}%</Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Performance</Text>
              <Text style={styles.metricValue}>{model.performance}%</Text>
            </View>
          </View>

          {model.enabled && (
            <View style={styles.modelSettings}>
              <Text style={styles.settingsTitle}>Model Settings</Text>
              
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Threshold</Text>
                <TextInput
                  style={styles.settingInput}
                  value={model.settings.threshold.toString()}
                  onChangeText={(value) => updateModelSettings(model.id, { threshold: parseFloat(value) || 0 })}
                  keyboardType="numeric"
                />
              </View>
              
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Batch Size</Text>
                <TextInput
                  style={styles.settingInput}
                  value={model.settings.batchSize.toString()}
                  onChangeText={(value) => updateModelSettings(model.id, { batchSize: parseInt(value) || 0 })}
                  keyboardType="numeric"
                />
              </View>
              
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Learning Rate</Text>
                <TextInput
                  style={styles.settingInput}
                  value={model.settings.learningRate.toString()}
                  onChangeText={(value) => updateModelSettings(model.id, { learningRate: parseFloat(value) || 0 })}
                  keyboardType="numeric"
                />
              </View>
            </View>
          )}
        </View>
      ))}
    </ScrollView>
  );

  const renderMetrics = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      {metrics && (
        <View style={styles.metricsContainer}>
          <View style={styles.metricCard}>
            <Text style={styles.metricCardTitle}>Total Predictions</Text>
            <Text style={styles.metricCardValue}>{metrics.totalPredictions.toLocaleString()}</Text>
          </View>
          
          <View style={styles.metricCard}>
            <Text style={styles.metricCardTitle}>Overall Accuracy</Text>
            <Text style={styles.metricCardValue}>{metrics.accuracy}%</Text>
          </View>
          
          <View style={styles.metricCard}>
            <Text style={styles.metricCardTitle}>Avg Response Time</Text>
            <Text style={styles.metricCardValue}>{metrics.responseTime}ms</Text>
          </View>
          
          <View style={styles.metricCard}>
            <Text style={styles.metricCardTitle}>Cost Savings</Text>
            <Text style={styles.metricCardValue}>${metrics.costSavings.toLocaleString()}</Text>
          </View>
        </View>
      )}
    </ScrollView>
  );

  const renderSettings = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.settingsContainer}>
        <View style={styles.settingSection}>
          <Text style={styles.sectionTitle}>General Settings</Text>
          
          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Auto-retrain Models</Text>
            <Switch
              value={true}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
            />
          </View>
          
          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Enable Logging</Text>
            <Switch
              value={true}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
            />
          </View>
        </View>
        
        <View style={styles.settingSection}>
          <Text style={styles.sectionTitle}>Performance</Text>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Max Concurrent Requests</Text>
            <TextInput
              style={styles.settingInput}
              value="100"
              keyboardType="numeric"
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Cache Duration (hours)</Text>
            <TextInput
              style={styles.settingInput}
              value="24"
              keyboardType="numeric"
            />
          </View>
        </View>
      </View>
    </ScrollView>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.loadingText}>Loading AI Configuration...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderHeader()}
      {renderTabs()}
      
      {activeTab === 'models' && renderModels()}
      {activeTab === 'metrics' && renderMetrics()}
      {activeTab === 'settings' && renderSettings()}
    </View>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    textAlign: 'center',
  },
  headerRight: {
    width: 40,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text.secondary,
  },
  activeTabText: {
    color: theme.colors.primary,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  loadingText: {
    fontSize: 16,
    color: theme.colors.text.secondary,
  },
  modelCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  modelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modelInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  modelDetails: {
    flex: 1,
  },
  modelName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  modelDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  modelMetrics: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  metric: {
    flex: 1,
  },
  metricLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  modelSettings: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: 12,
  },
  settingsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  settingLabel: {
    fontSize: 14,
    color: theme.colors.text.primary,
    flex: 1,
  },
  settingInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: theme.colors.text.primary,
    backgroundColor: theme.colors.background,
    minWidth: 80,
    textAlign: 'center',
  },
  metricsContainer: {
    gap: 16,
  },
  metricCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  metricCardTitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
  metricCardValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  settingsContainer: {
    gap: 24,
  },
  settingSection: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
});
