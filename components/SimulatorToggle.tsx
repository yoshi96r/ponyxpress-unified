/**
 * Simulator Toggle Component
 * Quick toggle for enabling/disabling simulator mode
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { Play, Settings, Eye } from 'lucide-react-native';
import { router } from 'expo-router';
import SimulatorModeService, { SimulatorState } from '@/services/SimulatorModeService';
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

interface SimulatorToggleProps {
  style?: any;
  compact?: boolean;
}

export default function SimulatorToggle({ style, compact = false }: SimulatorToggleProps) {
  const [simulatorState, setSimulatorState] = useState<SimulatorState | null>(null);
  const [isToggling, setIsToggling] = useState(false);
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

  const handleToggle = async () => {
    setIsToggling(true);
    try {
      const isActive = await simulator.toggleSimulatorMode();
      
      if (isActive) {
        Alert.alert(
          'Simulator Mode Activated',
          'Demo mode is now active with mock data. You can start user flows or navigate manually.',
          [
            { text: 'Start Flow', onPress: () => router.push('/simulator-control' as any) },
            { text: 'Continue', style: 'cancel' },
          ]
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to toggle simulator mode');
    } finally {
      setIsToggling(false);
    }
  };

  const handleOpenControl = () => {
    router.push('/simulator-control' as any);
  };

  const handleQuickStart = async () => {
    try {
      // Start the most common flow
      await simulator.startFlow('complete_delivery_flow');
      await simulator.startAutoFlow();
      
      Alert.alert(
        'Auto-Flow Started',
        'The complete delivery workflow is now running automatically. Watch the bottom control bar for progress.',
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to start auto-flow');
    }
  };

  if (compact) {
    return (
      <View style={[styles.compactContainer, style]}>
        <Switch
          value={simulatorState?.isActive || false}
          onValueChange={handleToggle}
          disabled={isToggling}
          trackColor={{ false: Colors.border, true: Colors.primary }}
          thumbColor={simulatorState?.isActive ? Colors.white : Colors.textSecondary}
        />
        <Text style={styles.compactLabel}>Demo</Text>
        
        {simulatorState?.isActive && (
          <TouchableOpacity
            style={styles.compactButton}
            onPress={handleOpenControl}
          >
            <Settings size={16} color={Colors.primary} />
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Simulator Mode</Text>
          <View style={[
            styles.statusDot,
            { backgroundColor: simulatorState?.isActive ? Colors.success : Colors.textSecondary }
          ]} />
        </View>
        
        <Switch
          value={simulatorState?.isActive || false}
          onValueChange={handleToggle}
          disabled={isToggling}
          trackColor={{ false: Colors.border, true: Colors.primary }}
          thumbColor={simulatorState?.isActive ? Colors.white : Colors.textSecondary}
        />
      </View>

      {simulatorState?.isActive && (
        <View style={styles.controls}>
          <Text style={styles.description}>
            Demo mode active with mock data. Explore all features without backend APIs.
          </Text>
          
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleQuickStart}
            >
              <Play size={16} color={Colors.white} />
              <Text style={styles.actionButtonText}>Quick Start</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.actionButton, styles.secondaryButton]}
              onPress={handleOpenControl}
            >
              <Settings size={16} color={Colors.primary} />
              <Text style={[styles.actionButtonText, styles.secondaryButtonText]}>
                Control Panel
              </Text>
            </TouchableOpacity>
          </View>

          {simulatorState.currentFlow && (
            <View style={styles.currentFlow}>
              <Text style={styles.currentFlowLabel}>Active Flow:</Text>
              <Text style={styles.currentFlowName}>{simulatorState.currentFlow.name}</Text>
              {simulatorState.isAutoRunning && (
                <View style={styles.runningIndicator}>
                  <View style={styles.runningDot} />
                  <Text style={styles.runningText}>Auto-Running</Text>
                </View>
              )}
            </View>
          )}
        </View>
      )}

      {!simulatorState?.isActive && (
        <Text style={styles.inactiveDescription}>
          Enable simulator mode to demo all features with mock data
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  compactLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  compactButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controls: {
    marginTop: 8,
  },
  description: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  inactiveDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
    flex: 1,
  },
  secondaryButton: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.white,
  },
  secondaryButtonText: {
    color: Colors.primary,
  },
  currentFlow: {
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  currentFlowLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  currentFlowName: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: 4,
  },
  runningIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  runningDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.success,
  },
  runningText: {
    fontSize: 12,
    color: Colors.success,
    fontWeight: '500',
  },
});
