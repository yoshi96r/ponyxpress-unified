// Simple hash function compatible with React Native and Web
const createHash = (input: string): string => {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(16).padStart(8, "0");
};
// Storage will be handled by the service consumer

export interface Experiment {
  key: string;
  name: string;
  description: string;
  rolloutPercentage: number;
  active: boolean;
  variants: {
    control: ExperimentVariant;
    treatment: ExperimentVariant;
  };
  safetyGate: {
    maxTravelTimeIncrease: number; // percentage
    minSampleSize: number;
    autoDisableThreshold: number; // negative outcome percentage
  };
  createdAt: string;
  updatedAt: string;
}

export interface ExperimentVariant {
  name: string;
  config: Record<string, any>;
  weight: number;
}

export interface ExperimentAssignment {
  experimentKey: string;
  variant: "control" | "treatment";
  assignedAt: string;
  driverId: string;
}

export interface ExperimentMetric {
  experimentKey: string;
  variant: "control" | "treatment";
  routeId: string;
  driverId: string;
  selectedAlgorithm: string;
  travelTimeBefore: number;
  travelTimeAfter: number;
  timeSavedMin: number;
  fuelSavedEst: number;
  errorRate: number;
  aiConfidence?: number;
  timestamp: string;
}

class ExperimentService {
  private experiments: Map<string, Experiment> = new Map();
  private assignments: Map<string, Map<string, ExperimentAssignment>> =
    new Map(); // driverId -> experimentKey -> assignment
  private metrics: ExperimentMetric[] = [];

  constructor() {
    // Lazy initialization - will be called when first method is used
  }

  private async ensureInitialized(): Promise<void> {
    if (this.experiments.size === 0) {
      await this.loadExperiments();
      this.initializeDefaultExperiments();
    }
  }

  /**
   * Deterministic bucket assignment based on driver ID and experiment key
   */
  private assignBucket(
    driverId: string,
    experimentKey: string,
    buckets = 100,
  ): number {
    const key = `${experimentKey}:${driverId}`;
    const hash = createHash(key);
    const value = parseInt(hash, 16) % buckets;
    return value;
  }

  /**
   * Check if driver is in experiment rollout
   */
  async inExperiment(
    driverId: string,
    experimentKey: string,
  ): Promise<boolean> {
    await this.ensureInitialized();
    const experiment = this.experiments.get(experimentKey);
    if (!experiment || !experiment.active) {
      return false;
    }

    const bucket = this.assignBucket(driverId, experimentKey);
    return bucket < experiment.rolloutPercentage;
  }

  /**
   * Get experiment variant for driver
   */
  async getVariant(
    driverId: string,
    experimentKey: string,
  ): Promise<"control" | "treatment" | null> {
    if (!(await this.inExperiment(driverId, experimentKey))) {
      return null;
    }

    // Check existing assignment
    const driverAssignments = this.assignments.get(driverId);
    if (driverAssignments?.has(experimentKey)) {
      return driverAssignments.get(experimentKey)!.variant;
    }

    // Create new assignment
    const bucket = this.assignBucket(driverId, experimentKey, 2); // 0 or 1
    const variant: "control" | "treatment" =
      bucket === 0 ? "control" : "treatment";

    const assignment: ExperimentAssignment = {
      experimentKey,
      variant,
      assignedAt: new Date().toISOString(),
      driverId,
    };

    // Store assignment
    if (!this.assignments.has(driverId)) {
      this.assignments.set(driverId, new Map());
    }
    this.assignments.get(driverId)!.set(experimentKey, assignment);

    this.saveAssignments();
    return variant;
  }

  /**
   * Get experiment configuration for variant
   */
  async getExperimentConfig(
    experimentKey: string,
    variant: "control" | "treatment",
  ): Promise<Record<string, any> | null> {
    await this.ensureInitialized();
    const experiment = this.experiments.get(experimentKey);
    if (!experiment) {
      return null;
    }

    return experiment.variants[variant].config;
  }

  /**
   * Record experiment outcome
   */
  async recordMetric(
    metric: Omit<ExperimentMetric, "timestamp">,
  ): Promise<void> {
    await this.ensureInitialized();
    const fullMetric: ExperimentMetric = {
      ...metric,
      timestamp: new Date().toISOString(),
    };

    this.metrics.push(fullMetric);

    // Keep only last 1000 metrics
    if (this.metrics.length > 1000) {
      this.metrics = this.metrics.slice(-1000);
    }

    await this.saveMetrics();
    await this.checkSafetyGates(metric.experimentKey);
  }

