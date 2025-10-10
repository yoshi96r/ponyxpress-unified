/**
 * Simulator Mode Service
 * Complete demo environment with auto-flows and navigation shell
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// Define types locally since we don't have the demo services
export type DemoModeType = 'driver' | 'admin' | 'dispatcher' | 'manager' | null;

export interface SimulatorConfig {
  SIMULATOR_MODE: boolean;
  autoFlow: boolean;
  flowSpeed: 'slow' | 'normal' | 'fast';
  mockApiDelay: number;
  enableNotifications: boolean;
  enableLocationSimulation: boolean;
}

export interface UserFlow {
  id: string;
  name: string;
  description: string;
  steps: FlowStep[];
  estimatedDuration: number; // minutes
  userType: DemoModeType;
}

export interface FlowStep {
  id: string;
  name: string;
  screen: string;
  action?: string;
  data?: any;
  delay: number; // milliseconds
  description: string;
}

export interface SimulatorState {
  isActive: boolean;
  currentFlow: UserFlow | null;
  currentStepIndex: number;
  isAutoRunning: boolean;
  config: SimulatorConfig;
  availableFlows: UserFlow[];
}

class SimulatorModeService {
  private static instance: SimulatorModeService;
  private state: SimulatorState;
  private listeners: ((state: SimulatorState) => void)[] = [];
  private autoFlowTimer: NodeJS.Timeout | null = null;

  private constructor() {
    this.state = {
      isActive: false,
      currentFlow: null,
      currentStepIndex: 0,
      isAutoRunning: false,
      config: {
        SIMULATOR_MODE: false,
        autoFlow: false,
        flowSpeed: 'normal',
        mockApiDelay: 1000,
        enableNotifications: true,
        enableLocationSimulation: true,
      },
      availableFlows: [],
    };

    // Initialize available flows after state is created
    this.state.availableFlows = this.createFlowDefinitions();
    this.loadState();
  }

  public static getInstance(): SimulatorModeService {
    if (!SimulatorModeService.instance) {
      SimulatorModeService.instance = new SimulatorModeService();
    }
    return SimulatorModeService.instance;
  }

  /**
   * Initialize simulator mode
   */
  async initializeSimulator(config?: Partial<SimulatorConfig>): Promise<void> {
    console.log('🎭 [SIMULATOR] Initializing simulator mode...', config);
    this.state.config = { ...this.state.config, ...config };
    this.state.isActive = true;

    // Simulator mode is now active
    console.log('✅ [SIMULATOR] Simulator mode activated with config:', this.state.config);

    await this.saveState();
    this.notifyListeners();
  }

  /**
   * Exit simulator mode
   */
  async exitSimulator(): Promise<void> {
    this.stopAutoFlow();
    this.state.isActive = false;
    this.state.currentFlow = null;
    this.state.currentStepIndex = 0;
    this.state.config.SIMULATOR_MODE = false;

    // Simulator mode is now inactive
    await this.saveState();
    this.notifyListeners();
  }

  /**
   * Toggle simulator mode
   */
  async toggleSimulatorMode(): Promise<boolean> {
    if (this.state.isActive) {
      await this.exitSimulator();
      return false;
    } else {
      await this.initializeSimulator({ SIMULATOR_MODE: true });
      return true;
    }
  }

  /**
   * Create flow definitions
   */
  private createFlowDefinitions(): UserFlow[] {
    return [
      {
        id: 'complete_delivery_flow',
        name: 'Complete Package Delivery',
        description: 'Full delivery workflow from login to completion',
        estimatedDuration: 8,
        userType: 'driver',
        steps: [
          {
            id: 'login',
            name: 'Login',
            screen: '/login',
            action: 'auto_login',
            delay: 2000,
            description: 'Automatically log in as demo driver',
          },
          {
            id: 'dashboard',
            name: 'Dashboard',
            screen: '/dashboard',
            delay: 3000,
            description: 'View driver dashboard with today\'s routes',
          },
          {
            id: 'route_view',
            name: 'Route Management',
            screen: '/route-optimization',
            delay: 2000,
            description: 'Optimize delivery route',
          },
          {
            id: 'package_scan',
            name: 'Package Scanning',
            screen: '/scanner',
            action: 'scan_package',
            delay: 3000,
            description: 'Scan packages for pickup',
          },
          {
            id: 'navigation',
            name: 'GPS Navigation',
            screen: '/gps-tracking',
            action: 'start_navigation',
            delay: 4000,
            description: 'Navigate to first delivery location',
          },
          {
            id: 'delivery_confirm',
            name: 'Delivery Confirmation',
            screen: '/delivery-confirm',
            action: 'confirm_delivery',
            delay: 3000,
            description: 'Confirm package delivery with signature',
          },
          {
            id: 'completion',
            name: 'Route Completion',
            screen: '/dashboard',
            delay: 2000,
            description: 'Return to dashboard showing completed deliveries',
          },
        ],
      },
      {
        id: 'admin_monitoring_flow',
        name: 'Admin Fleet Monitoring',
        description: 'Admin workflow for monitoring fleet operations',
        estimatedDuration: 6,
        userType: 'admin',
        steps: [
          {
            id: 'admin_login',
            name: 'Admin Login',
            screen: '/login',
            action: 'auto_login_admin',
            delay: 2000,
            description: 'Log in as admin user',
          },
          {
            id: 'admin_dashboard',
            name: 'Admin Dashboard',
            screen: '/admin-dashboard',
            delay: 3000,
            description: 'View fleet overview and KPIs',
          },
          {
            id: 'fleet_tracking',
            name: 'Fleet Tracking',
            screen: '/live-tracking',
            delay: 4000,
            description: 'Monitor all active drivers in real-time',
          },
          {
            id: 'analytics',
            name: 'Analytics Review',
            screen: '/analytics-dashboard',
            delay: 3000,
            description: 'Review performance metrics and reports',
          },
          {
            id: 'driver_management',
            name: 'Driver Management',
            screen: '/admin-drivers',
            delay: 2000,
            description: 'Manage driver assignments and performance',
          },
        ],
      },
      {
        id: 'package_management_flow',
        name: 'Package Management Workflow',
        description: 'Complete package lifecycle management',
        estimatedDuration: 5,
        userType: 'admin',
        steps: [
          {
            id: 'package_intake',
            name: 'Package Intake',
            screen: '/package-management',
            action: 'create_package',
            delay: 3000,
            description: 'Register new packages in system',
          },
          {
            id: 'sorting',
            name: 'Package Sorting',
            screen: '/package-sorting',
            action: 'sort_packages',
            delay: 4000,
            description: 'Sort packages by delivery zones',
          },
          {
            id: 'route_assignment',
            name: 'Route Assignment',
            screen: '/route-planner',
            action: 'assign_routes',
            delay: 3000,
            description: 'Assign packages to delivery routes',
          },
          {
            id: 'tracking_setup',
            name: 'Tracking Setup',
            screen: '/real-time-tracking',
            delay: 2000,
            description: 'Initialize package tracking system',
          },
        ],
      },
    ];
  }

  /**
   * Start a specific user flow
   */
  async startFlow(flowId: string): Promise<void> {
    const flow = this.state.availableFlows.find(f => f.id === flowId);
    if (!flow) {
      throw new Error(`Flow ${flowId} not found`);
    }

    this.state.currentFlow = flow;
    this.state.currentStepIndex = 0;
    this.state.isAutoRunning = false;

    // Flow started with user type: ${flow.userType || 'driver'}

    await this.saveState();
    this.notifyListeners();
  }

  /**
   * Start auto-running the current flow
   */
  async startAutoFlow(flowId?: string): Promise<void> {
    console.log('🎮 [AUTO-FLOW] Starting automatic flow execution...');

    // Select flow if provided, otherwise use first available
    if (flowId) {
      const flow = this.state.availableFlows.find(f => f.id === flowId);
      if (flow) {
        this.state.currentFlow = flow;
        this.state.currentStepIndex = 0;
      }
    } else if (!this.state.currentFlow && this.state.availableFlows.length > 0) {
      this.state.currentFlow = this.state.availableFlows[0];
      this.state.currentStepIndex = 0;
    }

    if (!this.state.currentFlow) {
      console.error('❌ [AUTO-FLOW] No flow available for auto-run');
      return;
    }

    this.state.isAutoRunning = true;
    this.state.config.autoFlow = true;

    console.log(`🎮 [AUTO-FLOW] Starting: ${this.state.currentFlow.name} (${this.state.currentFlow.steps.length} steps)`);
    console.log(`📋 [AUTO-FLOW] Flow description: ${this.state.currentFlow.description}`);
    console.log(`⏱️ [AUTO-FLOW] Estimated duration: ${this.state.currentFlow.estimatedDuration} minutes`);

    this.notifyListeners();
    await this.executeNextStep();
  }

  /**
   * Stop auto-running flow
   */
  stopAutoFlow(): void {
    this.state.isAutoRunning = false;
    if (this.autoFlowTimer) {
      clearTimeout(this.autoFlowTimer);
      this.autoFlowTimer = null;
    }
    this.notifyListeners();
  }

  /**
   * Execute next step in current flow
   */
  private async executeNextStep(): Promise<void> {
    if (!this.state.currentFlow || !this.state.isAutoRunning) return;

    const currentStep = this.state.currentFlow.steps[this.state.currentStepIndex];
    if (!currentStep) {
      // Flow completed
      this.state.isAutoRunning = false;
      this.notifyListeners();
      return;
    }

    // Execute step action if specified
    if (currentStep.action) {
      await this.executeStepAction(currentStep);
    }

    // Move to next step
    this.state.currentStepIndex++;
    await this.saveState();
    this.notifyListeners();

    // Schedule next step
    if (this.state.currentStepIndex < this.state.currentFlow.steps.length) {
      const nextStep = this.state.currentFlow.steps[this.state.currentStepIndex];
      const delay = this.getAdjustedDelay(nextStep.delay);
      
      this.autoFlowTimer = setTimeout(() => {
        this.executeNextStep();
      }, delay);
    } else {
      // Flow completed
      this.state.isAutoRunning = false;
      this.notifyListeners();
    }
  }

  /**
   * Execute specific step action
   */
  private async executeStepAction(step: FlowStep): Promise<void> {
    console.log(`🎬 [STEP-EXEC] Starting execution of: ${step.name}`);

    switch (step.action) {
      case 'auto_login':
        console.log(`🔐 [AUTH] Simulating driver login...`);
        await this.simulateLogin('driver');
        break;
      case 'auto_login_admin':
        console.log(`🔐 [AUTH] Simulating admin login...`);
        await this.simulateLogin('admin');
        break;
      case 'scan_package':
        console.log(`📱 [SCANNER] Opening package scanner...`);
        await this.simulatePackageScan();
        break;
      case 'start_navigation':
        console.log(`🧭 [GPS] Starting navigation system...`);
        await this.simulateNavigation();
        break;
      case 'confirm_delivery':
        console.log(`✅ [DELIVERY] Confirming package delivery...`);
        await this.simulateDeliveryConfirmation();
        break;
      case 'create_package':
        console.log(`📦 [PACKAGE] Creating new package entry...`);
        await this.simulatePackageCreation();
        break;
      case 'sort_packages':
        console.log(`🔄 [SORTING] Sorting packages by route...`);
        await this.simulatePackageSorting();
        break;
      case 'assign_routes':
        console.log(`🗺️ [ROUTING] Assigning optimized routes...`);
        await this.simulateRouteAssignment();
        break;
      case 'navigate':
        console.log(`🧭 [NAVIGATION] Navigating to screen: ${step.screen}`);
        break;
      case 'tap':
        console.log(`👆 [INTERACTION] Tapping UI element: ${step.data || 'button'}`);
        break;
      case 'input':
        console.log(`⌨️ [INPUT] Entering data: ${step.data || 'sample data'}`);
        break;
      case 'wait':
        console.log(`⏳ [TIMING] Waiting ${step.duration || 2000}ms...`);
        break;
      default:
        console.log(`🔄 [ACTION] Executing custom action: ${step.action}`);
    }

    console.log(`✅ [STEP-EXEC] Completed: ${step.name}`);
  }

  /**
   * Get delay adjusted for flow speed
   */
  private getAdjustedDelay(baseDelay: number): number {
    const speedMultipliers = {
      slow: 1.5,
      normal: 1.0,
      fast: 0.5,
    };
    return baseDelay * speedMultipliers[this.state.config.flowSpeed];
  }

  // Simulation methods
  private async simulateLogin(userType: DemoModeType): Promise<void> {
    // Simulate login process
    await new Promise(resolve => setTimeout(resolve, this.state.config.mockApiDelay));
  }

  private async simulatePackageScan(): Promise<void> {
    // Simulate package scanning
    await new Promise(resolve => setTimeout(resolve, this.state.config.mockApiDelay));
  }

  private async simulateNavigation(): Promise<void> {
    // Start location simulation
    if (this.state.config.enableLocationSimulation) {
      // Implementation would integrate with MockLocationService
    }
  }

  private async simulateDeliveryConfirmation(): Promise<void> {
    // Simulate delivery confirmation
    await new Promise(resolve => setTimeout(resolve, this.state.config.mockApiDelay));
  }

  private async simulatePackageCreation(): Promise<void> {
    // Simulate package creation
    await new Promise(resolve => setTimeout(resolve, this.state.config.mockApiDelay));
  }

  private async simulatePackageSorting(): Promise<void> {
    // Simulate package sorting
    await new Promise(resolve => setTimeout(resolve, this.state.config.mockApiDelay));
  }

  private async simulateRouteAssignment(): Promise<void> {
    // Simulate route assignment
    await new Promise(resolve => setTimeout(resolve, this.state.config.mockApiDelay));
  }

  // State management
  private async saveState(): Promise<void> {
    try {
      await AsyncStorage.setItem('@simulator_state', JSON.stringify(this.state));
    } catch (error) {
      console.error('Failed to save simulator state:', error);
    }
  }

  private async loadState(): Promise<void> {
    try {
      const saved = await AsyncStorage.getItem('@simulator_state');
      if (saved) {
        const parsedState = JSON.parse(saved);
        this.state = { ...this.state, ...parsedState };
      }
    } catch (error) {
      console.error('Failed to load simulator state:', error);
    }
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.state));
  }

  // Public getters
  public getState(): SimulatorState {
    return { ...this.state };
  }

  public isSimulatorActive(): boolean {
    return this.state.isActive;
  }

  public getCurrentFlow(): UserFlow | null {
    return this.state.currentFlow;
  }

  public getCurrentStep(): FlowStep | null {
    if (!this.state.currentFlow) return null;
    return this.state.currentFlow.steps[this.state.currentStepIndex] || null;
  }

  public getAvailableFlows(): UserFlow[] {
    return this.state.availableFlows || [];
  }

  public isAutoRunning(): boolean {
    return this.state.isAutoRunning;
  }

  // Listener management
  public addListener(callback: (state: SimulatorState) => void): void {
    this.listeners.push(callback);
  }

  public removeListener(callback: (state: SimulatorState) => void): void {
    this.listeners = this.listeners.filter(listener => listener !== callback);
  }

  /**
   * Update configuration
   */
  async updateConfig(newConfig: Partial<SimulatorConfig>): Promise<void> {
    this.state.config = { ...this.state.config, ...newConfig };
    await this.saveState();
    this.notifyListeners();
  }

  /**
   * Get progress of current flow
   */
  getFlowProgress(): number {
    if (!this.state.currentFlow) return 0;
    return (this.state.currentStepIndex / this.state.currentFlow.steps.length) * 100;
  }

  /**
   * Navigate to next step manually
   */
  async nextStep(): Promise<void> {
    if (!this.state.currentFlow) return;

    if (this.state.currentStepIndex < this.state.currentFlow.steps.length - 1) {
      this.state.currentStepIndex++;
      await this.saveState();
      this.notifyListeners();
    }
  }

  /**
   * Navigate to previous step manually
   */
  async previousStep(): Promise<void> {
    if (!this.state.currentFlow) return;

    if (this.state.currentStepIndex > 0) {
      this.state.currentStepIndex--;
      await this.saveState();
      this.notifyListeners();
    }
  }
}

export default SimulatorModeService;
