/**
 * Simulator Control Panel
 * Main interface for managing simulator mode and flows
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Play,
  Pause,
  Square,
  Settings,
  RotateCcw,
  Eye,
  Users,
  Package,
  Truck,
  BarChart3,
  Clock,
  Zap,
  X,
  ChevronRight,
} from 'lucide-react-native';
import { router } from 'expo-router';
import SimulatorModeService, { UserFlow, SimulatorState } from '@/services/SimulatorModeService';
import MockApiInterceptor from '@/services/MockApiInterceptor';
import { LIGHT_THEME } from '@/constants/Theme';

const Colors = {
  primary: LIGHT_THEME.colors.primary[500],
  background: LIGHT_THEME.colors.background.primary,
  backgroundSecondary: LIGHT_THEME.colors.background.secondary,
  text: LIGHT_THEME.colors.text.primary,
  textSecondary: LIGHT_THEME.colors.text.secondary,
  white: LIGHT_THEME.colors.white,
  success: LIGHT_THEME.colors.success[500],
  warning: LIGHT_THEME.colors.warning[500],
  error: LIGHT_THEME.colors.error[500],
  border: LIGHT_THEME.colors.border.primary,
};

export default function SimulatorControlScreen() {
  const [simulatorState, setSimulatorState] = useState<SimulatorState | null>(null);
  const [showFlowDetails, setShowFlowDetails] = useState<UserFlow | null>(null);
  const [isInitializing, setIsInitializing] = useState(false);
  const simulator = SimulatorModeService.getInstance();
  const mockApi = MockApiInterceptor.getInstance();

  useEffect(() => {
    const handleStateChange = (state: SimulatorState) => {
      setSimulatorState(state);
    };

    simulator.addListener(handleStateChange);
    setSimulatorState(simulator.getState());

    return () => {
      simulator.removeListener(handleStateChange);
    };
  }, []);

  const handleToggleSimulator = async () => {
    setIsInitializing(true);
    try {
      const isActive = await simulator.toggleSimulatorMode();
      if (isActive) {
        Alert.alert(
          'Simulator Mode Activated',
          'You can now explore all app features with mock data. Real API calls are disabled.',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert(
          'Simulator Mode Deactivated',
          'Real API calls are now enabled. Mock data is disabled.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to toggle simulator mode');
    } finally {
      setIsInitializing(false);
    }
  };

  const handleStartFlow = async (flow: UserFlow) => {
    try {
      await simulator.startFlow(flow.id);
      Alert.alert(
        'Flow Started',
        `${flow.name} flow is ready. You can now navigate manually or start auto-flow.`,
        [
          { text: 'Manual Navigation', onPress: () => navigateToFirstStep(flow) },
          { text: 'Start Auto-Flow', onPress: () => startAutoFlow() },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to start flow');
    }
  };

  const startAutoFlow = async () => {
    try {
      await simulator.startAutoFlow();
    } catch (error) {
      Alert.alert('Error', 'Failed to start auto-flow');
    }
  };

  const navigateToFirstStep = (flow: UserFlow) => {
    if (flow.steps.length > 0) {
      const firstStep = flow.steps[0];
      router.push(firstStep.screen as any);
    }
  };

  const handleStopFlow = () => {
    simulator.stopAutoFlow();
    Alert.alert('Flow Stopped', 'Auto-flow has been stopped. You can continue manually.');
  };

  const handleResetMockData = async () => {
    Alert.alert(
      'Reset Mock Data',
      'This will regenerate all mock data. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await mockApi.resetMockData();
            Alert.alert('Success', 'Mock data has been reset');
          },
        },
      ]
    );
  };

  const getFlowIcon = (flow: UserFlow) => {
    switch (flow.userType) {
      case 'driver':
        return Truck;
      case 'admin':
        return BarChart3;
      default:
        return Package;
    }
  };

  const getStatusColor = (isActive: boolean, isRunning: boolean) => {
    if (!isActive) return Colors.textSecondary;
    if (isRunning) return Colors.success;
    return Colors.warning;
  };

  const currentFlow = simulator.getCurrentFlow();
  const currentStep = simulator.getCurrentStep();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Simulator Control Panel</Text>
          <Text style={styles.subtitle}>
            Manage demo mode and automated user flows
          </Text>
        </View>

        {/* Simulator Status */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Simulator Status</Text>
            <View style={[
              styles.statusIndicator,
              { backgroundColor: getStatusColor(
                simulatorState?.isActive || false,
                simulatorState?.isAutoRunning || false
              )}
            ]} />
          </View>

          <View style={styles.statusCard}>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Mode:</Text>
              <Text style={styles.statusValue}>
                {simulatorState?.isActive ? 'Active' : 'Inactive'}
              </Text>
            </View>
            
            {simulatorState?.isActive && (
              <>
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>Current Flow:</Text>
                  <Text style={styles.statusValue}>
                    {currentFlow?.name || 'None'}
                  </Text>
                </View>
                
                {currentStep && (
                  <View style={styles.statusRow}>
                    <Text style={styles.statusLabel}>Current Step:</Text>
                    <Text style={styles.statusValue}>
                      {currentStep.name}
                    </Text>
                  </View>
                )}
                
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>Auto-Running:</Text>
                  <Text style={styles.statusValue}>
                    {simulatorState.isAutoRunning ? 'Yes' : 'No'}
                  </Text>
                </View>
              </>
            )}
          </View>

          <TouchableOpacity
            style={[
              styles.toggleButton,
              simulatorState?.isActive && styles.toggleButtonActive
            ]}
            onPress={handleToggleSimulator}
            disabled={isInitializing}
          >
            <Text style={[
              styles.toggleButtonText,
              simulatorState?.isActive && styles.toggleButtonTextActive
            ]}>
              {isInitializing 
                ? 'Initializing...' 
                : simulatorState?.isActive 
                  ? 'Deactivate Simulator' 
                  : 'Activate Simulator'
              }
            </Text>
          </TouchableOpacity>
        </View>

        {/* Flow Controls */}
        {simulatorState?.isActive && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Flow Controls</Text>
            
            {currentFlow && (
              <View style={styles.currentFlowCard}>
                <Text style={styles.currentFlowTitle}>{currentFlow.name}</Text>
                <Text style={styles.currentFlowDescription}>
                  {currentFlow.description}
                </Text>
                
                <View style={styles.flowControls}>
                  <TouchableOpacity
                    style={[
                      styles.controlButton,
                      simulatorState.isAutoRunning && styles.controlButtonActive
                    ]}
                    onPress={simulatorState.isAutoRunning ? handleStopFlow : startAutoFlow}
                  >
                    {simulatorState.isAutoRunning ? (
                      <Pause size={20} color={Colors.white} />
                    ) : (
                      <Play size={20} color={Colors.white} />
                    )}
                    <Text style={styles.controlButtonText}>
                      {simulatorState.isAutoRunning ? 'Stop' : 'Auto-Run'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.controlButton}
                    onPress={() => navigateToFirstStep(currentFlow)}
                  >
                    <Eye size={20} color={Colors.white} />
                    <Text style={styles.controlButtonText}>Manual</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        )}

        {/* Available Flows */}
        {simulatorState?.isActive && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Available Flows</Text>
            
            {simulator.getAvailableFlows().map((flow) => {
              const IconComponent = getFlowIcon(flow);
              const isActive = currentFlow?.id === flow.id;
              
              return (
                <TouchableOpacity
                  key={flow.id}
                  style={[styles.flowCard, isActive && styles.flowCardActive]}
                  onPress={() => setShowFlowDetails(flow)}
                >
                  <View style={styles.flowHeader}>
                    <View style={styles.flowIcon}>
                      <IconComponent size={24} color={Colors.primary} />
                    </View>
                    <View style={styles.flowInfo}>
                      <Text style={styles.flowTitle}>{flow.name}</Text>
                      <Text style={styles.flowMeta}>
                        {flow.userType} • {flow.estimatedDuration}m • {flow.steps.length} steps
                      </Text>
                    </View>
                    <ChevronRight size={20} color={Colors.textSecondary} />
                  </View>
                  
                  <Text style={styles.flowDescription}>
                    {flow.description}
                  </Text>
                  
                  {!isActive && (
                    <TouchableOpacity
                      style={styles.startFlowButton}
                      onPress={() => handleStartFlow(flow)}
                    >
                      <Text style={styles.startFlowButtonText}>Start Flow</Text>
                    </TouchableOpacity>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Settings */}
        {simulatorState?.isActive && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Settings</Text>
            
            <View style={styles.settingsCard}>
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Flow Speed</Text>
                <View style={styles.speedButtons}>
                  {['slow', 'normal', 'fast'].map((speed) => (
                    <TouchableOpacity
                      key={speed}
                      style={[
                        styles.speedButton,
                        simulatorState.config.flowSpeed === speed && styles.speedButtonActive
                      ]}
                    >
                      <Text style={[
                        styles.speedButtonText,
                        simulatorState.config.flowSpeed === speed && styles.speedButtonTextActive
                      ]}>
                        {speed}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Enable Notifications</Text>
                <Switch
                  value={simulatorState.config.enableNotifications}
                  onValueChange={() => {}}
                />
              </View>

              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Location Simulation</Text>
                <Switch
                  value={simulatorState.config.enableLocationSimulation}
                  onValueChange={() => {}}
                />
              </View>
            </View>

            <TouchableOpacity
              style={styles.resetButton}
              onPress={handleResetMockData}
            >
              <RotateCcw size={20} color={Colors.error} />
              <Text style={styles.resetButtonText}>Reset Mock Data</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Flow Details Modal */}
      <Modal
        visible={!!showFlowDetails}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        {showFlowDetails && (
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{showFlowDetails.name}</Text>
              <TouchableOpacity onPress={() => setShowFlowDetails(null)}>
                <X size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent}>
              <Text style={styles.modalDescription}>
                {showFlowDetails.description}
              </Text>

              <View style={styles.modalMeta}>
                <View style={styles.metaItem}>
                  <Users size={16} color={Colors.textSecondary} />
                  <Text style={styles.metaText}>{showFlowDetails.userType}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Clock size={16} color={Colors.textSecondary} />
                  <Text style={styles.metaText}>{showFlowDetails.estimatedDuration}m</Text>
                </View>
              </View>

              <Text style={styles.stepsTitle}>Flow Steps</Text>
              {showFlowDetails.steps.map((step, index) => (
                <View key={step.id} style={styles.stepItem}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>{index + 1}</Text>
                  </View>
                  <View style={styles.stepContent}>
                    <Text style={styles.stepName}>{step.name}</Text>
                    <Text style={styles.stepDescription}>{step.description}</Text>
                    <Text style={styles.stepScreen}>Screen: {step.screen}</Text>
                  </View>
                </View>
              ))}

              <TouchableOpacity
                style={styles.startModalFlowButton}
                onPress={() => {
                  setShowFlowDetails(null);
                  handleStartFlow(showFlowDetails);
                }}
              >
                <Text style={styles.startModalFlowButtonText}>Start This Flow</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        )}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
    flex: 1,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statusCard: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
  },
  toggleButton: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.border,
  },
  toggleButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  toggleButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  toggleButtonTextActive: {
    color: Colors.white,
  },
  currentFlowCard: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  currentFlowTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  currentFlowDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 16,
  },
  flowControls: {
    flexDirection: 'row',
    gap: 12,
  },
  controlButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  controlButtonActive: {
    backgroundColor: Colors.error,
  },
  controlButtonText: {
    color: Colors.white,
    fontWeight: '500',
  },
  flowCard: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  flowCardActive: {
    borderColor: Colors.primary,
  },
  flowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  flowIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  flowInfo: {
    flex: 1,
  },
  flowTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  flowMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  flowDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  startFlowButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  startFlowButtonText: {
    color: Colors.white,
    fontWeight: '500',
  },
  settingsCard: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  settingLabel: {
    fontSize: 16,
    color: Colors.text,
  },
  speedButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  speedButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: Colors.background,
  },
  speedButtonActive: {
    backgroundColor: Colors.primary,
  },
  speedButtonText: {
    fontSize: 12,
    color: Colors.text,
    textTransform: 'capitalize',
  },
  speedButtonTextActive: {
    color: Colors.white,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  resetButtonText: {
    color: Colors.error,
    fontWeight: '500',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  modalDescription: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 16,
  },
  modalMeta: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  stepsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 16,
  },
  stepItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    color: Colors.white,
    fontWeight: '600',
  },
  stepContent: {
    flex: 1,
  },
  stepName: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  stepScreen: {
    fontSize: 12,
    color: Colors.primary,
  },
  startModalFlowButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  startModalFlowButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});
