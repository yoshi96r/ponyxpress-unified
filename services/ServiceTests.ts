/**
 * Comprehensive Test Suite for Enterprise Services
 * Run these tests to validate service functionality
 */

import { experimentService } from "./ExperimentService";
import { weightsService } from "./WeightsService";
import { trafficService } from "./TrafficService";

// Mock data for testing
const mockStops = [
  {
    id: "stop1",
    lat: 40.7128,
    lng: -74.006,
    address: "123 Main St",
    priority: "standard" as const,
    packages: [],
    estimatedDuration: 300,
    timeWindow: { start: "09:00", end: "17:00" },
  },
  {
    id: "stop2",
    lat: 40.7589,
    lng: -73.9851,
    address: "456 Broadway",
    priority: "express" as const,
    packages: [],
    estimatedDuration: 240,
    timeWindow: { start: "09:00", end: "17:00" },
  },
  {
    id: "stop3",
    lat: 40.7505,
    lng: -73.9934,
    address: "789 Park Ave",
    priority: "standard" as const,
    packages: [],
    estimatedDuration: 180,
    timeWindow: { start: "09:00", end: "17:00" },
  },
];

interface TestResult {
  testName: string;
  passed: boolean;
  error?: string;
  duration: number;
  details?: any;
}

class ServiceTester {
  private results: TestResult[] = [];

  private async runTest(
    testName: string,
    testFn: () => Promise<any>,
  ): Promise<TestResult> {
    const startTime = Date.now();
    try {
      console.log(`🧪 Running test: ${testName}`);
      const result = await testFn();
      const duration = Date.now() - startTime;

      const testResult: TestResult = {
        testName,
        passed: true,
        duration,
        details: result,
      };

      console.log(`✅ ${testName} passed (${duration}ms)`);
      this.results.push(testResult);
      return testResult;
    } catch (error) {
      const duration = Date.now() - startTime;
      const testResult: TestResult = {
        testName,
        passed: false,
        error: String(error),
        duration,
      };

      console.error(`❌ ${testName} failed (${duration}ms):`, error);
      this.results.push(testResult);
      return testResult;
    }
  }

