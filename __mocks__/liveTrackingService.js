const { v4: uuidv4 } = require('uuid');

class MockLiveTrackingService {
  constructor() {
    this.activeDrivers = new Map();
    this.locationHistory = new Map();
    this.driverLocations = new Map();
    this.locationUpdateInterval = 30000;
    this.maxLocationHistory = 100;
    this.geofenceRadius = 500;
  }

  // Update driver location in real-time
  async updateDriverLocation(driverId, locationData, userId) {
    try {
      // Validate driver exists (mock validation)
      if (driverId === 'non-existent-driver-id' || driverId === 'missing-driver') {
        throw new Error('Driver not found');
      }

      const {
        latitude,
        longitude,
        accuracy,
        speed,
        heading,
        timestamp = new Date()
      } = locationData;

      // Validate coordinates
      if (!this.isValidCoordinate(latitude, longitude)) {
        throw new Error('Invalid GPS coordinates');
      }

      // Create location update record
      const locationUpdate = {
        id: uuidv4(),
        driver_id: driverId,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        accuracy: accuracy || null,
        speed: speed || null,
        heading: heading || null,
        timestamp: new Date(timestamp),
        created_at: new Date(),
        created_by: userId
      };

      // Store in mock database (for integration tests)
      try {
        const db = require('./database');
        if (db && typeof db.addTestData === 'function') {
          db.addTestData('driver_locations', locationUpdate);
        }
      } catch (error) {
        // Fallback to in-memory storage if database mock is not available
      }

      // Store in memory cache
      this.driverLocations.set(driverId, locationUpdate);

      // Add to history
      if (!this.locationHistory.has(driverId)) {
        this.locationHistory.set(driverId, []);
      }
      const history = this.locationHistory.get(driverId);
      history.push(locationUpdate);

      // Keep only last 100 locations
      if (history.length > this.maxLocationHistory) {
        history.shift();
      }

      return {
        success: true,
        locationId: locationUpdate.id,
        timestamp: locationUpdate.timestamp,
        message: 'Driver location updated successfully'
      };
    } catch (error) {
      throw error;
    }
  }

  // Get driver location (for route compatibility)
  async getDriverLocation(driverId) {
    try {
      const location = this.driverLocations.get(driverId);

      if (!location) {
        return null; // Return null for 404 handling in route
      }

      return location;
    } catch (error) {
      throw error;
    }
  }

  // Get current driver location
  async getCurrentDriverLocation(driverId) {
    try {
      const location = this.driverLocations.get(driverId);
      
      if (!location) {
        return {
          success: false,
          message: 'Driver location not found'
        };
      }

      return {
        success: true,
        location: {
          driverId: location.driver_id,
          latitude: location.latitude,
          longitude: location.longitude,
          accuracy: location.accuracy,
          speed: location.speed,
          heading: location.heading,
          timestamp: location.timestamp,
          lastUpdate: location.created_at
        }
      };
    } catch (error) {
      throw error;
    }
  }

  // Get driver location history
  async getDriverLocationHistory(driverId, options = {}) {
    try {
      const {
        limit = 50,
        offset = 0,
        startDate,
        endDate
      } = options;

      let history = this.locationHistory.get(driverId) || [];

      // Filter by date range if provided
      if (startDate || endDate) {
        history = history.filter(location => {
          const locationDate = new Date(location.timestamp);
          if (startDate && locationDate < new Date(startDate)) return false;
          if (endDate && locationDate > new Date(endDate)) return false;
          return true;
        });
      }

      // Sort by timestamp desc (most recent first)
      history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

      // Apply pagination
      const paginatedHistory = history.slice(offset, offset + limit);

      return {
        success: true,
        driverId: driverId,
        locations: paginatedHistory.map(location => ({
          id: location.id,
          latitude: location.latitude,
          longitude: location.longitude,
          accuracy: location.accuracy,
          speed: location.speed,
          heading: location.heading,
          timestamp: location.timestamp
        })),
        count: paginatedHistory.length,
        total: history.length,
        limit,
        offset,
        hasMore: (offset + limit) < history.length
      };
    } catch (error) {
      throw error;
    }
  }

