import { experimentService } from "./ExperimentService";
import { weightsService, AlgorithmWeights } from "./WeightsService";
import { trafficService, TrafficMatrix } from "./TrafficService";

// Define DeliveryStop interface locally to avoid circular dependency
export interface DeliveryStop {
  id: string;
  address: string;
  lat: number;
  lng: number;
  packages: Package[];
  priority: "standard" | "express" | "signature_required";
  timeWindow?: { start: string; end: string };
  estimatedDuration: number;
  customerNotes?: string;
}

export interface Package {
  id: string;
  trackingNumber: string;
  type: "letter" | "package" | "express" | "certified";
  weight: number;
  dimensions: { length: number; width: number; height: number };
  requiresSignature: boolean;
  status: "pending" | "out_for_delivery" | "delivered" | "failed";
}

interface OptimizationCandidate {
  algorithm:
    | "nearest_neighbor"
    | "genetic_algorithm"
    | "simulated_annealing"
    | "ai_prediction";
  orderArr: string[];
  travelTime: number; // seconds
  travelDistance: number; // miles
  score: number; // normalized 0-1
  details: {
    ai_confidence?: number;
    error?: string;
    duration_ms: number;
    priority_violations: number;
    risk_penalty: number;
    trafficFallback?: boolean;
    experimentVariant?: "control" | "treatment";
    usedTrafficData?: boolean;
  };
}

interface OptimizationRequest {
  routeId: string;
  stops: DeliveryStop[];
  mode: "fast" | "balanced" | "optimal";
  driverStart: { lat: number; lng: number };
  meta?: {
    driverId?: string;
    regionId?: string;
    weather?: string;
    trafficSnapshot?: any;
  };
}

interface OptimizationResponse {
  selected: OptimizationCandidate;
  candidates: OptimizationCandidate[];
  insightsId?: string;
  metadata: {
    totalDuration: number;
    algorithmsRun: string[];
    fallbacksUsed: string[];
    experimentsActive: string[];
    weightsUsed: AlgorithmWeights;
    trafficDataUsed: boolean;
  };
}

interface OptimizationConfig {
  timeouts: {
    fast: number;
    balanced: number;
    optimal: number;
  };
  weights: {
    travel_time: number;
    travel_distance: number;
    priority_violations: number;
    ai_confidence: number;
    risk_penalty: number;
  };
  hyperparameters: {
    sa: {
      initialTemperature: number;
      coolingRate: number;
    };
    ga: {
      populationSize: { balanced: number; optimal: number };
      generations: { balanced: number; optimal: number };
      crossoverRate: number;
      mutationRate: number;
    };
  };
}

const DEFAULT_CONFIG: OptimizationConfig = {
  timeouts: {
    fast: 5000, // 5s - NN + AI only
    balanced: 90000, // 90s - NN + AI + SA
    optimal: 600000, // 10min - All algorithms
  },
  weights: {
    travel_time: 0.45,
    travel_distance: 0.2,
    priority_violations: -0.15,
    ai_confidence: 0.1,
    risk_penalty: -0.1,
  },
  hyperparameters: {
    sa: {
      initialTemperature: 10,
      coolingRate: 0.995,
    },
    ga: {
      populationSize: { balanced: 120, optimal: 300 },
      generations: { balanced: 150, optimal: 500 },
      crossoverRate: 0.8,
      mutationRate: 0.06,
    },
  },
};

export class RouteOrchestrator {
  private config: OptimizationConfig;
  private metrics: Map<string, any> = new Map();
  private trafficMatrix: TrafficMatrix | null = null;

