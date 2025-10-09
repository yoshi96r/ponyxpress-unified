/**
 * AdminAPI.ts
 *
 * Express-style API endpoints for admin functionality.
 * These can be used with Express.js, Fastify, or similar Node.js frameworks.
 *
 * Usage:
 * import { AdminAPI } from './services/AdminAPI';
 * app.use('/api/admin', AdminAPI.router);
 */

import { weightsService } from "./WeightsService";
import { experimentService, ExperimentMetric } from "./ExperimentService";
import { trafficService } from "./TrafficService";

// Mock Express-style types for demonstration
interface Request {
  params: Record<string, string>;
  body: any;
  query: Record<string, string>;
}

interface Response {
  status: (code: number) => Response;
  json: (data: any) => void;
  send: (data: any) => void;
}

type Handler = (req: Request, res: Response) => Promise<void> | void;

export class AdminAPI {
  /**
   * GET /api/admin/weights
   * Get all weight configurations by scope
   */
  static getWeights: Handler = async (req, res) => {
    try {
      const { scope, driverId, regionId } = req.query;

      if (scope) {
        // Get specific scope configuration
        const config = weightsService.getWeightConfiguration(scope);
        const history = weightsService.getConfigurationHistory(scope);

        return res.json({
          current: config,
          history,
          scope,
        });
      } else {
        // Get effective weights for driver/region
        const effectiveWeights = await weightsService.getEffectiveWeights({
          driverId,
          regionId,
        });

        const allScopes = weightsService.getAllScopes();

        return res.json({
          effectiveWeights,
          availableScopes: allScopes,
        });
      }
    } catch (error) {
      console.error("GET /weights error:", error);
      res.status(500).json({ error: "Failed to fetch weights" });
    }
  };

  /**
   * POST /api/admin/weights
   * Create or update weight configuration
   */
  static createWeights: Handler = async (req, res) => {
    try {
      const { scope, weights, description, createdBy } = req.body;

      if (!scope || !weights) {
        return res
          .status(400)
          .json({ error: "Scope and weights are required" });
      }

      // Validate weights
      const validation = weightsService.validateWeights(weights);
      if (!validation.valid) {
        return res.status(400).json({
          error: "Invalid weights",
          details: validation.errors,
        });
      }

      const configId = await weightsService.saveWeightConfiguration({
        scope,
        weights,
        active: true,
        description: description || `Updated weights for ${scope}`,
        createdBy: createdBy || "admin",
      });

      res.json({
        success: true,
        configId,
        message: "Weight configuration saved successfully",
      });
    } catch (error) {
      console.error("POST /weights error:", error);
      res.status(500).json({ error: "Failed to save weights" });
    }
  };

  /**
   * POST /api/admin/weights/:scope/rollback
   * Rollback weight configuration to previous version
   */
  static rollbackWeights: Handler = async (req, res) => {
    try {
      const { scope } = req.params;
      const { version } = req.body;

      if (!version) {
        return res.status(400).json({ error: "Version is required" });
      }

      const success = await weightsService.rollbackConfiguration(
        scope,
        parseInt(version),
      );

      if (success) {
        res.json({
          success: true,
          message: `Rolled back to version ${version}`,
        });
      } else {
        res.status(404).json({ error: "Version not found or rollback failed" });
      }
    } catch (error) {
      console.error("POST /weights/rollback error:", error);
      res.status(500).json({ error: "Failed to rollback weights" });
    }
  };

  /**
   * GET /api/admin/weights/recommendations/:scope
   * Get weight recommendations for scope
   */
  static getWeightRecommendations: Handler = async (req, res) => {
    try {
      const { scope } = req.params;
      const recommendations = weightsService.getWeightRecommendations(scope);

      res.json(recommendations);
    } catch (error) {
      console.error("GET /weights/recommendations error:", error);
      res.status(500).json({ error: "Failed to get recommendations" });
    }
  };