  // Calculate route between two points (API compatible signature)
  async calculateRoute(origin, destination, waypoints = []) {
    try {
      // Mock route calculation
      const distance = this.calculateDistance(
        origin.latitude, origin.longitude,
        destination.latitude, destination.longitude
      );

      const estimatedTime = Math.round(distance / 1000 * 2); // 2 minutes per km

      // Return structure compatible with Google Maps service
      return {
        distance: distance, // Distance in meters
        duration: estimatedTime * 60, // Duration in seconds
        polyline: 'mock_polyline_encoded_string',
        steps: [
          {
            instruction: 'Head towards destination',
            distance: { text: `${(distance/1000).toFixed(1)} km`, value: distance },
            duration: { text: `${estimatedTime} mins`, value: estimatedTime * 60 }
          },
          {
            instruction: 'Arrive at destination',
            distance: { text: '0 m', value: 0 },
            duration: { text: '0 mins', value: 0 }
          }
        ],
        waypoints: [
          { latitude: origin.latitude, longitude: origin.longitude },
          ...waypoints,
          { latitude: destination.latitude, longitude: destination.longitude }
        ]
      };
    } catch (error) {
      throw error;
    }
  }

  // Get all active driver locations
  async getActiveDriverLocations() {
    try {
      const activeDrivers = [];

      // Only return drivers that are both in driverLocations AND activeDrivers
      for (const [driverId, location] of this.driverLocations.entries()) {
        if (this.activeDrivers.has(driverId)) {
          activeDrivers.push({
            driverId: driverId,
            driverName: `Test Driver ${driverId.slice(0, 8)}`,
            isActive: true,
            location: {
              latitude: location.latitude,
              longitude: location.longitude,
              accuracy: location.accuracy,
              speed: location.speed,
              heading: location.heading,
              timestamp: location.timestamp
            },
            lastUpdate: location.created_at,
            activeDeliveries: [`pkg_${driverId.slice(0, 8)}`]
          });
        }
      }

      return activeDrivers;
    } catch (error) {
      throw error;
    }
  }

  // Start location tracking for driver
  async startTracking(driverId) {
    try {
      if (!this.activeDrivers.has(driverId)) {
        this.activeDrivers.set(driverId, []);
      }

      // Update driver status in mock database
      try {
        const db = require('./database');
        if (db && typeof db.updateTestData === 'function') {
          db.updateTestData('drivers', { id: driverId }, {
            status: 'active',
            last_active: new Date()
          });
        }
      } catch (error) {
        // Ignore database errors in mock
      }

      return true;
    } catch (error) {
      throw error;
    }
  }

  // Stop location tracking for driver
  async stopTracking(driverId) {
    try {
      this.activeDrivers.delete(driverId);

      // Update driver status in mock database
      try {
        const db = require('./database');
        if (db && typeof db.updateTestData === 'function') {
          db.updateTestData('drivers', { id: driverId }, {
            status: 'offline',
            last_active: new Date()
          });
        }
      } catch (error) {
        // Ignore database errors in mock
      }

      return true;
    } catch (error) {
      throw error;
    }
  }

  // Validate GPS coordinates
  isValidCoordinate(latitude, longitude) {
    return (
      typeof latitude === 'number' &&
      typeof longitude === 'number' &&
      latitude >= -90 && latitude <= 90 &&
      longitude >= -180 && longitude <= 180 &&
      !isNaN(latitude) && !isNaN(longitude)
    );
  }

  // Calculate distance between two points
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c * 1000; // Return distance in meters
  }

  toRadians(degrees) {
    return degrees * (Math.PI / 180);
  }

  // Clean up old location records
  async cleanupOldLocations(hoursOld = 24) {
    try {
      const cutoffTime = new Date(Date.now() - (hoursOld * 60 * 60 * 1000));
      let deletedCount = 0;

      // Clean up in-memory location history
      for (const [driverId, history] of this.locationHistory.entries()) {
        const filteredHistory = history.filter(location =>
          new Date(location.timestamp) > cutoffTime
        );
        deletedCount += history.length - filteredHistory.length;
        this.locationHistory.set(driverId, filteredHistory);
      }

      // Clean up database records
      try {
        const db = require('./database');
        if (db && typeof db.deleteTestData === 'function') {
          // Delete records older than cutoff time
          const deletedFromDb = db.deleteTestData('driver_locations', (record) => {
            return new Date(record.timestamp) <= cutoffTime;
          });
          deletedCount += deletedFromDb;
        }
      } catch (error) {
        // Ignore database errors in mock
      }

      return deletedCount;
    } catch (error) {
      throw error;
    }
  }

  // Reset mock data (for testing)
  reset() {
    this.activeDrivers.clear();
    this.locationHistory.clear();
    this.driverLocations.clear();
  }
}

module.exports = new MockLiveTrackingService();
