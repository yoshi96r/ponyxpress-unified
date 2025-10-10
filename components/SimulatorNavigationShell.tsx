/**
 * Simulator Navigation Shell
 * Provides navigation controls and flow management for simulator mode
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import {
  Play,
  Pause,
  Square,
  SkipForward,
  SkipBack,
  Settings,
  Navigation,
  Eye,
  Clock,
  Users,
  X,
  ChevronRight,
} from 'lucide-react-native';
import SimulatorModeService, { UserFlow, FlowStep, SimulatorState } from '@/services/SimulatorModeService';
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

interface SimulatorNavigationShellProps {
  children: React.ReactNode;
}

export default function SimulatorNavigationShell({ children }: SimulatorNavigationShellProps) {
  const [simulatorState, setSimulatorState] = useState<SimulatorState | null>(null);
  const [showFlowSelector, setShowFlowSelector] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showStepDetails, setShowStepDetails] = useState(false);
  const simulator = SimulatorModeService.getInstance();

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

  if (!simulatorState?.isActive) {
    return <>{children}</>;
  }

  const handleStartFlow = async (flowId: string) => {
    try {
      await simulator.startFlow(flowId);
      setShowFlowSelector(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to start flow');
    }
  };

  const handleAutoFlow = async () => {
    if (simulatorState.isAutoRunning) {
      simulator.stopAutoFlow();
    } else {
      if (!simulatorState.currentFlow) {
        setShowFlowSelector(true);
        return;
      }
      await simulator.startAutoFlow();
    }
  };

  const handleStepForward = async () => {
    await simulator.nextStep();
  };

  const handleStepBack = async () => {
    await simulator.previousStep();
  };

  const handleStop = async () => {
    simulator.stopAutoFlow();
  };

  const currentStep = simulator.getCurrentStep();
  const currentFlow = simulator.getCurrentFlow();
  const progress = currentFlow 
    ? (simulatorState.currentStepIndex / currentFlow.steps.length) * 100 
    : 0;

  return (
    <View style={styles.container}>
      {children}
      
      {/* Simulator Control Bar */}
      <View style={styles.controlBar}>
        <View style={styles.controlSection}>
          {/* Flow Info */}
          <TouchableOpacity 
            style={styles.flowInfo}
            onPress={() => setShowStepDetails(true)}
          >
            <Text style={styles.flowName}>
              {currentFlow?.name || 'No Flow Selected'}
            </Text>
            {currentStep && (
              <Text style={styles.stepName}>
                Step {simulatorState.currentStepIndex + 1}: {currentStep.name}
              </Text>
            )}
          </TouchableOpacity>

          {/* Progress Bar */}
          {currentFlow && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${progress}%` }]} />
              </View>
              <Text style={styles.progressText}>
                {simulatorState.currentStepIndex}/{currentFlow.steps.length}
              </Text>
            </View>
          )}
        </View>

        {/* Control Buttons */}
        <View style={styles.controls}>
          <TouchableOpacity 
            style={styles.controlButton}
            onPress={handleStepBack}
            disabled={simulatorState.currentStepIndex === 0}
          >
            <SkipBack size={20} color={Colors.white} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.controlButton, styles.primaryButton]}
            onPress={handleAutoFlow}
          >
            {simulatorState.isAutoRunning ? (
              <Pause size={24} color={Colors.white} />
            ) : (
              <Play size={24} color={Colors.white} />
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.controlButton}
            onPress={handleStepForward}
            disabled={!currentFlow || simulatorState.currentStepIndex >= currentFlow.steps.length}
          >
            <SkipForward size={20} color={Colors.white} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.controlButton}
            onPress={handleStop}
          >
            <Square size={20} color={Colors.white} />
          </TouchableOpacity>
        </View>

        {/* Settings */}
        <View style={styles.settingsSection}>
          <TouchableOpacity 
            style={styles.settingsButton}
            onPress={() => setShowFlowSelector(true)}
          >
            <Navigation size={20} color={Colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingsButton}
            onPress={() => setShowSettings(true)}
          >
            <Settings size={20} color={Colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Flow Selector Modal */}
      <Modal
        visible={showFlowSelector}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select User Flow</Text>
            <TouchableOpacity onPress={() => setShowFlowSelector(false)}>
              <X size={24} color={Colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.flowList}>
            {simulator.getAvailableFlows().map((flow) => (
              <TouchableOpacity
                key={flow.id}
                style={styles.flowItem}
                onPress={() => handleStartFlow(flow.id)}
              >
                <View style={styles.flowHeader}>
                  <Text style={styles.flowTitle}>{flow.name}</Text>
                  <View style={styles.flowMeta}>
                    <Users size={16} color={Colors.textSecondary} />
                    <Text style={styles.flowUserType}>{flow.userType}</Text>
                    <Clock size={16} color={Colors.textSecondary} />
                    <Text style={styles.flowDuration}>{flow.estimatedDuration}m</Text>
                  </View>
                </View>
                <Text style={styles.flowDescription}>{flow.description}</Text>
                <View style={styles.flowSteps}>
                  <Text style={styles.stepsLabel}>
                    {flow.steps.length} steps
                  </Text>
                  <ChevronRight size={16} color={Colors.primary} />
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </Modal>

      {/* Settings Modal */}
      <Modal
        visible={showSettings}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Simulator Settings</Text>
            <TouchableOpacity onPress={() => setShowSettings(false)}>
              <X size={24} color={Colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.settingsList}>
            <View style={styles.settingItem}>
              <Text style={styles.settingLabel}>Auto Flow</Text>
              <Switch
                value={simulatorState.config.autoFlow}
                onValueChange={(value) => {
                  // Update config
                }}
              />
            </View>

            <View style={styles.settingItem}>
              <Text style={styles.settingLabel}>Flow Speed</Text>
              <View style={styles.speedButtons}>
                {['slow', 'normal', 'fast'].map((speed) => (
                  <TouchableOpacity
                    key={speed}
                    style={[
                      styles.speedButton,
                      simulatorState.config.flowSpeed === speed && styles.speedButtonActive
                    ]}
                    onPress={() => {
                      // Update speed
                    }}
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

            <View style={styles.settingItem}>
              <Text style={styles.settingLabel}>Enable Notifications</Text>
              <Switch
                value={simulatorState.config.enableNotifications}
                onValueChange={(value) => {
                  // Update config
                }}
              />
            </View>

            <View style={styles.settingItem}>
              <Text style={styles.settingLabel}>Location Simulation</Text>
              <Switch
                value={simulatorState.config.enableLocationSimulation}
                onValueChange={(value) => {
                  // Update config
                }}
              />
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Step Details Modal */}
      <Modal
        visible={showStepDetails}
        animationType="fade"
        transparent
      >
        <View style={styles.overlay}>
          <View style={styles.stepDetailsContainer}>
            <View style={styles.stepDetailsHeader}>
              <Text style={styles.stepDetailsTitle}>Current Step</Text>
              <TouchableOpacity onPress={() => setShowStepDetails(false)}>
                <X size={20} color={Colors.text} />
              </TouchableOpacity>
            </View>
            
            {currentStep && (
              <View style={styles.stepDetails}>
                <Text style={styles.stepName}>{currentStep.name}</Text>
                <Text style={styles.stepDescription}>{currentStep.description}</Text>
                <Text style={styles.stepScreen}>Screen: {currentStep.screen}</Text>
                {currentStep.action && (
                  <Text style={styles.stepAction}>Action: {currentStep.action}</Text>
                )}
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  controlBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  controlSection: {
    flex: 1,
  },
  flowInfo: {
    marginBottom: 8,
  },
  flowName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  stepName: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    marginRight: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: Colors.textSecondary,
    minWidth: 40,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
  },
  controlButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.textSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  settingsSection: {
    flexDirection: 'row',
  },
  settingsButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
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
  flowList: {
    flex: 1,
    padding: 16,
  },
  flowItem: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  flowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  flowTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    flex: 1,
  },
  flowMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flowUserType: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginLeft: 4,
    marginRight: 12,
  },
  flowDuration: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginLeft: 4,
  },
  flowDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  flowSteps: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepsLabel: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '500',
  },
  settingsList: {
    flex: 1,
    padding: 16,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  settingLabel: {
    fontSize: 16,
    color: Colors.text,
  },
  speedButtons: {
    flexDirection: 'row',
  },
  speedButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: Colors.backgroundSecondary,
    marginLeft: 8,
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
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepDetailsContainer: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    margin: 20,
    maxWidth: 300,
  },
  stepDetailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  stepDetailsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  stepDetails: {
    padding: 16,
  },
  stepDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginVertical: 8,
  },
  stepScreen: {
    fontSize: 12,
    color: Colors.primary,
    marginTop: 8,
  },
  stepAction: {
    fontSize: 12,
    color: Colors.success,
    marginTop: 4,
  },
});