  /**
   * Check safety gates and auto-disable harmful experiments
   */
  private async checkSafetyGates(experimentKey: string): Promise<void> {
    const experiment = this.experiments.get(experimentKey);
    if (!experiment) return;

    const recentMetrics = this.metrics
      .filter((m) => m.experimentKey === experimentKey)
      .filter(
        (m) =>
          Date.now() - new Date(m.timestamp).getTime() < 24 * 60 * 60 * 1000,
      ); // Last 24 hours

    if (recentMetrics.length < experiment.safetyGate.minSampleSize) {
      return; // Not enough data
    }

    const treatmentMetrics = recentMetrics.filter(
      (m) => m.variant === "treatment",
    );
    const negativeOutcomes = treatmentMetrics.filter(
      (m) => m.timeSavedMin < 0,
    ).length;
    const negativeRate = negativeOutcomes / treatmentMetrics.length;

    const avgTravelTimeIncrease =
      treatmentMetrics.reduce((sum, m) => {
        const increase =
          (m.travelTimeAfter - m.travelTimeBefore) / m.travelTimeBefore;
        return sum + increase;
      }, 0) / treatmentMetrics.length;

    // Auto-disable if safety thresholds exceeded
    if (
      negativeRate > experiment.safetyGate.autoDisableThreshold ||
      avgTravelTimeIncrease > experiment.safetyGate.maxTravelTimeIncrease / 100
    ) {
      console.warn(
        `🚨 Auto-disabling experiment ${experimentKey} due to safety gate violation`,
      );
      console.warn(
        `Negative outcome rate: ${(negativeRate * 100).toFixed(1)}%`,
      );
      console.warn(
        `Avg travel time increase: ${(avgTravelTimeIncrease * 100).toFixed(1)}%`,
      );

      experiment.active = false;
      experiment.updatedAt = new Date().toISOString();
      await this.saveExperiments();
    }
  }

  /**
   * Get experiment analysis
   */
  async getExperimentAnalysis(experimentKey: string): Promise<{
    control: { count: number; avgTimeSaved: number; avgTravelTime: number };
    treatment: { count: number; avgTimeSaved: number; avgTravelTime: number };
    lift: { timeSaved: number; travelTime: number };
    significance: boolean;
  } | null> {
    await this.ensureInitialized();
    const metrics = this.metrics.filter(
      (m) => m.experimentKey === experimentKey,
    );
    if (metrics.length === 0) return null;

    const controlMetrics = metrics.filter((m) => m.variant === "control");
    const treatmentMetrics = metrics.filter((m) => m.variant === "treatment");

    if (controlMetrics.length === 0 || treatmentMetrics.length === 0)
      return null;

    const controlAvgTimeSaved =
      controlMetrics.reduce((sum, m) => sum + m.timeSavedMin, 0) /
      controlMetrics.length;
    const treatmentAvgTimeSaved =
      treatmentMetrics.reduce((sum, m) => sum + m.timeSavedMin, 0) /
      treatmentMetrics.length;

    const controlAvgTravelTime =
      controlMetrics.reduce((sum, m) => sum + m.travelTimeAfter, 0) /
      controlMetrics.length;
    const treatmentAvgTravelTime =
      treatmentMetrics.reduce((sum, m) => sum + m.travelTimeAfter, 0) /
      treatmentMetrics.length;

    const timeSavedLift = treatmentAvgTimeSaved - controlAvgTimeSaved;
    const travelTimeLift =
      (treatmentAvgTravelTime - controlAvgTravelTime) / controlAvgTravelTime;

    // Simple significance test (would use proper statistical test in production)
    const significance =
      Math.abs(timeSavedLift) > 5 &&
      controlMetrics.length + treatmentMetrics.length > 30;

    return {
      control: {
        count: controlMetrics.length,
        avgTimeSaved: controlAvgTimeSaved,
        avgTravelTime: controlAvgTravelTime,
      },
      treatment: {
        count: treatmentMetrics.length,
        avgTimeSaved: treatmentAvgTimeSaved,
        avgTravelTime: treatmentAvgTravelTime,
      },
      lift: {
        timeSaved: timeSavedLift,
        travelTime: travelTimeLift,
      },
      significance,
    };
  }