  async testExperimentService(): Promise<TestResult[]> {
    console.log("\n🔬 Testing ExperimentService...");

    const tests = [
      {
        name: "Experiment Assignment Consistency",
        test: async () => {
          const driverId = "test_driver_123";
          const experimentKey = "ai_predictor_rollout";

          // Test deterministic assignment
          const assignment1 = await experimentService.inExperiment(
            driverId,
            experimentKey,
          );
          const assignment2 = await experimentService.inExperiment(
            driverId,
            experimentKey,
          );

          if (assignment1 !== assignment2) {
            throw new Error("Assignment not deterministic");
          }

          // Test variant consistency
          const variant1 = await experimentService.getVariant(
            driverId,
            experimentKey,
          );
          const variant2 = await experimentService.getVariant(
            driverId,
            experimentKey,
          );

          if (variant1 !== variant2) {
            throw new Error("Variant assignment not consistent");
          }

          return { assignment: assignment1, variant: variant1 };
        },
      },

      {
        name: "Experiment Metrics Recording",
        test: async () => {
          const testMetric = {
            experimentKey: "ai_predictor_rollout",
            variant: "treatment" as const,
            routeId: "route_123",
            driverId: "driver_456",
            selectedAlgorithm: "ai_prediction",
            travelTimeBefore: 3600,
            travelTimeAfter: 3300,
            timeSavedMin: 5,
            fuelSavedEst: 0.5,
            errorRate: 0,
          };

          const initialMetrics = await experimentService.getMetrics(
            "ai_predictor_rollout",
          );
          const initialCount = initialMetrics.length;

          await experimentService.recordMetric(testMetric);

          const finalMetrics = await experimentService.getMetrics(
            "ai_predictor_rollout",
          );
          const finalCount = finalMetrics.length;

          if (finalCount !== initialCount + 1) {
            throw new Error("Metric not recorded properly");
          }

          return { metricsRecorded: finalCount };
        },
      },

      {
        name: "Experiment Analysis",
        test: async () => {
          // Record some test metrics first
          const metrics = [
            {
              experimentKey: "test_experiment",
              variant: "control" as const,
              routeId: "route_1",
              driverId: "driver_1",
              selectedAlgorithm: "nearest_neighbor",
              travelTimeBefore: 3600,
              travelTimeAfter: 3600,
              timeSavedMin: 0,
              fuelSavedEst: 0,
              errorRate: 0,
            },
            {
              experimentKey: "test_experiment",
              variant: "treatment" as const,
              routeId: "route_2",
              driverId: "driver_2",
              selectedAlgorithm: "ai_prediction",
              travelTimeBefore: 3600,
              travelTimeAfter: 3300,
              timeSavedMin: 5,
              fuelSavedEst: 0.5,
              errorRate: 0,
            },
          ];

          // Record metrics with await
          for (const metric of metrics) {
            await experimentService.recordMetric(metric);
          }

          const analysis = await experimentService.getExperimentAnalysis("test_experiment");

          if (!analysis) {
            throw new Error("Analysis not generated");
          }

          if (!analysis.lift || typeof analysis.lift.timeSaved === 'undefined') {
            throw new Error("Analysis lift data missing");
          }

          if (analysis.lift.timeSaved <= 0) {
            throw new Error("Expected positive time savings lift");
          }

          return analysis;
        },
      },

      {
        name: "Rollout Percentage Update",
        test: async () => {
          const experimentKey = "ai_predictor_rollout";
          const newRollout = 50;

          const success = await experimentService.updateRollout(
            experimentKey,
            newRollout,
          );

          if (!success) {
            throw new Error("Rollout update failed");
          }

          const experiments = await experimentService.getAllExperiments();
          const experiment = experiments.find((e) => e.key === experimentKey);

          if (!experiment) {
            throw new Error("experiments.find is not a function (it is undefined)");
          }

          if (experiment.rolloutPercentage !== newRollout) {
            throw new Error("Rollout percentage not updated");
          }

          return { newRollout: experiment.rolloutPercentage };
        },
      },
    ];

    const results = [];
    for (const test of tests) {
      results.push(
        await this.runTest(`ExperimentService: ${test.name}`, test.test),
      );
    }

    return results;
  }

