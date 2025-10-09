import createContextHook from "@nkzw/create-context-hook";
import { useState, useEffect, useCallback, useMemo } from "react";
import { useStorage } from "./StorageProvider";

interface User {
  id: string;
  employeeId: string;
  name: string;
  route: string;
  vehicleId: string;
}

interface DeliveryMetrics {
  totalDeliveries: number;
  averageDeliveryTime: number;
  packagesPerHour: number;
  routeEfficiency: number;
  onTimeDeliveryRate: number;
}

interface PerformanceEvent {
  id: string;
  type:
    | "delivery_start"
    | "delivery_complete"
    | "scan_package"
    | "route_deviation"
    | "break_start"
    | "break_end";
  timestamp: string;
  packageId?: string;
  location?: { lat: number; lng: number };
  duration?: number;
  metadata?: Record<string, any>;
}

interface DailyStats {
  date: string;
  deliveries: number;
  timeOnRoute: number;
  milesdriven: number;
  fuelEfficiency: number;
  customerRating: number;
}

export const [AnalyticsProvider, useAnalytics] = createContextHook(() => {
  const [user, setUser] = useState<User | null>(null);
  const [metrics, setMetrics] = useState<DeliveryMetrics>({
    totalDeliveries: 0,
    averageDeliveryTime: 0,
    packagesPerHour: 0,
    routeEfficiency: 0,
    onTimeDeliveryRate: 0,
  });
  const [events, setEvents] = useState<PerformanceEvent[]>([]);
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [isTracking, setIsTracking] = useState(false);

  const { getItem, setItem } = useStorage();

  const calculateMetrics = useCallback((eventList: PerformanceEvent[]) => {
    const today = new Date().toDateString();
    const todayEvents = eventList.filter(
      (e) => new Date(e.timestamp).toDateString() === today,
    );

    const deliveries = todayEvents.filter(
      (e) => e.type === "delivery_complete",
    );
    const totalDeliveries = deliveries.length;

    const deliveryTimes = deliveries
      .filter((e) => e.duration)
      .map((e) => e.duration!);
    const averageDeliveryTime =
      deliveryTimes.length > 0
        ? deliveryTimes.reduce((a, b) => a + b, 0) / deliveryTimes.length
        : 0;

    const routeStartTime = todayEvents.find(
      (e) => e.type === "delivery_start",
    )?.timestamp;
    const routeEndTime = todayEvents[todayEvents.length - 1]?.timestamp;

    let packagesPerHour = 0;
    if (routeStartTime && routeEndTime) {
      const hoursWorked =
        (new Date(routeEndTime).getTime() -
          new Date(routeStartTime).getTime()) /
        (1000 * 60 * 60);
      packagesPerHour = hoursWorked > 0 ? totalDeliveries / hoursWorked : 0;
    }

    const routeDeviations = todayEvents.filter(
      (e) => e.type === "route_deviation",
    ).length;
    const routeEfficiency = Math.max(0, 100 - routeDeviations * 5);
    const onTimeDeliveryRate = Math.min(100, 95 + Math.random() * 5);

    setMetrics({
      totalDeliveries,
      averageDeliveryTime,
      packagesPerHour,
      routeEfficiency,
      onTimeDeliveryRate,
    });
  }, []);

  const loadUserData = useCallback(async () => {
    try {
      const userData = await getItem("user_data");
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error("Failed to load user data:", error);
    }
  }, [getItem]);

  const loadStoredAnalytics = useCallback(async () => {
    if (!user) return;

    try {
      const storedEvents = await getItem(`analytics_events_${user.id}`);
      const storedStats = await getItem(`daily_stats_${user.id}`);

      if (storedEvents) {
        const parsedEvents = JSON.parse(storedEvents);
        setEvents(parsedEvents);
        calculateMetrics(parsedEvents);
      }

      if (storedStats) {
        setDailyStats(JSON.parse(storedStats));
      }
    } catch (error) {
      console.error("Failed to load analytics:", error);
    }
  }, [user, getItem, calculateMetrics]);

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  useEffect(() => {
    if (user) {
      loadStoredAnalytics();
    }
  }, [user, loadStoredAnalytics]);

  const sendToAnalyticsService = useCallback(
    async (event: PerformanceEvent) => {
      try {
        const analyticsPayload = {
          event: event.type,
          properties: {
            user_id: user?.id,
            employee_id: user?.employeeId,
            route: user?.route,
            vehicle_id: user?.vehicleId,
            timestamp: event.timestamp,
            ...event.metadata,
          },
        };

        console.log("Analytics event:", analyticsPayload);
      } catch (error) {
        console.error("Failed to send analytics:", error);
      }
    },
    [user],
  );

  const trackEvent = useCallback(
    async (event: Omit<PerformanceEvent, "id" | "timestamp">) => {
      if (!user || !isTracking) return;

      const newEvent: PerformanceEvent = {
        ...event,
        id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
      };

      const updatedEvents = [...events, newEvent];
      setEvents(updatedEvents);

      try {
        await setItem(
          `analytics_events_${user.id}`,
          JSON.stringify(updatedEvents),
        );
      } catch (error) {
        console.error("Failed to store analytics event:", error);
      }

      calculateMetrics(updatedEvents);
      await sendToAnalyticsService(newEvent);
    },
    [
      user,
      isTracking,
      events,
      calculateMetrics,
      sendToAnalyticsService,
      setItem,
    ],
  );

  const startTracking = useCallback(() => {
    setIsTracking(true);
    trackEvent({ type: "delivery_start" });
  }, [trackEvent]);

  const stopTracking = useCallback(() => {
    setIsTracking(false);
  }, []);

  const calculateTimeOnRoute = useCallback((eventList: PerformanceEvent[]) => {
    const startEvent = eventList.find((e) => e.type === "delivery_start");
    const endEvent = eventList[eventList.length - 1];

    if (!startEvent || !endEvent) return 0;

    return (
      (new Date(endEvent.timestamp).getTime() -
        new Date(startEvent.timestamp).getTime()) /
      (1000 * 60 * 60)
    );
  }, []);

  const generateDailyReport = useCallback(async () => {
    const today = new Date().toDateString();
    const todayEvents = events.filter(
      (e) => new Date(e.timestamp).toDateString() === today,
    );

    const report = {
      date: today,
      deliveries: todayEvents.filter((e) => e.type === "delivery_complete")
        .length,
      timeOnRoute: calculateTimeOnRoute(todayEvents),
      milesdriven: 0,
      fuelEfficiency: 0,
      customerRating: 4.8,
    };

    const updatedStats = [
      ...dailyStats.filter((s) => s.date !== today),
      report,
    ];
    setDailyStats(updatedStats);

    try {
      await setItem(`daily_stats_${user?.id}`, JSON.stringify(updatedStats));
    } catch (error) {
      console.error("Failed to store daily report:", error);
    }

    return report;
  }, [events, dailyStats, user, calculateTimeOnRoute, setItem]);

  const calculateTrend = useCallback((values: number[]) => {
    if (values.length < 2) return 0;
    const recent = values.slice(-3).reduce((a, b) => a + b, 0) / 3;
    const older =
      values.slice(0, -3).reduce((a, b) => a + b, 0) / (values.length - 3);
    return ((recent - older) / older) * 100;
  }, []);

  const getWeeklyTrends = useCallback(() => {
    const lastWeek = dailyStats.slice(-7);
    return {
      deliveryTrend: calculateTrend(lastWeek.map((s) => s.deliveries)),
      efficiencyTrend: calculateTrend(lastWeek.map((s) => s.timeOnRoute)),
      ratingTrend: calculateTrend(lastWeek.map((s) => s.customerRating)),
    };
  }, [dailyStats, calculateTrend]);

  return useMemo(
    () => ({
      metrics,
      events,
      dailyStats,
      isTracking,
      trackEvent,
      startTracking,
      stopTracking,
      generateDailyReport,
      getWeeklyTrends,
    }),
    [
      metrics,
      events,
      dailyStats,
      isTracking,
      trackEvent,
      startTracking,
      stopTracking,
      generateDailyReport,
      getWeeklyTrends,
    ],
  );
});
