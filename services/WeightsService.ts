// Storage will be handled by the service consumer

export interface AlgorithmWeights {
  travel_time: number;
  travel_distance: number;
  priority_violations: number;
  ai_confidence: number;
  risk_penalty: number;
}

export interface WeightConfiguration {
  id: string;
  scope: "global" | `region:${string}` | `driver:${string}`;
  weights: AlgorithmWeights;
  version: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  description?: string;
}

const DEFAULT_WEIGHTS: AlgorithmWeights = {
  travel_time: 0.45,
  travel_distance: 0.2,
  priority_violations: -0.15,
  ai_confidence: 0.1,
  risk_penalty: -0.1,
};

class WeightsService {
  private configurations: Map<string, WeightConfiguration[]> = new Map(); // scope -> configurations
  private cache: Map<string, AlgorithmWeights> = new Map(); // cache key -> weights

  constructor() {
    this.loadConfigurations();
  }

  /**
   * Get effective weights with priority: driver -> region -> global
   */
  async getEffectiveWeights(params: {
    driverId?: string;
    regionId?: string;
  }): Promise<AlgorithmWeights> {
    const { driverId, regionId } = params;
    const cacheKey = `${driverId || "null"}:${regionId || "null"}`;

    // Check cache first
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    let effectiveWeights = { ...DEFAULT_WEIGHTS };

    // Priority order: driver -> region -> global
    const scopes = [
      "global",
      regionId ? `region:${regionId}` : null,
      driverId ? `driver:${driverId}` : null,
    ].filter(Boolean) as string[];

    for (const scope of scopes) {
      const config = this.getActiveConfiguration(scope);
      if (config) {
        effectiveWeights = { ...effectiveWeights, ...config.weights };
      }
    }

    // Cache result
    this.cache.set(cacheKey, effectiveWeights);

    // Auto-expire cache after 5 minutes
    setTimeout(
      () => {
        this.cache.delete(cacheKey);
      },
      5 * 60 * 1000,
    );

    return effectiveWeights;
  }

  /**
   * Get active configuration for scope
   */
  private getActiveConfiguration(scope: string): WeightConfiguration | null {
    const configs = this.configurations.get(scope) || [];
    const activeConfigs = configs
      .filter((c) => c.active)
      .sort((a, b) => b.version - a.version); // Latest version first

    return activeConfigs[0] || null;
  }

  /**
   * Create or update weight configuration
   */
  async saveWeightConfiguration(
    config: Omit<
      WeightConfiguration,
      "id" | "createdAt" | "updatedAt" | "version"
    >,
  ): Promise<string> {
    const now = new Date().toISOString();
    const existingConfigs = this.configurations.get(config.scope) || [];
    const latestVersion = Math.max(0, ...existingConfigs.map((c) => c.version));

    const newConfig: WeightConfiguration = {
      ...config,
      id: `${config.scope}_v${latestVersion + 1}_${Date.now()}`,
      version: latestVersion + 1,
      createdAt: now,
      updatedAt: now,
    };

    // Deactivate previous configurations for this scope
    existingConfigs.forEach((c) => (c.active = false));

    // Add new configuration
    const updatedConfigs = [...existingConfigs, newConfig];
    this.configurations.set(config.scope, updatedConfigs);

    // Clear cache for affected scopes
    this.clearCacheForScope(config.scope);

    await this.saveConfigurations();
    return newConfig.id;
  }

  /**
   * Get weight configuration by scope
   */
  getWeightConfiguration(scope: string): WeightConfiguration | null {
    return this.getActiveConfiguration(scope);
  }

  /**
   * Get all configurations for scope (including inactive)
   */
  getConfigurationHistory(scope: string): WeightConfiguration[] {
    return (this.configurations.get(scope) || []).sort(
      (a, b) => b.version - a.version,
    );
  }

  /**
   * Rollback to previous version
   */
  async rollbackConfiguration(
    scope: string,
    targetVersion: number,
  ): Promise<boolean> {
    const configs = this.configurations.get(scope) || [];
    const targetConfig = configs.find((c) => c.version === targetVersion);

    if (!targetConfig) {
      return false;
    }

    // Deactivate all configurations
    configs.forEach((c) => (c.active = false));

    // Activate target configuration
    targetConfig.active = true;
    targetConfig.updatedAt = new Date().toISOString();

    this.clearCacheForScope(scope);
    await this.saveConfigurations();
    return true;
  }

  /**
   * Get all scopes with configurations
   */
  getAllScopes(): string[] {
    return Array.from(this.configurations.keys());
  }

  /**
   * Validate weights (ensure they sum to reasonable range and no invalid values)
   */
  validateWeights(weights: AlgorithmWeights): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    // Check for NaN or infinite values
    Object.entries(weights).forEach(([key, value]) => {
      if (typeof value !== "number" || !isFinite(value)) {
        errors.push(`${key} must be a finite number`);
      }
    });

    // Check reasonable ranges
    if (Math.abs(weights.travel_time) > 1) {
      errors.push("travel_time weight should be between -1 and 1");
    }
    if (Math.abs(weights.travel_distance) > 1) {
      errors.push("travel_distance weight should be between -1 and 1");
    }
    if (weights.priority_violations > 0) {
      errors.push("priority_violations should be negative (penalty)");
    }
    if (weights.ai_confidence < 0 || weights.ai_confidence > 1) {
      errors.push("ai_confidence should be between 0 and 1");
    }
    if (weights.risk_penalty > 0) {
      errors.push("risk_penalty should be negative (penalty)");
    }

    // Check that positive weights dominate
    const positiveSum =
      weights.travel_time + weights.travel_distance + weights.ai_confidence;
    const negativeSum = Math.abs(
      weights.priority_violations + weights.risk_penalty,
    );

    if (positiveSum <= negativeSum) {
      errors.push("Positive weights should dominate over penalties");
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Get weight recommendations based on historical performance
   */
  getWeightRecommendations(scope: string): {
    recommended: AlgorithmWeights;
    reasoning: string[];
    confidence: number;
  } {
    // This would analyze historical route performance and suggest optimal weights
    // For now, return sensible defaults with explanations

    const reasoning = [
      "Travel time optimization is the primary objective (45% weight)",
      "Distance minimization provides fuel savings (20% weight)",
      "Priority violations significantly impact customer satisfaction (-15% penalty)",
      "AI confidence helps select better predictions (10% weight)",
      "Risk penalties prevent dangerous route choices (-10% penalty)",
    ];

    return {
      recommended: { ...DEFAULT_WEIGHTS },
      reasoning,
      confidence: 0.8,
    };
  }

  /**
   * Clear cache for specific scope and related scopes
   */
  private clearCacheForScope(scope: string): void {
    // Clear all cache entries that might be affected by this scope change
    const keysToDelete: string[] = [];

    this.cache.forEach((_, key) => {
      if (scope === "global" || key.includes(scope.split(":")[1] || "")) {
        keysToDelete.push(key);
      }
    });

    keysToDelete.forEach((key) => this.cache.delete(key));
  }

  /**
   * Load configurations from storage
   */
  private async loadConfigurations(): Promise<void> {
    // Storage loading would be implemented by the consumer
    console.log("WeightsService: loadConfigurations called");
  }

  /**
   * Save configurations to storage
   */
  private async saveConfigurations(): Promise<void> {
    // Storage saving would be implemented by the consumer
    console.log("WeightsService: saveConfigurations called");
  }
}

export const weightsService = new WeightsService();
export default WeightsService;