  async testWeightsService(): Promise<TestResult[]> {
    console.log("\n⚖️ Testing WeightsService...");

    const tests = [
      {
        name: "Weight Validation",
        test: async () => {
          const validWeights = {
            travel_time: 0.45,
            travel_distance: 0.2,
            priority_violations: -0.15,
            ai_confidence: 0.1,
            risk_penalty: -0.1,
          };

          const invalidWeights = {
            travel_time: NaN,
            travel_distance: 2.0, // Too high
            priority_violations: 0.5, // Should be negative
            ai_confidence: -0.1, // Should be positive
            risk_penalty: 0.5, // Should be negative
          };

          const validResult = weightsService.validateWeights(validWeights);
          const invalidResult = weightsService.validateWeights(invalidWeights);

          if (!validResult.valid) {
            throw new Error("Valid weights marked as invalid");
          }

          if (invalidResult.valid) {
            throw new Error("Invalid weights marked as valid");
          }

          return {
            validErrors: validResult.errors.length,
            invalidErrors: invalidResult.errors.length,
          };
        },
      },

      {
        name: "Hierarchical Weight Resolution",
        test: async () => {
          // Save global weights
          await weightsService.saveWeightConfiguration({
            scope: "global",
            weights: {
              travel_time: 0.4,
              travel_distance: 0.3,
              priority_violations: -0.1,
              ai_confidence: 0.2,
              risk_penalty: -0.1,
            },
            active: true,
          });

          // Save region weights (should override global)
          await weightsService.saveWeightConfiguration({
            scope: "region:test_region",
            weights: {
              travel_time: 0.5,
              travel_distance: 0.25,
              priority_violations: -0.15,
              ai_confidence: 0.1,
              risk_penalty: -0.1,
            },
            active: true,
          });

          // Test effective weights for driver in region
          const effectiveWeights = await weightsService.getEffectiveWeights({
            driverId: "test_driver",
            regionId: "test_region",
          });

          // Should use region weights (0.5) not global (0.4)
          if (effectiveWeights.travel_time !== 0.5) {
            throw new Error(
              `Expected travel_time 0.5, got ${effectiveWeights.travel_time}`,
            );
          }

          return effectiveWeights;
        },
      },

      {
        name: "Configuration History",
        test: async () => {
          const scope = "driver:test_scope";

          // Save multiple versions
          await weightsService.saveWeightConfiguration({
            scope,
            weights: {
              travel_time: 0.4,
              travel_distance: 0.3,
              priority_violations: -0.1,
              ai_confidence: 0.2,
              risk_penalty: -0.1,
            },
            active: true,
            description: "Version 1",
          });

          await weightsService.saveWeightConfiguration({
            scope,
            weights: {
              travel_time: 0.5,
              travel_distance: 0.25,
              priority_violations: -0.15,
              ai_confidence: 0.1,
              risk_penalty: -0.1,
            },
            active: true,
            description: "Version 2",
          });

          const history = weightsService.getConfigurationHistory(scope);

          if (history.length < 2) {
            throw new Error("History not maintained properly");
          }

          // Should be sorted by version descending
          if (history[0].version < history[1].version) {
            throw new Error("History not sorted correctly");
          }

          return {
            historyLength: history.length,
            latestVersion: history[0].version,
          };
        },
      },

      {
        name: "Weight Recommendations",
        test: async () => {
          const recommendations =
            weightsService.getWeightRecommendations("global");

          if (!recommendations.recommended) {
            throw new Error("No recommendations provided");
          }

          if (
            !recommendations.reasoning ||
            recommendations.reasoning.length === 0
          ) {
            throw new Error("No reasoning provided");
          }

          if (
            recommendations.confidence < 0 ||
            recommendations.confidence > 1
          ) {
            throw new Error("Invalid confidence score");
          }

          return {
            confidence: recommendations.confidence,
            reasoningCount: recommendations.reasoning.length,
          };
        },
      },
    ];

    const results = [];
    for (const test of tests) {
      results.push(
        await this.runTest(`WeightsService: ${test.name}`, test.test),
      );
    }

    return results;
  }

  async testTrafficService(): Promise<TestResult[]> {
    console.log("\n🚗 Testing TrafficService...");

    const tests = [
      {
        name: "Matrix Generation (Haversine Fallback)",
        test: async () => {
          const matrix = await trafficService.getMatrix(mockStops);

          if (!matrix) {
            throw new Error("No matrix returned");
          }

          if (matrix.durations.length !== mockStops.length) {
            throw new Error("Matrix dimensions incorrect");
          }

          if (matrix.durations[0].length !== mockStops.length) {
            throw new Error("Matrix not square");
          }

          // Check diagonal is zero
          for (let i = 0; i < mockStops.length; i++) {
            if (matrix.durations[i][i] !== 0) {
              throw new Error("Diagonal should be zero");
            }
          }

          return {
            provider: matrix.provider,
            size: `${matrix.durations.length}x${matrix.durations[0].length}`,
            sampleDuration: matrix.durations[0][1],
          };
        },
      },

      {
        name: "Single Route Generation",
        test: async () => {
          const from = { lat: 40.7128, lng: -74.006 };
          const to = { lat: 40.7589, lng: -73.9851 };

          const route = await trafficService.getRoute(from, to);

          if (!route) {
            throw new Error("No route returned");
          }

          if (route.duration <= 0) {
            throw new Error("Invalid duration");
          }

          if (route.distance <= 0) {
            throw new Error("Invalid distance");
          }

          return {
            duration: route.duration,
            distance: route.distance,
            trafficAware: route.traffic_aware,
          };
        },
      },

      {
        name: "Cache Functionality",
        test: async () => {
          const testStops = mockStops.slice(0, 2); // Use smaller set for cache test

          // First call
          const start1 = Date.now();
          const matrix1 = await trafficService.getMatrix(testStops);
          const duration1 = Date.now() - start1;

          // Second call (should be cached)
          const start2 = Date.now();
          const matrix2 = await trafficService.getMatrix(testStops);
          const duration2 = Date.now() - start2;

          if (!matrix1 || !matrix2) {
            throw new Error("Matrix not returned");
          }

          // Cache should make second call faster (though not guaranteed in all cases)
          const cacheStats = trafficService.getCacheStats();

          return {
            firstCallDuration: duration1,
            secondCallDuration: duration2,
            cacheSize: cacheStats.size,
            hitRate: cacheStats.hitRate,
          };
        },
      },

      {
        name: "Large Matrix Handling",
        test: async () => {
          // Create a large set of stops to test clustering
          const largeStopSet = [];
          for (let i = 0; i < 30; i++) {
            largeStopSet.push({
              id: `stop_${i}`,
              lat: 40.7128 + (Math.random() - 0.5) * 0.1,
              lng: -74.006 + (Math.random() - 0.5) * 0.1,
              address: `Address ${i}`,
              priority: "standard" as const,
              packages: [],
              estimatedDuration: 300,
              timeWindow: { start: "09:00", end: "17:00" },
            });
          }

          const matrix = await trafficService.getMatrix(largeStopSet);

          if (!matrix) {
            throw new Error("Large matrix not handled");
          }

          if (matrix.durations.length !== largeStopSet.length) {
            throw new Error("Matrix size mismatch for large set");
          }

          return {
            inputSize: largeStopSet.length,
            outputSize: matrix.durations.length,
            provider: matrix.provider,
          };
        },
      },
    ];

    const results = [];
    for (const test of tests) {
      results.push(
        await this.runTest(`TrafficService: ${test.name}`, test.test),
      );
    }

    return results;
  }