  /**
   * GET /api/admin/experiments
   * Get all experiments with analysis
   */
  static getExperiments: Handler = async (req, res) => {
    try {
      const experiments = experimentService.getAllExperiments();
      const experimentsWithAnalysis = experiments.map((experiment) => {
        const analysis = experimentService.getExperimentAnalysis(
          experiment.key,
        );
        const metrics = experimentService.getMetrics(experiment.key);

        return {
          ...experiment,
          analysis,
          recentMetrics: metrics.slice(-10), // Last 10 metrics
          totalMetrics: metrics.length,
        };
      });

      res.json({
        experiments: experimentsWithAnalysis,
        totalActive: experiments.filter((e) => e.active).length,
        totalMetrics: experimentService.getMetrics().length,
      });
    } catch (error) {
      console.error("GET /experiments error:", error);
      res.status(500).json({ error: "Failed to fetch experiments" });
    }
  };

  /**
   * POST /api/admin/experiments/:key/toggle
   * Toggle experiment active status
   */
  static toggleExperiment: Handler = async (req, res) => {
    try {
      const { key } = req.params;
      const { active } = req.body;

      const experiments = experimentService.getAllExperiments();
      const experiment = experiments.find((e) => e.key === key);

      if (!experiment) {
        return res.status(404).json({ error: "Experiment not found" });
      }

      experiment.active = active;
      experiment.updatedAt = new Date().toISOString();

      // In a real implementation, this would persist to database
      console.log(`Experiment ${key} ${active ? "activated" : "deactivated"}`);

      res.json({
        success: true,
        message: `Experiment ${active ? "activated" : "deactivated"}`,
        experiment,
      });
    } catch (error) {
      console.error("POST /experiments/toggle error:", error);
      res.status(500).json({ error: "Failed to toggle experiment" });
    }
  };

  /**
   * POST /api/admin/experiments/:key/rollout
   * Update experiment rollout percentage
   */
  static updateExperimentRollout: Handler = async (req, res) => {
    try {
      const { key } = req.params;
      const { percentage } = req.body;

      if (
        typeof percentage !== "number" ||
        percentage < 0 ||
        percentage > 100
      ) {
        return res.status(400).json({ error: "Invalid percentage (0-100)" });
      }

      const success = experimentService.updateRollout(key, percentage);

      if (success) {
        res.json({
          success: true,
          message: `Rollout updated to ${percentage}%`,
        });
      } else {
        res.status(404).json({ error: "Experiment not found" });
      }
    } catch (error) {
      console.error("POST /experiments/rollout error:", error);
      res.status(500).json({ error: "Failed to update rollout" });
    }
  };

  /**
   * GET /api/admin/experiments/:key/analysis
   * Get detailed experiment analysis
   */
  static getExperimentAnalysis: Handler = async (req, res) => {
    try {
      const { key } = req.params;
      const { timeframe = "7d" } = req.query;

      const analysis = experimentService.getExperimentAnalysis(key);
      const metrics = experimentService.getMetrics(key);

      if (!analysis) {
        return res.status(404).json({ error: "No analysis data available" });
      }

      // Filter metrics by timeframe
      const timeframeDays = parseInt(timeframe.replace("d", "")) || 7;
      const cutoffDate = new Date(
        Date.now() - timeframeDays * 24 * 60 * 60 * 1000,
      );
      const filteredMetrics = metrics.filter(
        (m) => new Date(m.timestamp) > cutoffDate,
      );

      // Calculate additional insights
      const controlMetrics = filteredMetrics.filter(
        (m) => m.variant === "control",
      );
      const treatmentMetrics = filteredMetrics.filter(
        (m) => m.variant === "treatment",
      );

      const insights = {
        sampleSizeAdequate:
          controlMetrics.length + treatmentMetrics.length >= 30,
        confidenceLevel: analysis.significance ? 0.95 : 0.8,
        recommendedAction: this.getRecommendedAction(analysis),
        riskAssessment: this.assessRisk(analysis, filteredMetrics),
      };

      res.json({
        analysis,
        metrics: filteredMetrics,
        insights,
        timeframe: `${timeframeDays} days`,
      });
    } catch (error) {
      console.error("GET /experiments/analysis error:", error);
      res.status(500).json({ error: "Failed to get analysis" });
    }
  };

