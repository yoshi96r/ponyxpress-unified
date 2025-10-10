/**
 * Debug Configuration for PonyXpress App
 * Enhanced debugging and logging for development
 */

// Enable debug mode globally
global.__DEV__ = true;

// Enhanced console logging
const originalLog = console.log;
const originalError = console.error;
const originalWarn = console.warn;

console.log = (...args) => {
  const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
  originalLog(`[${timestamp}] 📝`, ...args);
};

console.error = (...args) => {
  const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
  originalError(`[${timestamp}] ❌`, ...args);
};

console.warn = (...args) => {
  const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
  originalWarn(`[${timestamp}] ⚠️`, ...args);
};

// Debug utilities
global.debugUtils = {
  // Log simulator state
  logSimulatorState: () => {
    try {
      const SimulatorModeService = require('./services/SimulatorModeService').default;
      const simulator = SimulatorModeService.getInstance();
      const state = simulator.getState();
      console.log('🎭 [DEBUG] Simulator State:', {
        isActive: state.isActive,
        currentFlow: state.currentFlow?.name || 'None',
        currentStep: simulator.getCurrentStep()?.name || 'None',
        isAutoRunning: state.isAutoRunning,
        config: state.config,
      });
    } catch (error) {
      console.error('Failed to log simulator state:', error);
    }
  },

  // Log mock data
  logMockData: () => {
    try {
      const MockApiInterceptor = require('./services/MockApiInterceptor').default;
      const mockApi = MockApiInterceptor.getInstance();
      const data = mockApi.getMockData();
      console.log('🤖 [DEBUG] Mock Data:', {
        users: data.users?.length || 0,
        packages: data.packages?.length || 0,
        routes: data.routes?.length || 0,
        vehicles: data.vehicles?.length || 0,
      });
    } catch (error) {
      console.error('Failed to log mock data:', error);
    }
  },

  // Test simulator flows
  testSimulatorFlows: () => {
    try {
      const SimulatorModeService = require('./services/SimulatorModeService').default;
      const simulator = SimulatorModeService.getInstance();
      const flows = simulator.getAvailableFlows();
      console.log('🎮 [DEBUG] Available Flows:', flows.map(f => ({
        id: f.id,
        name: f.name,
        userType: f.userType,
        steps: f.steps.length,
      })));
    } catch (error) {
      console.error('Failed to test simulator flows:', error);
    }
  },

  // Clear all debug data
  clearDebugData: async () => {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      const keys = await AsyncStorage.getAllKeys();
      const debugKeys = keys.filter(key => 
        key.includes('simulator') || 
        key.includes('demo') || 
        key.includes('mock')
      );
      await AsyncStorage.multiRemove(debugKeys);
      console.log('🧹 [DEBUG] Cleared debug data:', debugKeys);
    } catch (error) {
      console.error('Failed to clear debug data:', error);
    }
  },
};

// Debug shortcuts for console
console.log('🐛 [DEBUG] Debug mode enabled! Available commands:');
console.log('  - debugUtils.logSimulatorState() - Show simulator state');
console.log('  - debugUtils.logMockData() - Show mock data stats');
console.log('  - debugUtils.testSimulatorFlows() - List available flows');
console.log('  - debugUtils.clearDebugData() - Clear all debug data');

// Export for use in app
module.exports = {
  enableDebugMode: () => {
    console.log('🐛 [DEBUG] Enhanced debug mode activated!');
  },
  
  logApiCall: (method, url, data) => {
    console.log(`🌐 [API] ${method} ${url}`, data ? { data } : '');
  },
  
  logSimulatorAction: (action, details) => {
    console.log(`🎭 [SIMULATOR] ${action}`, details || '');
  },
  
  logError: (context, error) => {
    console.error(`💥 [ERROR] ${context}:`, error);
  },
};