  /**
   * Create or update experiment
   */
  async createExperiment(
    experiment: Omit<Experiment, "createdAt" | "updatedAt">,
  ): Promise<void> {
    await this.ensureInitialized();
    const now = new Date().toISOString();
    const fullExperiment: Experiment = {
      ...experiment,
      createdAt: now,
      updatedAt: now,
    };

    this.experiments.set(experiment.key, fullExperiment);
    await this.saveExperiments();
  }

  /**
   * Update experiment rollout percentage
   */
  async updateRollout(
    experimentKey: string,
    rolloutPercentage: number,
  ): Promise<boolean> {
    await this.ensureInitialized();
    const experiment = this.experiments.get(experimentKey);
    if (!experiment) return false;

    experiment.rolloutPercentage = Math.max(
      0,
      Math.min(100, rolloutPercentage),
    );
    experiment.updatedAt = new Date().toISOString();
    await this.saveExperiments();
    return true;
  }

  /**
   * Get all experiments
   */
  async getAllExperiments(): Promise<Experiment[]> {
    await this.ensureInitialized();
    return Array.from(this.experiments.values());
  }

  /**
   * Get experiment metrics
   */
  async getMetrics(experimentKey?: string): Promise<ExperimentMetric[]> {
    await this.ensureInitialized();
    if (experimentKey) {
      return this.metrics.filter((m) => m.experimentKey === experimentKey);
    }
    return [...this.metrics];
  }

  private initializeDefaultExperiments(): void {
    // AI Predictor Rollout Experiment
    if (!this.experiments.has("ai_predictor_rollout")) {
      const now = new Date().toISOString();
      const experiment: Experiment = {
        key: "ai_predictor_rollout",
        name: "AI Predictor Rollout",
        description: "Test impact of AI-powered route optimization",
        rolloutPercentage: 25,
        active: true,
        variants: {
          control: {
            name: "No AI",
            config: { enableAI: false },
            weight: 0.5,
          },
          treatment: {
            name: "With AI",
            config: { enableAI: true },
            weight: 0.5,
          },
        },
        safetyGate: {
          maxTravelTimeIncrease: 10, // 10%
          minSampleSize: 20,
          autoDisableThreshold: 0.3, // 30%
        },
        createdAt: now,
        updatedAt: now,
      };
      this.experiments.set(experiment.key, experiment);
    }

    // Heavy Optimizers Experiment
    if (!this.experiments.has("heavy_optimizers_rollout")) {
      const now2 = new Date().toISOString();
      const experiment2: Experiment = {
        key: "heavy_optimizers_rollout",
        name: "Heavy Optimizers Rollout",
        description: "Test impact of GA and SA algorithms",
        rolloutPercentage: 10,
        active: true,
        variants: {
          control: {
            name: "NN + AI Only",
            config: { enableHeavyOptimizers: false },
            weight: 0.5,
          },
          treatment: {
            name: "All Algorithms",
            config: { enableHeavyOptimizers: true },
            weight: 0.5,
          },
        },
        safetyGate: {
          maxTravelTimeIncrease: 15,
          minSampleSize: 10,
          autoDisableThreshold: 0.4,
        },
        createdAt: now2,
        updatedAt: now2,
      };
      this.experiments.set(experiment2.key, experiment2);
    }
  }

  private async loadExperiments(): Promise<void> {
    // Storage loading would be implemented by the consumer
    console.log("ExperimentService: loadExperiments called");
  }

  private async saveExperiments(): Promise<void> {
    // Storage saving would be implemented by the consumer
    console.log("ExperimentService: saveExperiments called");
  }

  private async loadAssignments(): Promise<void> {
    // Storage loading would be implemented by the consumer
    console.log("ExperimentService: loadAssignments called");
  }

  private async saveAssignments(): Promise<void> {
    // Storage saving would be implemented by the consumer
    console.log("ExperimentService: saveAssignments called");
  }

  private async saveMetrics(): Promise<void> {
    // Storage saving would be implemented by the consumer
    console.log("ExperimentService: saveMetrics called");
  }
}

export const experimentService = new ExperimentService();
export default ExperimentService;
