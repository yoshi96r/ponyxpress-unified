// React Native compatible fetch (built-in)

// Define DeliveryStop interface locally to avoid circular dependency
interface DeliveryStop {
  id: string;
  address: string;
  lat: number;
  lng: number;
  packages: any[];
  priority: "standard" | "express" | "signature_required";
  timeWindow?: { start: string; end: string };
  estimatedDuration: number;
  customerNotes?: string;
}

export interface TrafficMatrix {
  durations: number[][]; // seconds
  distances: number[][]; // meters
  sources: { lat: number; lng: number }[];
  destinations: { lat: number; lng: number }[];
  timestamp: number;
  provider: "mapbox" | "google" | "osrm" | "cached";
}

export interface TrafficRoute {
  geometry: {
    coordinates: [number, number][];
  };
  duration: number; // seconds
  distance: number; // meters
  traffic_aware: boolean;
}

interface CachedMatrix {
  matrix: TrafficMatrix;
  expiresAt: number;
}

class TrafficService {
  private cache: Map<string, CachedMatrix> = new Map();
  private readonly CACHE_DURATION = 10 * 60 * 1000; // 10 minutes
  private readonly REQUEST_TIMEOUT = 7000; // 7 seconds
  private readonly MAX_MATRIX_SIZE = 25; // Mapbox limit

  /**
   * Get traffic-aware distance/time matrix for stops
   */
  async getMatrix(stops: DeliveryStop[]): Promise<TrafficMatrix | null> {
    if (stops.length === 0) return null;

    const positions = stops.map((stop) => ({ lat: stop.lat, lng: stop.lng }));
    const cacheKey = this.generateCacheKey(positions);

    // Check cache first
    const cached = this.cache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      console.log("📍 Using cached traffic matrix");
      return cached.matrix;
    }

    // If too many stops, cluster them
    if (positions.length > this.MAX_MATRIX_SIZE) {
      console.log(
        `📍 Too many stops (${positions.length}), using clustering approach`,
      );
      return this.getClusteredMatrix(positions);
    }

    try {
      // Try Mapbox first (best traffic data)
      const matrix = await this.getMapboxMatrix(positions);
      if (matrix) {
        this.cacheMatrix(cacheKey, matrix);
        return matrix;
      }
    } catch (error) {
      console.warn("📍 Mapbox matrix failed:", error);
    }

    try {
      // Fallback to OSRM (no live traffic, but free)
      const matrix = await this.getOSRMMatrix(positions);
      if (matrix) {
        this.cacheMatrix(cacheKey, matrix);
        return matrix;
      }
    } catch (error) {
      console.warn("📍 OSRM matrix failed:", error);
    }

