/**
 * Auto-Flow Demo Script
 * Automated script that runs the most common user flow
 */

import SimulatorModeService from '../services/SimulatorModeService';
import { router } from 'expo-router';

interface DemoConfig {
  flowId: string;
  speed: 'slow' | 'normal' | 'fast';
  enableNotifications: boolean;
  autoNavigate: boolean;
}

class AutoFlowDemo {
  private simulator: SimulatorModeService;
  private isRunning: boolean = false;

  constructor() {
    this.simulator = SimulatorModeService.getInstance();
  }

  /**
   * Run the complete delivery demo
   */
  async runCompleteDeliveryDemo(config: Partial<DemoConfig> = {}): Promise<void> {
    const defaultConfig: DemoConfig = {
      flowId: 'complete_delivery_flow',
      speed: 'normal',
      enableNotifications: true,
      autoNavigate: true,
    };

    const finalConfig = { ...defaultConfig, ...config };

    try {
      console.log('🎭 Starting Auto-Flow Demo...');
      
      // Initialize simulator
      await this.simulator.initializeSimulator({
        SIMULATOR_MODE: true,
        autoFlow: true,
        flowSpeed: finalConfig.speed,
        mockApiDelay: this.getDelayForSpeed(finalConfig.speed),
        enableNotifications: finalConfig.enableNotifications,
        enableLocationSimulation: true,
      });

      // Start the flow
      await this.simulator.startFlow(finalConfig.flowId);
      
      if (finalConfig.autoNavigate) {
        // Auto-navigate through screens
        await this.runAutoNavigation();
      }

      // Start auto-flow
      await this.simulator.startAutoFlow();
      
      console.log('✅ Auto-Flow Demo started successfully');
      
    } catch (error) {
      console.error('❌ Failed to start Auto-Flow Demo:', error);
      throw error;
    }
  }

  /**
   * Run admin monitoring demo
   */
  async runAdminMonitoringDemo(config: Partial<DemoConfig> = {}): Promise<void> {
    const finalConfig: DemoConfig = {
      flowId: 'admin_monitoring_flow',
      speed: 'normal',
      enableNotifications: true,
      autoNavigate: true,
      ...config,
    };

    try {
      console.log('🎭 Starting Admin Monitoring Demo...');
      
      await this.simulator.initializeSimulator({
        SIMULATOR_MODE: true,
        autoFlow: true,
        flowSpeed: finalConfig.speed,
        mockApiDelay: this.getDelayForSpeed(finalConfig.speed),
        enableNotifications: finalConfig.enableNotifications,
        enableLocationSimulation: false, // Admin doesn't need location
      });

      await this.simulator.startFlow(finalConfig.flowId);
      
      if (finalConfig.autoNavigate) {
        await this.runAutoNavigation();
      }

      await this.simulator.startAutoFlow();
      
      console.log('✅ Admin Monitoring Demo started successfully');
      
    } catch (error) {
      console.error('❌ Failed to start Admin Monitoring Demo:', error);
      throw error;
    }
  }

  /**
   * Run package management demo
   */
  async runPackageManagementDemo(config: Partial<DemoConfig> = {}): Promise<void> {
    const finalConfig: DemoConfig = {
      flowId: 'package_management_flow',
      speed: 'normal',
      enableNotifications: true,
      autoNavigate: true,
      ...config,
    };

    try {
      console.log('🎭 Starting Package Management Demo...');
      
      await this.simulator.initializeSimulator({
        SIMULATOR_MODE: true,
        autoFlow: true,
        flowSpeed: finalConfig.speed,
        mockApiDelay: this.getDelayForSpeed(finalConfig.speed),
        enableNotifications: finalConfig.enableNotifications,
        enableLocationSimulation: false,
      });

      await this.simulator.startFlow(finalConfig.flowId);
      
      if (finalConfig.autoNavigate) {
        await this.runAutoNavigation();
      }

      await this.simulator.startAutoFlow();
      
      console.log('✅ Package Management Demo started successfully');
      
    } catch (error) {
      console.error('❌ Failed to start Package Management Demo:', error);
      throw error;
    }
  }