  constructor(config: Partial<OptimizationConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  async optimizeRoute(
    request: OptimizationRequest,
  ): Promise<OptimizationResponse> {
    const startTime = Date.now();
    const { stops, mode, routeId, meta = {} } = request;
    const { driverId, regionId } = meta;

    console.log(
      `🚀 Starting ${mode} optimization for route ${routeId} with ${stops.length} stops`,
    );

    // Get effective weights (driver -> region -> global priority)
    const effectiveWeights = await weightsService.getEffectiveWeights({
      driverId,
      regionId,
    });
    console.log("⚖️ Using weights:", effectiveWeights);

    // Check experiment assignments
    const experimentsActive: string[] = [];
    const aiEnabled = driverId
      ? await experimentService.inExperiment(driverId, "ai_predictor_rollout")
      : true;
    const heavyEnabled = driverId
      ? await experimentService.inExperiment(
          driverId,
          "heavy_optimizers_rollout",
        )
      : true;

    if (aiEnabled) experimentsActive.push("ai_predictor_rollout");
    if (heavyEnabled) experimentsActive.push("heavy_optimizers_rollout");

    console.log("🧪 Active experiments:", experimentsActive);

    // Get traffic matrix for accurate travel times
    let trafficDataUsed = false;
    try {
      this.trafficMatrix = await trafficService.getMatrix(stops);
      trafficDataUsed = !!this.trafficMatrix;
      console.log(
        `📍 Traffic data: ${trafficDataUsed ? "loaded" : "fallback to haversine"}`,
      );
    } catch (error) {
      console.warn("📍 Traffic service failed:", error);
      this.trafficMatrix = null;
    }

    const candidates: OptimizationCandidate[] = [];
    const algorithmsRun: string[] = [];
    const fallbacksUsed: string[] = [];

    try {
      // Always run Nearest Neighbor as baseline
      const nnCandidate = await this.runNearestNeighbor(
        stops,
        effectiveWeights,
      );
      candidates.push(nnCandidate);
      algorithmsRun.push("nearest_neighbor");

      // Run algorithms based on mode and experiments
      const algorithmPromises: Promise<OptimizationCandidate | null>[] = [];

      if (mode === "fast") {
        // Fast mode: NN + AI only (if enabled and responds < 5s)
        if (aiEnabled) {
          algorithmPromises.push(
            this.runAIPredictor(stops, 5000, effectiveWeights, driverId),
          );
        }
      } else if (mode === "balanced") {
        // Balanced mode: NN + AI + SA (if enabled)
        if (aiEnabled) {
          algorithmPromises.push(
            this.runAIPredictor(stops, 7000, effectiveWeights, driverId),
          );
        }
        if (heavyEnabled) {
          algorithmPromises.push(
            this.runSimulatedAnnealing(
              stops,
              20000,
              effectiveWeights,
              driverId,
            ),
          );
        }
      } else {
        // Optimal mode: All algorithms (if enabled)
        if (aiEnabled) {
          algorithmPromises.push(
            this.runAIPredictor(stops, 7000, effectiveWeights, driverId),
          );
        }
        if (heavyEnabled) {
          algorithmPromises.push(
            this.runSimulatedAnnealing(
              stops,
              70000,
              effectiveWeights,
              driverId,
            ),
            this.runGeneticAlgorithm(stops, mode, effectiveWeights, driverId),
          );
        }
      }

      // Wait for all algorithms with timeout
      const timeout = this.config.timeouts[mode];
      const results = await Promise.allSettled(
        algorithmPromises.map((p: Promise<OptimizationCandidate | null>) =>
          this.withTimeout(p, timeout),
        ),
      );

      // Process results and handle fallbacks
      results.forEach((result, index) => {
        const algorithmName = [
          "ai_prediction",
          "simulated_annealing",
          "genetic_algorithm",
        ][index];

        if (result.status === "fulfilled" && result.value) {
          candidates.push(result.value);
          algorithmsRun.push(algorithmName);
        } else {
          console.warn(
            `❌ ${algorithmName} failed:`,
            result.status === "rejected" ? result.reason : "timeout",
          );
          fallbacksUsed.push(algorithmName);
        }
      });

      // Select best candidate
      const selected = this.chooseBestCandidate(
        candidates,
        stops,
        effectiveWeights,
      );

      // Safety gate: prevent routes that increase travel time by >10% vs baseline
      const baselineTime = nnCandidate.travelTime;
      const timeIncrease = (selected.travelTime / baselineTime - 1) * 100;

      if (selected.travelTime > baselineTime * 1.1) {
        console.warn(
          `⚠️ Selected route increases travel time by ${timeIncrease.toFixed(1)}% - flagging for review`,
        );
        selected.details.error =
          "Route increases travel time significantly - requires operator review";
      }

      const totalDuration = Date.now() - startTime;
      console.log(
        `✅ Optimization complete in ${totalDuration}ms. Selected: ${selected.algorithm} (score: ${selected.score.toFixed(3)})`,
      );

      // Record experiment metrics
      if (driverId) {
        await this.recordExperimentMetrics({
          routeId,
          driverId,
          selected,
          baselineTime,
          experimentsActive,
        });
      }

      // Record internal metrics
      this.recordMetrics(routeId, {
        mode,
        totalDuration,
        algorithmsRun,
        fallbacksUsed,
        selectedAlgorithm: selected.algorithm,
        selectedScore: selected.score,
        candidateCount: candidates.length,
        experimentsActive,
        trafficDataUsed,
      });

      return {
        selected,
        candidates,
        metadata: {
          totalDuration,
          algorithmsRun,
          fallbacksUsed,
          experimentsActive,
          weightsUsed: effectiveWeights,
          trafficDataUsed,
        },
      };
    } catch (error) {
      console.error("💥 Orchestrator failed:", error);

      // Emergency fallback to nearest neighbor
      const effectiveWeights = await weightsService.getEffectiveWeights({
        driverId,
        regionId,
      });
      const fallbackCandidate = await this.runNearestNeighbor(
        stops,
        effectiveWeights,
      );
      fallbackCandidate.details.error = `Orchestrator failure: ${String(error)}`;

      return {
        selected: fallbackCandidate,
        candidates: [fallbackCandidate],
        metadata: {
          totalDuration: Date.now() - startTime,
          algorithmsRun: ["nearest_neighbor"],
          fallbacksUsed: ["emergency_fallback"],
          experimentsActive: [],
          weightsUsed: effectiveWeights,
          trafficDataUsed: false,
        },
      };
    }
  }

  private async runNearestNeighbor(
    stops: DeliveryStop[],
    weights: AlgorithmWeights,
  ): Promise<OptimizationCandidate> {
    const startTime = Date.now();

    const visited = new Set<string>();
    const route: string[] = [];
    let currentStop = stops[0];

    route.push(currentStop.id);
    visited.add(currentStop.id);

    while (route.length < stops.length) {
      let nearestStop: DeliveryStop | null = null;
      let minDistance = Infinity;

      for (const stop of stops) {
        if (!visited.has(stop.id)) {
          const distance = this.getDistanceBetweenStops(currentStop, stop);
          if (distance < minDistance) {
            minDistance = distance;
            nearestStop = stop;
          }
        }
      }

      if (nearestStop) {
        route.push(nearestStop.id);
        visited.add(nearestStop.id);
        currentStop = nearestStop;
      }
    }

    const orderedStops = route
      .map((id) => stops.find((s) => s.id === id)!)
      .filter(Boolean);
    const travelDistance = this.calculateTotalDistance(orderedStops);
    const travelTime = this.calculateTotalTime(orderedStops);

    return {
      algorithm: "nearest_neighbor",
      orderArr: route,
      travelTime,
      travelDistance,
      score: this.calculateScore(
        {
          travelTime,
          travelDistance,
          priorityViolations: this.calculatePriorityViolations(orderedStops),
          aiConfidence: 0,
          riskPenalty: 0,
        },
        weights,
      ),
      details: {
        duration_ms: Date.now() - startTime,
        priority_violations: this.calculatePriorityViolations(orderedStops),
        risk_penalty: 0,
        usedTrafficData: !!this.trafficMatrix,
      },
    };
  }

  private async runSimulatedAnnealing(
    stops: DeliveryStop[],
    timeBudget: number,
    weights: AlgorithmWeights,
    driverId?: string,
  ): Promise<OptimizationCandidate> {
    const startTime = Date.now();

    let currentRoute = [...stops];
    let bestRoute = [...currentRoute];
    let temperature = this.config.hyperparameters.sa.initialTemperature;
    const coolingRate = this.config.hyperparameters.sa.coolingRate;
    const minTemperature = 1;

    while (
      temperature > minTemperature &&
      Date.now() - startTime < timeBudget
    ) {
      // 2-opt neighbor generation
      const newRoute = this.generate2OptNeighbor(currentRoute);

      const currentCost = this.calculateRouteCost(currentRoute);
      const newCost = this.calculateRouteCost(newRoute);
      const deltaE = newCost - currentCost;

      // Accept or reject
      if (deltaE < 0 || Math.random() < Math.exp(-deltaE / temperature)) {
        currentRoute = newRoute;

        if (
          this.calculateRouteCost(currentRoute) <
          this.calculateRouteCost(bestRoute)
        ) {
          bestRoute = [...currentRoute];
        }
      }

      temperature *= coolingRate;
    }

    const orderArr = bestRoute.map((stop) => stop.id);
    const travelDistance = this.calculateTotalDistance(bestRoute);
    const travelTime = this.calculateTotalTime(bestRoute);

    return {
      algorithm: "simulated_annealing",
      orderArr,
      travelTime,
      travelDistance,
      score: this.calculateScore(
        {
          travelTime,
          travelDistance,
          priorityViolations: this.calculatePriorityViolations(bestRoute),
          aiConfidence: 0,
          riskPenalty: 0,
        },
        weights,
      ),
      details: {
        duration_ms: Date.now() - startTime,
        priority_violations: this.calculatePriorityViolations(bestRoute),
        risk_penalty: 0,
        usedTrafficData: !!this.trafficMatrix,
        experimentVariant: driverId
          ? (await experimentService.getVariant(
              driverId,
              "heavy_optimizers_rollout",
            )) || undefined
          : undefined,
      },
    };
  }

  private async runGeneticAlgorithm(
    stops: DeliveryStop[],
    mode: "balanced" | "optimal",
    weights: AlgorithmWeights,
    driverId?: string,
  ): Promise<OptimizationCandidate> {
    const startTime = Date.now();
    const config = this.config.hyperparameters.ga;

    const populationSize = config.populationSize[mode];
    const generations = config.generations[mode];

    // Initialize population
    let population = this.generateInitialPopulation(stops, populationSize);

    for (let gen = 0; gen < generations; gen++) {
      // Evaluate fitness
      const fitness = population.map(
        (route) => 1 / (this.calculateRouteCost(route) + 1),
      );

      // Selection (tournament)
      const selected = this.tournamentSelection(
        population,
        fitness,
        populationSize,
      );

      // Crossover
      const offspring: DeliveryStop[][] = [];
      for (let i = 0; i < selected.length; i += 2) {
        const parent1 = selected[i];
        const parent2 = selected[i + 1] || selected[0];

        if (Math.random() < config.crossoverRate) {
          const [child1, child2] = this.orderCrossover(parent1, parent2);
          offspring.push(child1, child2);
        } else {
          offspring.push([...parent1], [...parent2]);
        }
      }

      // Mutation
      const mutated = offspring.map((route) =>
        Math.random() < config.mutationRate ? this.mutateRoute(route) : route,
      );

      // Elitism - keep top 5%
      const eliteCount = Math.floor(populationSize * 0.05);
      const sortedByFitness = population
        .map((route, index) => ({ route, fitness: fitness[index] }))
        .sort((a, b) => b.fitness - a.fitness)
        .slice(0, eliteCount)
        .map((item) => item.route);

      population = [
        ...sortedByFitness,
        ...mutated.slice(0, populationSize - eliteCount),
      ];
    }

    // Get best route
    const fitness = population.map(
      (route) => 1 / (this.calculateRouteCost(route) + 1),
    );
    const bestIndex = fitness.indexOf(Math.max(...fitness));
    const bestRoute = population[bestIndex];

    const orderArr = bestRoute.map((stop) => stop.id);
    const travelDistance = this.calculateTotalDistance(bestRoute);
    const travelTime = this.calculateTotalTime(bestRoute);

    return {
      algorithm: "genetic_algorithm",
      orderArr,
      travelTime,
      travelDistance,
      score: this.calculateScore(
        {
          travelTime,
          travelDistance,
          priorityViolations: this.calculatePriorityViolations(bestRoute),
          aiConfidence: 0,
          riskPenalty: 0,
        },
        weights,
      ),
      details: {
        duration_ms: Date.now() - startTime,
        priority_violations: this.calculatePriorityViolations(bestRoute),
        risk_penalty: 0,
        usedTrafficData: !!this.trafficMatrix,
        experimentVariant: driverId
          ? (await experimentService.getVariant(
              driverId,
              "heavy_optimizers_rollout",
            )) || undefined
          : undefined,
      },
    };
  }

  private async runAIPredictor(
    stops: DeliveryStop[],
    timeout: number,
    weights: AlgorithmWeights,
    driverId?: string,
  ): Promise<OptimizationCandidate | null> {
    const startTime = Date.now();

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const response = await fetch("https://toolkit.rork.com/text/llm/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: [
            {
              role: "system",
              content: `You are an expert USPS route optimization AI. Return ONLY a JSON object with this exact format:
{
  "optimizedOrder": ["stop_id_1", "stop_id_2", ...],
  "estimatedTotalTime": 480,
  "confidenceScore": 0.92,
  "reasoning": "Brief explanation"
}`,
            },
            {
              role: "user",
              content: `Optimize this USPS delivery route with ${stops.length} stops:\n\n${JSON.stringify(
                stops.map((s) => ({
                  id: s.id,
                  address: s.address.substring(0, 50) + "...",
                  lat: s.lat,
                  lng: s.lng,
                  priority: s.priority,
                  timeWindow: s.timeWindow,
                  packageCount: s.packages.length,
                  requiresSignature: s.packages.some(
                    (p) => p.requiresSignature,
                  ),
                  estimatedDuration: s.estimatedDuration,
                })),
                null,
                2,
              )}`,
            },
          ],
        }),
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`AI API error: ${response.status}`);
      }

      const aiResult = await response.json();
      const parsed = this.parseAIResponse(aiResult.completion, stops);

      if (!parsed) {
        throw new Error("Failed to parse AI response");
      }

      const { orderArr, confidence } = parsed;
      const orderedStops = orderArr
        .map((id) => stops.find((s) => s.id === id)!)
        .filter(Boolean);

      if (orderedStops.length !== stops.length) {
        throw new Error("AI returned incomplete route");
      }

      const travelDistance = this.calculateTotalDistance(orderedStops);
      const travelTime = this.calculateTotalTime(orderedStops);

      return {
        algorithm: "ai_prediction",
        orderArr,
        travelTime,
        travelDistance,
        score: this.calculateScore(
          {
            travelTime,
            travelDistance,
            priorityViolations: this.calculatePriorityViolations(orderedStops),
            aiConfidence: confidence,
            riskPenalty: 0,
          },
          weights,
        ),
        details: {
          ai_confidence: confidence,
          duration_ms: Date.now() - startTime,
          priority_violations: this.calculatePriorityViolations(orderedStops),
          risk_penalty: 0,
          usedTrafficData: !!this.trafficMatrix,
          experimentVariant: driverId
            ? (await experimentService.getVariant(
                driverId,
                "ai_predictor_rollout",
              )) || undefined
            : undefined,
        },
      };
    } catch (error) {
      console.warn("AI predictor failed:", error);
      return null;
    }
  }

  private chooseBestCandidate(
    candidates: OptimizationCandidate[],
    stops: DeliveryStop[],
    weights: AlgorithmWeights,
  ): OptimizationCandidate {
    if (candidates.length === 0) {
      throw new Error("No candidates available");
    }

    // Sort by score (highest first)
    const sorted = candidates.sort((a, b) => b.score - a.score);

    // Log selection details
    console.log("🏆 Candidate scores:");
    sorted.forEach((candidate) => {
      console.log(
        `  ${candidate.algorithm}: ${candidate.score.toFixed(3)} (${candidate.travelTime}s, ${candidate.travelDistance.toFixed(1)}mi)`,
      );
    });

    return sorted[0];
  }

  private calculateScore(
    metrics: {
      travelTime: number;
      travelDistance: number;
      priorityViolations: number;
      aiConfidence: number;
      riskPenalty: number;
    },
    weights: AlgorithmWeights,
  ): number {
    // Normalize metrics (assuming reasonable ranges)
    const normTime = Math.min(1, metrics.travelTime / 28800); // 8 hours max
    const normDistance = Math.min(1, metrics.travelDistance / 100); // 100 miles max
    const normPriorityViolations = Math.min(1, metrics.priorityViolations / 10); // 10 violations max

    const score =
      weights.travel_time * (1 - normTime) +
      weights.travel_distance * (1 - normDistance) +
      weights.priority_violations * normPriorityViolations +
      weights.ai_confidence * metrics.aiConfidence +
      weights.risk_penalty * metrics.riskPenalty;

    return Math.max(0, Math.min(1, score));
  }

  // Helper methods
  private calculateDistance(stop1: DeliveryStop, stop2: DeliveryStop): number {
    const R = 3959; // Earth's radius in miles
    const dLat = ((stop2.lat - stop1.lat) * Math.PI) / 180;
    const dLon = ((stop2.lng - stop1.lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((stop1.lat * Math.PI) / 180) *
        Math.cos((stop2.lat * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Get distance between stops using traffic matrix if available, fallback to haversine
   */
  private getDistanceBetweenStops(
    stop1: DeliveryStop,
    stop2: DeliveryStop,
  ): number {
    if (this.trafficMatrix) {
      const index1 = this.trafficMatrix.sources.findIndex(
        (s) =>
          Math.abs(s.lat - stop1.lat) < 0.0001 &&
          Math.abs(s.lng - stop1.lng) < 0.0001,
      );
      const index2 = this.trafficMatrix.destinations.findIndex(
        (s) =>
          Math.abs(s.lat - stop2.lat) < 0.0001 &&
          Math.abs(s.lng - stop2.lng) < 0.0001,
      );

      if (
        index1 >= 0 &&
        index2 >= 0 &&
        this.trafficMatrix.distances[index1]?.[index2]
      ) {
        return this.trafficMatrix.distances[index1][index2] / 1609.34; // meters to miles
      }
    }

    return this.calculateDistance(stop1, stop2);
  }

  /**
   * Get travel time between stops using traffic matrix if available
   */
  private getTravelTimeBetweenStops(
    stop1: DeliveryStop,
    stop2: DeliveryStop,
  ): number {
    if (this.trafficMatrix) {
      const index1 = this.trafficMatrix.sources.findIndex(
        (s) =>
          Math.abs(s.lat - stop1.lat) < 0.0001 &&
          Math.abs(s.lng - stop1.lng) < 0.0001,
      );
      const index2 = this.trafficMatrix.destinations.findIndex(
        (s) =>
          Math.abs(s.lat - stop2.lat) < 0.0001 &&
          Math.abs(s.lng - stop2.lng) < 0.0001,
      );

      if (
        index1 >= 0 &&
        index2 >= 0 &&
        this.trafficMatrix.durations[index1]?.[index2]
      ) {
        return this.trafficMatrix.durations[index1][index2]; // seconds
      }
    }

    // Fallback to distance-based estimation
    const distance = this.calculateDistance(stop1, stop2);
    return distance * 120; // 2 minutes per mile average
  }

  private calculateTotalDistance(stops: DeliveryStop[]): number {
    let total = 0;
    for (let i = 0; i < stops.length - 1; i++) {
      total += this.calculateDistance(stops[i], stops[i + 1]);
    }
    return total;
  }

  private calculateTotalTime(stops: DeliveryStop[]): number {
    let travelTime = 0;

    // Use traffic-aware travel times if available
    for (let i = 0; i < stops.length - 1; i++) {
      travelTime += this.getTravelTimeBetweenStops(stops[i], stops[i + 1]);
    }

    // If no traffic data, fallback to distance-based estimation
    if (travelTime === 0) {
      travelTime = this.calculateTotalDistance(stops) * 120; // 2 min per mile average
    }

    const serviceTime = stops.reduce(
      (total, stop) => total + stop.estimatedDuration,
      0,
    );
    return travelTime + serviceTime;
  }

  private calculateRouteCost(stops: DeliveryStop[]): number {
    return (
      this.calculateTotalDistance(stops) +
      this.calculateTotalTime(stops) * 0.001
    );
  }

  private calculatePriorityViolations(stops: DeliveryStop[]): number {
    let violations = 0;
    for (let i = 0; i < stops.length - 1; i++) {
      const current = stops[i];
      const next = stops[i + 1];

      // Express should come before standard
      if (current.priority === "standard" && next.priority === "express") {
        violations++;
      }
      // Signature required should be prioritized
      if (
        current.priority === "standard" &&
        next.priority === "signature_required"
      ) {
        violations++;
      }
    }
    return violations;
  }

  private generate2OptNeighbor(route: DeliveryStop[]): DeliveryStop[] {
    const newRoute = [...route];
    const i = Math.floor(Math.random() * newRoute.length);
    const j = Math.floor(Math.random() * newRoute.length);

    if (i !== j) {
      // Reverse segment between i and j
      const start = Math.min(i, j);
      const end = Math.max(i, j);
      const segment = newRoute.slice(start, end + 1).reverse();
      newRoute.splice(start, end - start + 1, ...segment);
    }

    return newRoute;
  }

  private generateInitialPopulation(
    stops: DeliveryStop[],
    size: number,
  ): DeliveryStop[][] {
    const population: DeliveryStop[][] = [];
    for (let i = 0; i < size; i++) {
      const shuffled = [...stops].sort(() => Math.random() - 0.5);
      population.push(shuffled);
    }
    return population;
  }

  private tournamentSelection(
    population: DeliveryStop[][],
    fitness: number[],
    size: number,
  ): DeliveryStop[][] {
    const selected: DeliveryStop[][] = [];
    const tournamentSize = 3;

    for (let i = 0; i < size; i++) {
      let best = 0;
      for (let j = 0; j < tournamentSize; j++) {
        const candidate = Math.floor(Math.random() * population.length);
        if (fitness[candidate] > fitness[best]) {
          best = candidate;
        }
      }
      selected.push([...population[best]]);
    }

    return selected;
  }

  private orderCrossover(
    parent1: DeliveryStop[],
    parent2: DeliveryStop[],
  ): [DeliveryStop[], DeliveryStop[]] {
    const size = parent1.length;
    const start = Math.floor(Math.random() * size);
    const end = Math.floor(Math.random() * (size - start)) + start;

    const child1: (DeliveryStop | null)[] = new Array(size).fill(null);
    const child2: (DeliveryStop | null)[] = new Array(size).fill(null);

    // Copy segments
    for (let i = start; i <= end; i++) {
      child1[i] = parent1[i];
      child2[i] = parent2[i];
    }

    // Fill remaining positions
    this.fillRemainingPositions(child1, parent2, start, end);
    this.fillRemainingPositions(child2, parent1, start, end);

    return [
      child1.filter(Boolean) as DeliveryStop[],
      child2.filter(Boolean) as DeliveryStop[],
    ];
  }

  private fillRemainingPositions(
    child: (DeliveryStop | null)[],
    parent: DeliveryStop[],
    start: number,
    end: number,
  ) {
    let childIndex = 0;
    for (let i = 0; i < parent.length; i++) {
      if (childIndex === start) childIndex = end + 1;
      if (childIndex >= child.length) break;

      const gene = parent[i];
      if (!child.some((c) => c?.id === gene.id)) {
        child[childIndex] = gene;
        childIndex++;
      }
    }
  }

  private mutateRoute(route: DeliveryStop[]): DeliveryStop[] {
    const mutated = [...route];
    const i = Math.floor(Math.random() * mutated.length);
    const j = Math.floor(Math.random() * mutated.length);
    [mutated[i], mutated[j]] = [mutated[j], mutated[i]];
    return mutated;
  }

  private parseAIResponse(
    response: string,
    stops: DeliveryStop[],
  ): { orderArr: string[]; confidence: number } | null {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.optimizedOrder && Array.isArray(parsed.optimizedOrder)) {
          const confidence = Math.max(
            0,
            Math.min(1, parsed.confidenceScore || 0.75),
          );
          return {
            orderArr: parsed.optimizedOrder,
            confidence,
          };
        }
      }
      return null;
    } catch {
      return null;
    }
  }

  private async withTimeout<T>(
    promise: Promise<T>,
    timeout: number,
  ): Promise<T> {
    return Promise.race([
      promise,
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Timeout")), timeout),
      ),
    ]);
  }

  private recordMetrics(routeId: string, metrics: any) {
    this.metrics.set(routeId, {
      ...metrics,
      timestamp: Date.now(),
    });

    // Keep only last 100 entries
    if (this.metrics.size > 100) {
      const firstKey = this.metrics.keys().next().value;
      if (firstKey) {
        this.metrics.delete(firstKey);
      }
    }
  }

  /**
   * Record experiment metrics for A/B testing analysis
   */
  private async recordExperimentMetrics(params: {
    routeId: string;
    driverId: string;
    selected: OptimizationCandidate;
    baselineTime: number;
    experimentsActive: string[];
  }) {
    const { routeId, driverId, selected, baselineTime, experimentsActive } =
      params;

    for (const experimentKey of experimentsActive) {
      const variant = await experimentService.getVariant(
        driverId,
        experimentKey,
      );
      if (variant) {
        const timeSavedMin = (baselineTime - selected.travelTime) / 60;
        const fuelSavedEst = Math.max(0, timeSavedMin * 0.1); // rough estimate

        await experimentService.recordMetric({
          experimentKey,
          variant,
          routeId,
          driverId,
          selectedAlgorithm: selected.algorithm,
          travelTimeBefore: baselineTime,
          travelTimeAfter: selected.travelTime,
          timeSavedMin,
          fuelSavedEst,
          errorRate: selected.details.error ? 1 : 0,
          aiConfidence: selected.details.ai_confidence,
        });
      }
    }
  }

  getMetrics(): Map<string, any> {
    return new Map(this.metrics);
  }
}

export default RouteOrchestrator;
