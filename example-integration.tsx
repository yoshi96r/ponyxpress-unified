/**
 * Example Integration - How to use Simulator Mode
 * This shows how to integrate simulator mode into your existing app
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Import simulator components
import SimulatorToggle from '@/components/SimulatorToggle';
import SimulatorNavigationShell from '@/components/SimulatorNavigationShell';
import SimulatorModeService from '@/services/SimulatorModeService';
import SimulatorApiService from '@/services/SimulatorApiService';

// Import auto-flow scripts
import { quickStartDemo, presentationDemo, testDemo } from '@/scripts/auto-flow-demo';

export default function ExampleIntegrationScreen() {
  const simulator = SimulatorModeService.getInstance();

  useEffect(() => {
    // Example: Check if we're in a specific flow step
    const currentStep = simulator.getCurrentStep();
    if (currentStep?.screen === '/example-integration') {
      console.log('Simulator reached this screen:', currentStep.name);
      
      // You can execute step-specific actions here
      if (currentStep.action === 'show_alert') {
        Alert.alert('Demo Step', currentStep.description);
      }
    }
  }, []);

  // Example: Using the simulator-aware API service
  const loadData = async () => {
    try {
      // This will automatically use mock data when simulator is active
      const packages = await SimulatorApiService.getPackages();
      const routes = await SimulatorApiService.getRoutes();
      
      console.log('Loaded packages:', packages.data.length);
      console.log('Loaded routes:', routes.data.length);
      console.log('API Mode:', SimulatorApiService.getApiMode());
      
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  // Example: Quick demo functions
  const handleQuickDemo = async () => {
    try {
      await quickStartDemo();
      Alert.alert('Demo Started', 'Quick delivery demo is now running automatically!');
    } catch (error) {
      Alert.alert('Error', 'Failed to start demo');
    }
  };

  const handlePresentationDemo = async () => {
    try {
      await presentationDemo();
      Alert.alert('Presentation Demo', 'Slow-paced demo perfect for presentations is now running!');
    } catch (error) {
      Alert.alert('Error', 'Failed to start presentation demo');
    }
  };

  const handleTestDemo = async () => {
    try {
      await testDemo();
      Alert.alert('Test Demo', 'Fast demo for testing is now running!');
    } catch (error) {
      Alert.alert('Error', 'Failed to start test demo');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Simulator Mode Integration Example</Text>
        <Text style={styles.subtitle}>
          This screen demonstrates how to integrate simulator mode into your app
        </Text>

        {/* Simulator Toggle Component */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Simulator Toggle</Text>
          <Text style={styles.sectionDescription}>
            Add this component to any screen for quick simulator access:
          </Text>
          <SimulatorToggle />
        </View>

        {/* API Integration */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. API Integration</Text>
          <Text style={styles.sectionDescription}>
            Replace your API service with SimulatorApiService for automatic mock data:
          </Text>
          <TouchableOpacity style={styles.button} onPress={loadData}>
            <Text style={styles.buttonText}>Load Data (Auto Mock/Real)</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Demo Scripts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Quick Demo Scripts</Text>
          <Text style={styles.sectionDescription}>
            Use pre-built scripts for instant demos:
          </Text>
          
          <TouchableOpacity style={styles.button} onPress={handleQuickDemo}>
            <Text style={styles.buttonText}>Quick Start Demo</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={handlePresentationDemo}>
            <Text style={[styles.buttonText, styles.secondaryButtonText]}>Presentation Demo</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={handleTestDemo}>
            <Text style={[styles.buttonText, styles.secondaryButtonText]}>Test Demo</Text>
          </TouchableOpacity>
        </View>

        {/* Navigation Shell Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Navigation Shell</Text>
          <Text style={styles.sectionDescription}>
            The SimulatorNavigationShell is already wrapping this screen, providing:
          </Text>
          <View style={styles.featureList}>
            <Text style={styles.feature}>• Floating control bar (when simulator active)</Text>
            <Text style={styles.feature}>• Flow progress tracking</Text>
            <Text style={styles.feature}>• Step navigation controls</Text>
            <Text style={styles.feature}>• Flow selector modal</Text>
          </View>
        </View>

        {/* Integration Code Example */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. Code Integration</Text>
          <View style={styles.codeBlock}>
            <Text style={styles.codeText}>
              {`// 1. Wrap your app
<SimulatorNavigationShell>
  <YourApp />
</SimulatorNavigationShell>

// 2. Add toggle to screens
<SimulatorToggle />

// 3. Use simulator API
import SimulatorApiService from '@/services/SimulatorApiService';
const data = await SimulatorApiService.getPackages();

// 4. Quick demos
import { quickStartDemo } from '@/scripts/auto-flow-demo';
await quickStartDemo();`}
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginBottom: 8,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  secondaryButtonText: {
    color: '#007AFF',
  },
  featureList: {
    marginTop: 8,
  },
  feature: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  codeBlock: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  codeText: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#333',
    lineHeight: 16,
  },
});