  /**
   * POST /api/admin/experiments/:key/safety-check
   * Manually trigger safety gate evaluation
   */
  static checkExperimentSafety: Handler = async (req, res) => {
    try {
      const { key } = req.params;

      // This would trigger the safety gate check in ExperimentService
      // For now, we'll simulate it
      const analysis = experimentService.getExperimentAnalysis(key);

      if (!analysis) {
        return res.status(404).json({ error: "Experiment not found" });
      }

      const safetyStatus = {
        safe: analysis.lift.timeSaved > -5, // Less than 5 min time increase
        timeSavedLift: analysis.lift.timeSaved,
        sampleSize: analysis.control.count + analysis.treatment.count,
        significance: analysis.significance,
        recommendation:
          analysis.lift.timeSaved < -10
            ? "DISABLE_IMMEDIATELY"
            : analysis.lift.timeSaved < -5
              ? "REDUCE_ROLLOUT"
              : "CONTINUE",
      };

      res.json({
        experimentKey: key,
        safetyStatus,
        checkedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error("POST /experiments/safety-check error:", error);
      res.status(500).json({ error: "Failed to check safety" });
    }
  };

  /**
   * GET /api/admin/traffic/stats
   * Get traffic service statistics
   */
  static getTrafficStats: Handler = async (req, res) => {
    try {
      const stats = trafficService.getCacheStats();

      res.json({
        cache: stats,
        providers: {
          mapbox: process.env.EXPO_PUBLIC_MAPBOX_TOKEN
            ? "configured"
            : "not_configured",
          osrm: "available",
          haversine: "fallback",
        },
        status: "operational",
      });
    } catch (error) {
      console.error("GET /traffic/stats error:", error);
      res.status(500).json({ error: "Failed to get traffic stats" });
    }
  };

  /**
   * POST /api/admin/traffic/clear-cache
   * Clear traffic service cache
   */
  static clearTrafficCache: Handler = async (req, res) => {
    try {
      trafficService.clearCache();

      res.json({
        success: true,
        message: "Traffic cache cleared successfully",
      });
    } catch (error) {
      console.error("POST /traffic/clear-cache error:", error);
      res.status(500).json({ error: "Failed to clear cache" });
    }
  };

  /**
   * GET /api/admin/health
   * Health check endpoint
   */
  static healthCheck: Handler = async (req, res) => {
    try {
      const health = {
        status: "healthy",
        timestamp: new Date().toISOString(),
        services: {
          weights: "operational",
          experiments: "operational",
          traffic: "operational",
        },
        version: "1.0.0",
      };

      res.json(health);
    } catch (error) {
      console.error("GET /health error:", error);
      res.status(500).json({
        status: "unhealthy",
        error: "Health check failed",
      });
    }
  };

  // Helper methods
  private static getRecommendedAction(analysis: any): string {
    if (!analysis.significance) {
      return "CONTINUE_TESTING";
    }

    if (analysis.lift.timeSaved > 5) {
      return "SCALE_UP";
    } else if (analysis.lift.timeSaved < -5) {
      return "DISABLE";
    } else {
      return "MONITOR";
    }
  }

  private static assessRisk(
    analysis: any,
    metrics: ExperimentMetric[],
  ): string {
    const negativeOutcomes = metrics.filter(
      (m) => m.variant === "treatment" && m.timeSavedMin < 0,
    ).length;
    const treatmentCount = metrics.filter(
      (m) => m.variant === "treatment",
    ).length;
    const negativeRate =
      treatmentCount > 0 ? negativeOutcomes / treatmentCount : 0;

    if (negativeRate > 0.4) return "HIGH";
    if (negativeRate > 0.2) return "MEDIUM";
    return "LOW";
  }
}

// Express.js router setup example
/*
import express from 'express';

const router = express.Router();

// Weights endpoints
router.get('/weights', AdminAPI.getWeights);
router.post('/weights', AdminAPI.createWeights);
router.post('/weights/:scope/rollback', AdminAPI.rollbackWeights);
router.get('/weights/recommendations/:scope', AdminAPI.getWeightRecommendations);

// Experiments endpoints
router.get('/experiments', AdminAPI.getExperiments);
router.post('/experiments/:key/toggle', AdminAPI.toggleExperiment);
router.post('/experiments/:key/rollout', AdminAPI.updateExperimentRollout);
router.get('/experiments/:key/analysis', AdminAPI.getExperimentAnalysis);
router.post('/experiments/:key/safety-check', AdminAPI.checkExperimentSafety);

// Traffic endpoints
router.get('/traffic/stats', AdminAPI.getTrafficStats);
router.post('/traffic/clear-cache', AdminAPI.clearTrafficCache);

// Health check
router.get('/health', AdminAPI.healthCheck);

export { router as AdminAPIRouter };
*/

export default AdminAPI;