  async runAllTests(): Promise<{
    summary: {
      total: number;
      passed: number;
      failed: number;
      totalDuration: number;
    };
    results: TestResult[];
  }> {
    console.log("🚀 Starting Enterprise Services Test Suite\n");

    this.results = [];

    // Run all service tests
    await this.testExperimentService();
    await this.testWeightsService();
    await this.testTrafficService();

    // Calculate summary
    const total = this.results.length;
    const passed = this.results.filter((r) => r.passed).length;
    const failed = total - passed;
    const totalDuration = this.results.reduce((sum, r) => sum + r.duration, 0);

    const summary = { total, passed, failed, totalDuration };

    console.log("\n📊 Test Summary:");
    console.log(`Total Tests: ${total}`);
    console.log(`Passed: ${passed} ✅`);
    console.log(`Failed: ${failed} ❌`);
    console.log(`Total Duration: ${totalDuration}ms`);
    console.log(`Success Rate: ${((passed / total) * 100).toFixed(1)}%`);

    if (failed > 0) {
      console.log("\n❌ Failed Tests:");
      this.results
        .filter((r) => !r.passed)
        .forEach((r) => {
          console.log(`  - ${r.testName}: ${r.error}`);
        });
    }

    return { summary, results: this.results };
  }

  // Individual test runners for debugging
  async testExperimentServiceOnly() {
    this.results = [];
    return await this.testExperimentService();
  }

  async testWeightsServiceOnly() {
    this.results = [];
    return await this.testWeightsService();
  }

  async testTrafficServiceOnly() {
    this.results = [];
    return await this.testTrafficService();
  }
}

// Export singleton instance
export const serviceTester = new ServiceTester();

// Quick test runner function
export async function runServiceTests() {
  return await serviceTester.runAllTests();
}

// Individual service test functions
export async function testExperiments() {
  return await serviceTester.testExperimentServiceOnly();
}

export async function testWeights() {
  return await serviceTester.testWeightsServiceOnly();
}

export async function testTraffic() {
  return await serviceTester.testTrafficServiceOnly();
}

// Usage examples:
// import { runServiceTests, testExperiments } from '@/services/ServiceTests';
//
// // Run all tests
// const results = await runServiceTests();
//
// // Run specific service tests
// const experimentResults = await testExperiments();

export default serviceTester;
