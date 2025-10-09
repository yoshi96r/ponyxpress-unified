import createContextHook from "@nkzw/create-context-hook";
import { useState, useCallback, useMemo } from "react";

// Define interfaces locally to avoid circular dependencies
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

export interface OptimizedRoute {
  stops: DeliveryStop[];
  totalDistance: number;
  estimatedDuration: number;
  fuelEstimate: number;
  optimizationScore: number;
  alternativeRoutes?: OptimizedRoute[];
}

export interface TrafficData {
  congestionLevel: "low" | "medium" | "high";
  incidents: {
    type: "accident" | "construction" | "weather";
    location: { lat: number; lng: number };
    severity: number;
  }[];
  averageSpeed: number;
}

export interface RouteInsights {
  efficiencyScore: number;
  recommendations: string[];
  riskFactors: {
    type: "weather" | "traffic" | "time_constraint" | "package_complexity";
    severity: "low" | "medium" | "high";
    description: string;
    mitigation: string;
  }[];
  estimatedSavings: {
    time: number; // minutes
    fuel: number; // gallons
    cost: number; // dollars
  };
}

export const [RouteOptimizationProvider, useRouteOptimization] =
  createContextHook(() => {
    const [currentRoute, setCurrentRoute] = useState<OptimizedRoute | null>(
      null,
    );
    const [isOptimizing, setIsOptimizing] = useState(false);
    const [trafficData, setTrafficData] = useState<TrafficData | null>(null);
    const [routeHistory, setRouteHistory] = useState<OptimizedRoute[]>([]);

    // Helper functions
    const calculateDistance = (
      stop1: DeliveryStop,
      stop2: DeliveryStop,
    ): number => {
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
    };

    const calculateTotalDistance = (stops: DeliveryStop[]): number => {
      let total = 0;
      for (let i = 0; i < stops.length - 1; i++) {
        total += calculateDistance(stops[i], stops[i + 1]);
      }
      return total;
    };

    const calculateEstimatedDuration = (stops: DeliveryStop[]): number => {
      return stops.reduce((total, stop) => total + stop.estimatedDuration, 0);
    };

    const calculateFuelEstimate = (stops: DeliveryStop[]): number => {
      const totalDistance = calculateTotalDistance(stops);
      const avgMPG = 12; // USPS truck average
      return totalDistance / avgMPG;
    };

    const nearestNeighborOptimization = (
      stops: DeliveryStop[],
    ): OptimizedRoute => {
      if (stops.length === 0) {
        return {
          stops: [],
          totalDistance: 0,
          estimatedDuration: 0,
          fuelEstimate: 0,
          optimizationScore: 0,
        };
      }

      const optimizedStops = [...stops];
      const visited = new Set<string>();
      const route: DeliveryStop[] = [];

      // Start from depot (driver's current location)
      let currentStop = optimizedStops[0];
      route.push(currentStop);
      visited.add(currentStop.id);

      while (route.length < optimizedStops.length) {
        let nearestStop: DeliveryStop | null = null;
        let minDistance = Infinity;

        for (const stop of optimizedStops) {
          if (!visited.has(stop.id)) {
            const distance = calculateDistance(currentStop, stop);
            if (distance < minDistance) {
              minDistance = distance;
              nearestStop = stop;
            }
          }
        }

        if (nearestStop) {
          route.push(nearestStop);
          visited.add(nearestStop.id);
          currentStop = nearestStop;
        } else {
          break;
        }
      }

      return {
        stops: route,
        totalDistance: calculateTotalDistance(route),
        estimatedDuration: calculateEstimatedDuration(route),
        fuelEstimate: calculateFuelEstimate(route),
        optimizationScore: 75,
      };
    };

    const fetchTrafficData = async (
      stops: DeliveryStop[],
    ): Promise<TrafficData> => {
      // Mock traffic data - would integrate with Google Maps Traffic API or similar
      return {
        congestionLevel: "medium",
        incidents: [],
        averageSpeed: 25,
      };
    };

    const adjustDurationForTraffic = (
      baseDuration: number,
      traffic: TrafficData,
    ): number => {
      const multiplier =
        traffic.congestionLevel === "high"
          ? 1.5
          : traffic.congestionLevel === "medium"
            ? 1.2
            : 1.0;
      return baseDuration * multiplier;
    };

    const applyTrafficOptimization = async (
      route: OptimizedRoute,
    ): Promise<OptimizedRoute> => {
      // Fetch real-time traffic data
      const traffic = await fetchTrafficData(route.stops);
      setTrafficData(traffic);

      // Adjust route based on traffic conditions
      const adjustedStops = route.stops.map((stop) => ({
        ...stop,
        estimatedDuration: adjustDurationForTraffic(
          stop.estimatedDuration,
          traffic,
        ),
      }));

      return {
        ...route,
        stops: adjustedStops,
        estimatedDuration: adjustedStops.reduce(
          (total, stop) => total + stop.estimatedDuration,
          0,
        ),
      };
    };

    const optimizeRoute = useCallback(
      async (
        stops: DeliveryStop[],
        mode: "fast" | "balanced" | "optimal" = "balanced",
      ): Promise<OptimizedRoute> => {
        setIsOptimizing(true);

        try {
          console.log(
            `🎯 Starting optimization with ${stops.length} stops in ${mode} mode`,
          );

          // Use simple nearest neighbor optimization for now
          const optimizedRoute = nearestNeighborOptimization(stops);

          // Apply real-time traffic adjustments
          const trafficOptimizedRoute =
            await applyTrafficOptimization(optimizedRoute);

          setCurrentRoute(trafficOptimizedRoute);
          setRouteHistory((prev) =>
            [...prev, trafficOptimizedRoute].slice(-10),
          );

          return trafficOptimizedRoute;
        } catch (error) {
          console.error("🚨 Route optimization failed:", error);
          // Fallback to simple nearest neighbor
          const fallbackRoute = nearestNeighborOptimization(stops);
          setCurrentRoute(fallbackRoute);
          return fallbackRoute;
        } finally {
          setIsOptimizing(false);
        }
      },
      [],
    );

    const shouldReoptimize = (
      oldTraffic: TrafficData | null,
      newTraffic: TrafficData,
    ): boolean => {
      if (!oldTraffic) return true;
      return (
        oldTraffic.congestionLevel !== newTraffic.congestionLevel ||
        Math.abs(oldTraffic.averageSpeed - newTraffic.averageSpeed) > 5
      );
    };

    const reoptimizeForTraffic = useCallback(async () => {
      if (!currentRoute) return;

      const updatedTraffic = await fetchTrafficData(currentRoute.stops);
      setTrafficData(updatedTraffic);

      // If traffic conditions have significantly changed, reoptimize
      if (shouldReoptimize(trafficData, updatedTraffic)) {
        const reoptimizedRoute = await optimizeRoute(currentRoute.stops);
        setCurrentRoute(reoptimizedRoute);
      }
    }, [currentRoute, trafficData, optimizeRoute]);

    const predictDeliveryTimes = useCallback(
      async (stops: DeliveryStop[]): Promise<DeliveryStop[]> => {
        try {
          const response = await fetch("https://toolkit.rork.com/text/llm/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              messages: [
                {
                  role: "system",
                  content:
                    "You are a delivery time prediction AI. Analyze delivery stops and predict accurate delivery times considering traffic, package complexity, customer availability patterns, and historical delivery data.",
                },
                {
                  role: "user",
                  content: `Predict delivery times for these stops: ${JSON.stringify(
                    stops.map((s) => ({
                      address: s.address,
                      packages: s.packages.length,
                      priority: s.priority,
                      timeWindow: s.timeWindow,
                      requiresSignature: s.packages.some(
                        (p) => p.requiresSignature,
                      ),
                    })),
                  )}`,
                },
              ],
            }),
          });

          const aiResult = await response.json();
          return parseDeliveryTimePredictions(aiResult.completion, stops);
        } catch (error) {
          console.error("Delivery time prediction failed:", error);
          return stops;
        }
      },
      [],
    );

    const generateRouteInsights =
      useCallback(async (): Promise<RouteInsights> => {
        if (!currentRoute) {
          return {
            efficiencyScore: 0,
            recommendations: [],
            riskFactors: [],
            estimatedSavings: { time: 0, fuel: 0, cost: 0 },
          };
        }

        try {
          // Calculate baseline metrics for comparison
          const baselineRoute = nearestNeighborOptimization(currentRoute.stops);
          const timeSavings = Math.max(
            0,
            baselineRoute.estimatedDuration - currentRoute.estimatedDuration,
          );
          const distanceSavings = Math.max(
            0,
            baselineRoute.totalDistance - currentRoute.totalDistance,
          );
          const fuelSavings = Math.max(
            0,
            baselineRoute.fuelEstimate - currentRoute.fuelEstimate,
          );

          const response = await fetch("https://toolkit.rork.com/text/llm/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              messages: [
                {
                  role: "system",
                  content: `You are an expert USPS route analysis AI. Analyze delivery routes and provide actionable insights.
              
Return ONLY a JSON object with this exact format:
              {
                "efficiencyScore": 85,
                "recommendations": ["Specific actionable recommendation 1", "Recommendation 2"],
                "riskFactors": [
                  {
                    "type": "traffic|weather|time_constraint|package_complexity",
                    "severity": "low|medium|high",
                    "description": "Clear description of the risk",
                    "mitigation": "Specific action to mitigate this risk"
                  }
                ],
                "insights": "Brief analysis summary"
              }`,
                },
                {
                  role: "user",
                  content: `Analyze this USPS delivery route:

Route Metrics:
              - Total Distance: ${currentRoute.totalDistance.toFixed(1)} miles
              - Estimated Duration: ${Math.round(currentRoute.estimatedDuration / 60)} hours
              - Stop Count: ${currentRoute.stops.length}
              - Optimization Score: ${currentRoute.optimizationScore}%
              - Fuel Estimate: ${currentRoute.fuelEstimate.toFixed(1)} gallons
              
Comparison vs Baseline:
              - Time Savings: ${Math.round(timeSavings / 60)} minutes
              - Distance Savings: ${distanceSavings.toFixed(1)} miles
              - Fuel Savings: ${fuelSavings.toFixed(1)} gallons
              
Traffic Conditions: ${JSON.stringify(trafficData, null, 2)}
              
Stop Details:
              ${currentRoute.stops
                .slice(0, 5)
                .map(
                  (stop, i) =>
                    `${i + 1}. ${stop.address.substring(0, 40)}... (${stop.priority}, ${stop.packages.length} packages)`,
                )
                .join("\n")}
              ${currentRoute.stops.length > 5 ? `\n... and ${currentRoute.stops.length - 5} more stops` : ""}`,
                },
              ],
            }),
          });

          const aiResult = await response.json();
          console.log("Route insights AI response:", aiResult.completion);

          const insights = parseRouteInsights(aiResult.completion);

          // Enhance with calculated savings
          return {
            ...insights,
            estimatedSavings: {
              time: Math.round(timeSavings / 60), // Convert to minutes
              fuel: parseFloat(fuelSavings.toFixed(1)),
              cost: parseFloat(
                (fuelSavings * 3.5 + (timeSavings / 3600) * 25).toFixed(2),
              ), // $3.50/gal + $25/hour
            },
          };
        } catch (error) {
          console.error("Route insights generation failed:", error);
          return {
            efficiencyScore: currentRoute.optimizationScore,
            recommendations: [
              "Enable real-time traffic updates for better optimization",
              "Consider package priority when sequencing stops",
              "Monitor fuel efficiency and adjust driving patterns",
            ],
            riskFactors:
              trafficData?.congestionLevel === "high"
                ? [
                    {
                      type: "traffic",
                      severity: "medium",
                      description: "High traffic congestion detected on route",
                      mitigation:
                        "Consider alternative routes or adjust departure time",
                    },
                  ]
                : [],
            estimatedSavings: { time: 0, fuel: 0, cost: 0 },
          };
        }
      }, [currentRoute, trafficData]);

    const parseDeliveryTimePredictions = (
      aiResponse: string,
      stops: DeliveryStop[],
    ): DeliveryStop[] => {
      try {
        // Parse AI response for delivery time predictions
        const predictions = JSON.parse(
          aiResponse.match(/\{[^}]+\}/g)?.[0] || "{}",
        );
        return stops.map((stop, index) => ({
          ...stop,
          estimatedDuration:
            predictions[`stop_${index}`] || stop.estimatedDuration,
        }));
      } catch {
        return stops;
      }
    };

    const parseRouteInsights = (aiResponse: string): RouteInsights => {
      try {
        // Try to extract JSON from AI response
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);

          return {
            efficiencyScore: parsed.efficiencyScore || 75,
            recommendations: Array.isArray(parsed.recommendations)
              ? parsed.recommendations.slice(0, 5)
              : ["Route analysis completed"],
            riskFactors: Array.isArray(parsed.riskFactors)
              ? parsed.riskFactors.map((risk: any) => ({
                  type: risk.type || "general",
                  severity: risk.severity || "low",
                  description: risk.description || "Risk identified",
                  mitigation: risk.mitigation || "Monitor conditions",
                }))
              : [],
            estimatedSavings: { time: 0, fuel: 0, cost: 0 }, // Will be calculated separately
          };
        }

        // Fallback: parse text-based response
        const efficiencyMatch = aiResponse.match(/efficiency[^\d]*(\d+)/i);
        const efficiencyScore = efficiencyMatch
          ? Math.min(100, parseInt(efficiencyMatch[1]))
          : 75;

        // Extract recommendations from bullet points or numbered lists
        const recommendations = aiResponse
          .split(/\n|\.|;/)
          .filter((line) => {
            const lower = line.toLowerCase();
            return (
              (lower.includes("recommend") ||
                lower.includes("suggest") ||
                lower.includes("consider") ||
                lower.includes("improve")) &&
              line.length > 20 &&
              line.length < 200
            );
          })
          .map((rec) => rec.trim().replace(/^[-*•\d.\s]+/, ""))
          .filter((rec) => rec.length > 10)
          .slice(0, 4);

        // Extract risk factors
        const riskFactors: RouteInsights["riskFactors"] = [];
        if (aiResponse.toLowerCase().includes("traffic")) {
          riskFactors.push({
            type: "traffic",
            severity:
              aiResponse.toLowerCase().includes("heavy") ||
              aiResponse.toLowerCase().includes("high")
                ? "high"
                : "medium",
            description: "Traffic congestion may impact delivery times",
            mitigation:
              "Monitor traffic conditions and consider alternative routes",
          });
        }
        if (aiResponse.toLowerCase().includes("weather")) {
          riskFactors.push({
            type: "weather",
            severity: "medium",
            description: "Weather conditions may affect delivery schedule",
            mitigation: "Check weather forecast and adjust route timing",
          });
        }

        return {
          efficiencyScore,
          recommendations: recommendations.length
            ? recommendations
            : [
                "Route optimization is performing well",
                "Continue monitoring traffic conditions",
                "Maintain current delivery sequence",
              ],
          riskFactors,
          estimatedSavings: { time: 0, fuel: 0, cost: 0 },
        };
      } catch (error) {
        console.error("Failed to parse route insights:", error);
        return {
          efficiencyScore: 75,
          recommendations: [
            "Enable real-time route optimization",
            "Monitor traffic conditions regularly",
            "Review package priorities before departure",
          ],
          riskFactors: [],
          estimatedSavings: { time: 0, fuel: 0, cost: 0 },
        };
      }
    };

    const getOptimizationMetrics = useCallback(() => {
      return new Map(); // Return empty map for now
    }, []);

    const memoizedReturn = useMemo(
      () => ({
        currentRoute,
        isOptimizing,
        trafficData,
        routeHistory,
        optimizeRoute,
        reoptimizeForTraffic,
        predictDeliveryTimes,
        generateRouteInsights,
        getOptimizationMetrics,
      }),
      [
        currentRoute,
        isOptimizing,
        trafficData,
        routeHistory,
        optimizeRoute,
        reoptimizeForTraffic,
        predictDeliveryTimes,
        generateRouteInsights,
        getOptimizationMetrics,
      ],
    );

    return memoizedReturn;
  });