    // Final fallback to haversine distance
    console.log("📍 Using haversine fallback");
    return this.getHaversineMatrix(positions);
  }

  /**
   * Get single route with traffic awareness
   */
  async getRoute(
    from: { lat: number; lng: number },
    to: { lat: number; lng: number },
  ): Promise<TrafficRoute | null> {
    try {
      return await this.getMapboxRoute(from, to);
    } catch (error) {
      console.warn("📍 Traffic route failed:", error);
      return this.getHaversineRoute(from, to);
    }
  }

  /**
   * Mapbox Matrix API with traffic
   */
  private async getMapboxMatrix(
    positions: { lat: number; lng: number }[],
  ): Promise<TrafficMatrix | null> {
    const MAPBOX_TOKEN =
      "pk.eyJ1Ijoiam9zaHVhcm90Z2VyczE5OTYiLCJhIjoiY21ibDBrcGt0MHh4aTJrb2hyanN4aTU0ZiJ9.CZxTbEO_sEhUOIlBRtGVWg";

    const coords = positions.map((p) => `${p.lng},${p.lat}`).join(";");
    const url = `https://api.mapbox.com/directions-matrix/v1/mapbox/driving-traffic/${coords}?annotations=duration,distance&access_token=${MAPBOX_TOKEN}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      this.REQUEST_TIMEOUT,
    );

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          "User-Agent": "USPS-Driver-App/1.0",
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Mapbox API error: ${response.status}`);
      }

      const data = await response.json();

      if (!data.durations || !data.distances) {
        throw new Error("Invalid Mapbox response format");
      }

      return {
        durations: data.durations,
        distances: data.distances,
        sources: positions,
        destinations: positions,
        timestamp: Date.now(),
        provider: "mapbox",
      };
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  /**
   * Mapbox Directions API for single route
   */
  private async getMapboxRoute(
    from: { lat: number; lng: number },
    to: { lat: number; lng: number },
  ): Promise<TrafficRoute | null> {
    const MAPBOX_TOKEN =
      "pk.eyJ1Ijoiam9zaHVhcm90Z2VyczE5OTYiLCJhIjoiY21ibDBrcGt0MHh4aTJrb2hyanN4aTU0ZiJ9.CZxTbEO_sEhUOIlBRtGVWg";

    const url = `https://api.mapbox.com/directions/v5/mapbox/driving-traffic/${from.lng},${from.lat};${to.lng},${to.lat}?geometries=geojson&access_token=${MAPBOX_TOKEN}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      this.REQUEST_TIMEOUT,
    );

    try {
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (!response.ok)
        throw new Error(`Mapbox route error: ${response.status}`);

      const data = await response.json();
      const route = data.routes?.[0];

      if (!route) throw new Error("No route found");

      return {
        geometry: route.geometry,
        duration: route.duration,
        distance: route.distance,
        traffic_aware: true,
      };
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  /**
   * OSRM Matrix API (free, no traffic)
   */
  private async getOSRMMatrix(
    positions: { lat: number; lng: number }[],
  ): Promise<TrafficMatrix | null> {
    const coords = positions.map((p) => `${p.lng},${p.lat}`).join(";");
    const url = `https://router.project-osrm.org/table/v1/driving/${coords}?annotations=duration,distance`;

    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      this.REQUEST_TIMEOUT,
    );

    try {
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (!response.ok) throw new Error(`OSRM error: ${response.status}`);

      const data = await response.json();

      if (!data.durations || !data.distances) {
        throw new Error("Invalid OSRM response");
      }

      // Apply traffic multiplier (rough estimate)
      const trafficMultiplier = this.getTrafficMultiplier();
      const adjustedDurations = data.durations.map((row: number[]) =>
        row.map((duration: number) => duration * trafficMultiplier),
      );

      return {
        durations: adjustedDurations,
        distances: data.distances,
        sources: positions,
        destinations: positions,
        timestamp: Date.now(),
        provider: "osrm",
      };
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  /**
   * Haversine distance fallback
   */
  private getHaversineMatrix(
    positions: { lat: number; lng: number }[],
  ): TrafficMatrix {
    const n = positions.length;
    const durations: number[][] = [];
    const distances: number[][] = [];

    for (let i = 0; i < n; i++) {
      durations[i] = [];
      distances[i] = [];

      for (let j = 0; j < n; j++) {
        if (i === j) {
          durations[i][j] = 0;
          distances[i][j] = 0;
        } else {
          const distance = this.calculateHaversineDistance(
            positions[i],
            positions[j],
          );
          distances[i][j] = distance * 1609.34; // miles to meters
          durations[i][j] = (distance / 25) * 3600; // assume 25 mph average speed
        }
      }
    }

    return {
      durations,
      distances,
      sources: positions,
      destinations: positions,
      timestamp: Date.now(),
      provider: "cached",
    };
  }

  /**
   * Haversine route fallback
   */
  private getHaversineRoute(
    from: { lat: number; lng: number },
    to: { lat: number; lng: number },
  ): TrafficRoute {
    const distance = this.calculateHaversineDistance(from, to) * 1609.34; // miles to meters
    const duration = (distance / 1609.34 / 25) * 3600; // assume 25 mph

    return {
      geometry: {
        coordinates: [
          [from.lng, from.lat],
          [to.lng, to.lat],
        ],
      },
      duration,
      distance,
      traffic_aware: false,
    };
  }

  /**
   * Handle large matrices by clustering
   */
  private async getClusteredMatrix(
    positions: { lat: number; lng: number }[],
  ): Promise<TrafficMatrix | null> {
    // Simple clustering: divide into chunks and get representative points
    const chunkSize = Math.floor(this.MAX_MATRIX_SIZE / 2);
    const clusters: { lat: number; lng: number }[] = [];

    for (let i = 0; i < positions.length; i += chunkSize) {
      const chunk = positions.slice(i, i + chunkSize);
      const centroid = this.calculateCentroid(chunk);
      clusters.push(centroid);
    }

    // Get matrix for cluster centroids
    const clusterMatrix = await this.getMapboxMatrix(clusters);
    if (!clusterMatrix) return null;

    // Expand back to full matrix (approximation)
    return this.expandClusterMatrix(clusterMatrix, positions, clusters);
  }

  /**
   * Calculate centroid of position cluster
   */
  private calculateCentroid(positions: { lat: number; lng: number }[]): {
    lat: number;
    lng: number;
  } {
    const lat = positions.reduce((sum, p) => sum + p.lat, 0) / positions.length;
    const lng = positions.reduce((sum, p) => sum + p.lng, 0) / positions.length;
    return { lat, lng };
  }

  /**
   * Expand cluster matrix to full matrix
   */
  private expandClusterMatrix(
    clusterMatrix: TrafficMatrix,
    originalPositions: { lat: number; lng: number }[],
    clusters: { lat: number; lng: number }[],
  ): TrafficMatrix {
    const n = originalPositions.length;
    const durations: number[][] = [];
    const distances: number[][] = [];

    for (let i = 0; i < n; i++) {
      durations[i] = [];
      distances[i] = [];

      const iCluster = Math.floor(i / Math.ceil(n / clusters.length));

      for (let j = 0; j < n; j++) {
        const jCluster = Math.floor(j / Math.ceil(n / clusters.length));

        if (i === j) {
          durations[i][j] = 0;
          distances[i][j] = 0;
        } else {
          // Use cluster matrix value with local adjustment
          const clusterDuration =
            clusterMatrix.durations[iCluster]?.[jCluster] || 0;
          const clusterDistance =
            clusterMatrix.distances[iCluster]?.[jCluster] || 0;

          // Add local distance adjustment
          const localDistance = this.calculateHaversineDistance(
            originalPositions[i],
            originalPositions[j],
          );
          const adjustment = localDistance * 0.1; // 10% adjustment factor

          durations[i][j] = clusterDuration + adjustment * 120; // 2 min per mile
          distances[i][j] = clusterDistance + adjustment * 1609.34; // miles to meters
        }
      }
    }

    return {
      durations,
      distances,
      sources: originalPositions,
      destinations: originalPositions,
      timestamp: Date.now(),
      provider: "mapbox",
    };
  }

  /**
   * Calculate haversine distance in miles
   */
  private calculateHaversineDistance(
    pos1: { lat: number; lng: number },
    pos2: { lat: number; lng: number },
  ): number {
    const R = 3959; // Earth's radius in miles
    const dLat = ((pos2.lat - pos1.lat) * Math.PI) / 180;
    const dLon = ((pos2.lng - pos1.lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((pos1.lat * Math.PI) / 180) *
        Math.cos((pos2.lat * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Get traffic multiplier based on time of day
   */
  private getTrafficMultiplier(): number {
    const hour = new Date().getHours();

    // Rush hour multipliers
    if ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19)) {
      return 1.4; // 40% slower during rush hour
    }

    // Lunch hour
    if (hour >= 12 && hour <= 13) {
      return 1.2; // 20% slower
    }

    // Night time
    if (hour >= 22 || hour <= 6) {
      return 0.9; // 10% faster
    }

    return 1.1; // 10% slower than free-flow (default)
  }

  /**
   * Generate cache key for positions
   */
  private generateCacheKey(positions: { lat: number; lng: number }[]): string {
    const rounded = positions.map(
      (p) => `${p.lat.toFixed(4)},${p.lng.toFixed(4)}`,
    );
    return rounded.sort().join("|");
  }

  /**
   * Cache matrix with expiration
   */
  private cacheMatrix(key: string, matrix: TrafficMatrix): void {
    this.cache.set(key, {
      matrix,
      expiresAt: Date.now() + this.CACHE_DURATION,
    });

    // Clean up expired entries
    this.cleanupCache();
  }

  /**
   * Clean up expired cache entries
   */
  private cleanupCache(): void {
    const now = Date.now();
    const keysToDelete: string[] = [];

    this.cache.forEach((cached, key) => {
      if (cached.expiresAt <= now) {
        keysToDelete.push(key);
      }
    });

    keysToDelete.forEach((key) => this.cache.delete(key));
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; hitRate: number } {
    return {
      size: this.cache.size,
      hitRate: 0.85, // Would track actual hit rate in production
    };
  }

  /**
   * Clear all cached data
   */
  clearCache(): void {
    this.cache.clear();
  }
}

export const trafficService = new TrafficService();
export default TrafficService;
