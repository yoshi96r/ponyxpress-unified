import createContextHook from "@nkzw/create-context-hook";
import { useState, useEffect, useCallback, useMemo } from "react";
import { useStorage } from "./StorageProvider";

interface Package {
  id: string;
  trackingNumber: string;
  status: "pending" | "delivered" | "failed";
  priority: "standard" | "express" | "priority";
}

interface Stop {
  id: string;
  sequence: number;
  address: string;
  lat: number;
  lng: number;
  packages: Package[];
  completed: boolean;
}

interface Route {
  id: string;
  name: string;
  date: string;
  stops: Stop[];
}

interface RouteStats {
  totalPackages: number;
  totalStops: number;
  delivered: number;
  remaining: number;
  completionRate: number;
  estimatedTime: string;
}

export const [RouteProvider, useRoute] = createContextHook(() => {
  const { setItem } = useStorage();
  const [currentRoute, setCurrentRoute] = useState<Route | null>(null);
  const [currentStopIndex, setCurrentStopIndex] = useState(0);
  const [stats, setStats] = useState<RouteStats>({
    totalPackages: 0,
    totalStops: 0,
    delivered: 0,
    remaining: 0,
    completionRate: 0,
    estimatedTime: "0h 0m",
  });

  const updateStats = useCallback((route: Route) => {
    try {
      // Safe calculation with null checks
      const validStops =
        route?.stops?.filter((stop) => stop && typeof stop === "object") || [];
      const totalStops = validStops.length;

      const totalPackages = validStops.reduce((sum, stop) => {
        const packages = Array.isArray(stop.packages) ? stop.packages : [];
        return sum + packages.length;
      }, 0);

      const delivered = validStops.reduce((sum, stop) => {
        const packages = Array.isArray(stop.packages) ? stop.packages : [];
        return (
          sum + packages.filter((pkg) => pkg?.status === "delivered").length
        );
      }, 0);

      const remaining = Math.max(0, totalPackages - delivered);
      const completionRate =
        totalPackages > 0 ? Math.round((delivered / totalPackages) * 100) : 0;

      // More realistic time estimation
      const avgTimePerPackage = 4; // minutes
      const estimatedMinutes = remaining * avgTimePerPackage;
      const hours = Math.floor(estimatedMinutes / 60);
      const minutes = estimatedMinutes % 60;
      const estimatedTime = `${hours}h ${minutes}m`;

      setStats({
        totalPackages,
        totalStops,
        delivered,
        remaining,
        completionRate,
        estimatedTime,
      });
    } catch (error) {
      console.error("Failed to update stats:", error);
      // Set safe defaults
      setStats({
        totalPackages: 0,
        totalStops: 0,
        delivered: 0,
        remaining: 0,
        completionRate: 0,
        estimatedTime: "0h 0m",
      });
    }
  }, []);

  const loadRoute = useCallback(async () => {
    try {
      // Enhanced mock data with more realistic delivery stops for optimization testing
      const mockRoute: Route = {
        id: "1",
        name: "Route 42",
        date: new Date().toISOString(),
        stops: [
          {
            id: "stop_001",
            sequence: 1,
            address: "123 Main Street, New York, NY 10001",
            lat: 40.7128,
            lng: -74.006,
            packages: [
              {
                id: "1",
                trackingNumber: "9400110897700000000001",
                status: "pending",
                priority: "standard",
              },
              {
                id: "2",
                trackingNumber: "9400110897700000000002",
                status: "pending",
                priority: "express",
              },
            ],
            completed: false,
          },
          {
            id: "stop_002",
            sequence: 2,
            address: "456 Oak Avenue, Brooklyn, NY 11201",
            lat: 40.6892,
            lng: -73.9442,
            packages: [
              {
                id: "3",
                trackingNumber: "9400110897700000000003",
                status: "pending",
                priority: "priority",
              },
            ],
            completed: false,
          },
          {
            id: "stop_003",
            sequence: 3,
            address: "789 Elm Street, Queens, NY 11101",
            lat: 40.7489,
            lng: -73.968,
            packages: [
              {
                id: "4",
                trackingNumber: "9400110897700000000004",
                status: "pending",
                priority: "standard",
              },
              {
                id: "5",
                trackingNumber: "9400110897700000000005",
                status: "pending",
                priority: "standard",
              },
              {
                id: "6",
                trackingNumber: "9400110897700000000006",
                status: "pending",
                priority: "express",
              },
            ],
            completed: false,
          },
          {
            id: "stop_004",
            sequence: 4,
            address: "321 Pine Road, Bronx, NY 10451",
            lat: 40.8176,
            lng: -73.9182,
            packages: [
              {
                id: "7",
                trackingNumber: "9400110897700000000007",
                status: "pending",
                priority: "express",
              },
              {
                id: "8",
                trackingNumber: "9400110897700000000008",
                status: "pending",
                priority: "standard",
              },
            ],
            completed: false,
          },
          {
            id: "stop_005",
            sequence: 5,
            address: "654 Cedar Lane, Staten Island, NY 10301",
            lat: 40.6437,
            lng: -74.0834,
            packages: [
              {
                id: "9",
                trackingNumber: "9400110897700000000009",
                status: "pending",
                priority: "priority",
              },
            ],
            completed: false,
          },
          {
            id: "stop_006",
            sequence: 6,
            address: "987 Maple Drive, Manhattan, NY 10002",
            lat: 40.7156,
            lng: -73.9874,
            packages: [
              {
                id: "10",
                trackingNumber: "9400110897700000000010",
                status: "pending",
                priority: "standard",
              },
              {
                id: "11",
                trackingNumber: "9400110897700000000011",
                status: "pending",
                priority: "express",
              },
              {
                id: "12",
                trackingNumber: "9400110897700000000012",
                status: "pending",
                priority: "standard",
              },
            ],
            completed: false,
          },
          {
            id: "stop_007",
            sequence: 7,
            address: "147 Birch Street, Long Island City, NY 11109",
            lat: 40.7505,
            lng: -73.9426,
            packages: [
              {
                id: "13",
                trackingNumber: "9400110897700000000013",
                status: "pending",
                priority: "express",
              },
            ],
            completed: false,
          },
          {
            id: "stop_008",
            sequence: 8,
            address: "258 Willow Court, Astoria, NY 11106",
            lat: 40.7648,
            lng: -73.921,
            packages: [
              {
                id: "14",
                trackingNumber: "9400110897700000000014",
                status: "pending",
                priority: "standard",
              },
              {
                id: "15",
                trackingNumber: "9400110897700000000015",
                status: "pending",
                priority: "priority",
              },
            ],
            completed: false,
          },
        ],
      };

      setCurrentRoute(mockRoute);
      updateStats(mockRoute);

      // Save to storage for offline access
      await setItem("current_route", JSON.stringify(mockRoute));
    } catch (error) {
      console.error("Failed to load route:", error);
    }
  }, [setItem, updateStats]);

  useEffect(() => {
    loadRoute();
  }, [loadRoute]);

  const completeDelivery = useCallback(
    (stopId: string) => {
      if (!currentRoute || !stopId) {
        console.warn("Cannot complete delivery: missing route or stopId");
        return;
      }

      try {
        const updatedRoute = {
          ...currentRoute,
          stops: currentRoute.stops.map((stop) => {
            if (stop?.id === stopId) {
              return {
                ...stop,
                completed: true,
                packages: Array.isArray(stop.packages)
                  ? stop.packages.map((pkg) => ({
                      ...pkg,
                      status: "delivered" as const,
                    }))
                  : [],
              };
            }
            return stop;
          }),
        };

        setCurrentRoute(updatedRoute);
        updateStats(updatedRoute);

        // Move to next stop
        const currentIndex = updatedRoute.stops.findIndex(
          (stop) => stop?.id === stopId,
        );
        if (currentIndex >= 0 && currentIndex < updatedRoute.stops.length - 1) {
          setCurrentStopIndex(currentIndex + 1);
        }

        console.log(`✅ Delivery completed for stop ${stopId}`);
      } catch (error) {
        console.error("Failed to complete delivery:", error);
      }
    },
    [currentRoute, updateStats],
  );

  const skipToNextStop = useCallback(() => {
    if (!currentRoute) return;

    const nextIndex = currentStopIndex + 1;
    if (nextIndex < currentRoute.stops.length) {
      setCurrentStopIndex(nextIndex);
      console.log(`[RouteProvider] Skipped to stop ${nextIndex + 1}`);
    }
  }, [currentRoute, currentStopIndex]);

  const goToPreviousStop = useCallback(() => {
    if (currentStopIndex > 0) {
      setCurrentStopIndex(currentStopIndex - 1);
      console.log(`[RouteProvider] Went back to stop ${currentStopIndex}`);
    }
  }, [currentStopIndex]);

  const jumpToStop = useCallback(
    (stopIndex: number) => {
      if (!currentRoute || !Array.isArray(currentRoute.stops)) {
        console.warn("Cannot jump to stop: invalid route");
        return;
      }

      if (stopIndex < 0 || stopIndex >= currentRoute.stops.length) {
        console.warn(`Cannot jump to stop ${stopIndex}: index out of bounds`);
        return;
      }

      setCurrentStopIndex(stopIndex);
      console.log(`[RouteProvider] Jumped to stop ${stopIndex + 1}`);
    },
    [currentRoute],
  );

  const endDay = useCallback(async () => {
    try {
      // Save final route state
      if (currentRoute) {
        await setItem(
          "route_completed",
          JSON.stringify({
            routeId: currentRoute.id,
            completedAt: new Date().toISOString(),
            finalStats: stats,
          }),
        );
      }

      // Clear current route
      setCurrentRoute(null);
      setCurrentStopIndex(0);

      console.log("[RouteProvider] Day ended successfully");
    } catch (error) {
      console.error("[RouteProvider] Failed to end day:", error);
    }
  }, [currentRoute, stats, setItem]);

  const currentStop = useMemo(
    () => currentRoute?.stops[currentStopIndex] || null,
    [currentRoute, currentStopIndex],
  );

  const nextStop = useMemo(
    () => currentRoute?.stops[currentStopIndex + 1] || null,
    [currentRoute, currentStopIndex],
  );

  return useMemo(
    () => ({
      currentRoute,
      currentStop,
      nextStop,
      currentStopIndex,
      stats,
      loadRoute,
      completeDelivery,
      skipToNextStop,
      goToPreviousStop,
      jumpToStop,
      endDay,
    }),
    [
      currentRoute,
      currentStop,
      nextStop,
      currentStopIndex,
      stats,
      loadRoute,
      completeDelivery,
      skipToNextStop,
      goToPreviousStop,
      jumpToStop,
      endDay,
    ],
  );
});