  /**
   * Stop any running demo
   */
  stopDemo(): void {
    console.log('🛑 Stopping Auto-Flow Demo...');
    this.simulator.stopAutoFlow();
    this.isRunning = false;
    console.log('✅ Auto-Flow Demo stopped');
  }

  /**
   * Reset and exit simulator mode
   */
  async exitDemo(): Promise<void> {
    console.log('🚪 Exiting Demo Mode...');
    this.stopDemo();
    await this.simulator.exitSimulator();
    console.log('✅ Demo Mode exited');
  }

  /**
   * Auto-navigate through screens based on current step
   */
  private async runAutoNavigation(): Promise<void> {
    const handleStepChange = (state: any) => {
      const currentStep = this.simulator.getCurrentStep();
      if (currentStep && currentStep.screen) {
        console.log(`🧭 Auto-navigating to: ${currentStep.screen}`);
        
        // Navigate to the screen
        try {
          router.push(currentStep.screen as any);
        } catch (error) {
          console.warn(`⚠️ Failed to navigate to ${currentStep.screen}:`, error);
        }
      }
    };

    // Listen for step changes
    this.simulator.addListener(handleStepChange);
    
    // Navigate to first step immediately
    const currentStep = this.simulator.getCurrentStep();
    if (currentStep && currentStep.screen) {
      router.push(currentStep.screen as any);
    }
  }

  /**
   * Get API delay based on speed setting
   */
  private getDelayForSpeed(speed: 'slow' | 'normal' | 'fast'): number {
    const delays = {
      slow: 2000,   // 2 seconds
      normal: 1000, // 1 second
      fast: 500,    // 0.5 seconds
    };
    return delays[speed];
  }

  /**
   * Check if demo is currently running
   */
  isRunning(): boolean {
    return this.simulator.isAutoRunning();
  }

  /**
   * Get current demo status
   */
  getStatus() {
    const state = this.simulator.getState();
    const currentFlow = this.simulator.getCurrentFlow();
    const currentStep = this.simulator.getCurrentStep();
    
    return {
      isActive: state.isActive,
      isRunning: state.isAutoRunning,
      currentFlow: currentFlow?.name || null,
      currentStep: currentStep?.name || null,
      progress: this.simulator.getFlowProgress(),
    };
  }
}

// Export singleton instance
export default new AutoFlowDemo();

// Convenience functions for quick access
export const runDeliveryDemo = (config?: Partial<DemoConfig>) => 
  AutoFlowDemo.prototype.runCompleteDeliveryDemo.call(new AutoFlowDemo(), config);

export const runAdminDemo = (config?: Partial<DemoConfig>) => 
  AutoFlowDemo.prototype.runAdminMonitoringDemo.call(new AutoFlowDemo(), config);

export const runPackageDemo = (config?: Partial<DemoConfig>) => 
  AutoFlowDemo.prototype.runPackageManagementDemo.call(new AutoFlowDemo(), config);

export const stopDemo = () => 
  AutoFlowDemo.prototype.stopDemo.call(new AutoFlowDemo());

export const exitDemo = () => 
  AutoFlowDemo.prototype.exitDemo.call(new AutoFlowDemo());

/**
 * Quick start function - runs the most common demo
 */
export async function quickStartDemo(): Promise<void> {
  console.log('🚀 Quick Start Demo - Complete Delivery Flow');
  
  const demo = new AutoFlowDemo();
  await demo.runCompleteDeliveryDemo({
    speed: 'normal',
    enableNotifications: true,
    autoNavigate: true,
  });
}

/**
 * Demo for presentations - slower pace, more visual
 */
export async function presentationDemo(): Promise<void> {
  console.log('🎤 Presentation Demo - Slow pace for demos');
  
  const demo = new AutoFlowDemo();
  await demo.runCompleteDeliveryDemo({
    speed: 'slow',
    enableNotifications: true,
    autoNavigate: true,
  });
}

/**
 * Fast demo for testing
 */
export async function testDemo(): Promise<void> {
  console.log('⚡ Test Demo - Fast pace for testing');
  
  const demo = new AutoFlowDemo();
  await demo.runCompleteDeliveryDemo({
    speed: 'fast',
    enableNotifications: false,
    autoNavigate: true,
  });
}
