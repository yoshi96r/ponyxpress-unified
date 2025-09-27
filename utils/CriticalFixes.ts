// Critical fixes for USPS Driver App
// This file contains immediate fixes for the most critical issues found

import AsyncStorage from '@react-native-async-storage/async-storage';
import CryptoJS from 'crypto-js';

// 1. SECURITY: Input Validation Utilities
export const ValidationUtils = {
  // Validate USPS tracking number format
  validateTrackingNumber: (tracking: string): boolean => {
    if (!tracking || typeof tracking !== 'string') return false;
    // USPS tracking format: 9400 1108 9770 0000 0000 00
    const cleanTracking = tracking.replace(/\s/g, '');
    return /^9400\d{18}$/.test(cleanTracking);
  },

  // Validate employee ID format
  validateEmployeeId: (employeeId: string): boolean => {
    if (!employeeId || typeof employeeId !== 'string') return false;
    // USPS employee ID format: EMP followed by 6 digits
    return /^EMP\d{6}$/.test(employeeId.toUpperCase());
  },

  // Validate coordinates
  validateCoordinates: (lat: number, lng: number): boolean => {
    return (
      typeof lat === 'number' && 
      typeof lng === 'number' &&
      !isNaN(lat) && 
      !isNaN(lng) &&
      lat >= -90 && 
      lat <= 90 &&
      lng >= -180 && 
      lng <= 180
    );
  },

  // Sanitize input to prevent injection
  sanitizeInput: (input: string): string => {
    if (!input || typeof input !== 'string') return '';
    return input
      .trim()
      .replace(/[<>\"'&]/g, '') // Remove potential XSS characters
      .substring(0, 1000); // Limit length
  },

  // Validate password strength
  validatePassword: (password: string): { valid: boolean; errors: string[] } => {
    const errors: string[] = [];
    
    if (!password || password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    if (!/[!@#$%^&*]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    return { valid: errors.length === 0, errors };
  }
};

// 2. SECURITY: Encrypted Storage Utility
export class SecureStorage {
  private static readonly ENCRYPTION_KEY = 'USPS_DRIVER_APP_KEY_2025'; // In production, use device-specific key

  static async setItem(key: string, value: string): Promise<void> {
    try {
      const encrypted = CryptoJS.AES.encrypt(value, this.ENCRYPTION_KEY).toString();
      await AsyncStorage.setItem(key, encrypted);
    } catch (error) {
      console.error('SecureStorage.setItem failed:', error);
      throw new Error('Failed to store secure data');
    }
  }

  static async getItem(key: string): Promise<string | null> {
    try {
      const encrypted = await AsyncStorage.getItem(key);
      if (!encrypted) return null;
      
      const decrypted = CryptoJS.AES.decrypt(encrypted, this.ENCRYPTION_KEY);
      return decrypted.toString(CryptoJS.enc.Utf8);
    } catch (error) {
      console.error('SecureStorage.getItem failed:', error);
      return null;
    }
  }

  static async removeItem(key: string): Promise<void> {
    await AsyncStorage.removeItem(key);
  }
}

// 3. DATA INTEGRITY: Safe Route Statistics Calculator
export const RouteStatsCalculator = {
  calculateStats: (route: any): {
    totalPackages: number;
    totalStops: number;
    delivered: number;
    remaining: number;
    completionRate: number;
    estimatedTime: string;
  } => {
    // Safe defaults
    const defaultStats = {
      totalPackages: 0,
      totalStops: 0,
      delivered: 0,
      remaining: 0,
      completionRate: 0,
      estimatedTime: '0h 0m',
    };

    try {
      // Validate route structure
      if (!route || !Array.isArray(route.stops)) {
        console.warn('Invalid route structure, using defaults');
        return defaultStats;
      }

      const validStops = route.stops.filter((stop: any) => 
        stop && typeof stop === 'object'
      );

      const totalStops = validStops.length;
      
      // Safely calculate package counts
      const totalPackages = validStops.reduce((sum: number, stop: any) => {
        const packages = Array.isArray(stop.packages) ? stop.packages : [];
        return sum + packages.length;
      }, 0);

      const delivered = validStops.reduce((sum: number, stop: any) => {
        const packages = Array.isArray(stop.packages) ? stop.packages : [];
        return sum + packages.filter((pkg: any) => pkg?.status === 'delivered').length;
      }, 0);

      const remaining = totalPackages - delivered;
      const completionRate = totalPackages > 0 ? Math.round((delivered / totalPackages) * 100) : 0;
      
      // More realistic time estimation
      const avgTimePerPackage = 4; // minutes
      const estimatedMinutes = remaining * avgTimePerPackage;
      const hours = Math.floor(estimatedMinutes / 60);
      const minutes = estimatedMinutes % 60;
      const estimatedTime = `${hours}h ${minutes}m`;

      return {
        totalPackages,
        totalStops,
        delivered,
        remaining,
        completionRate,
        estimatedTime,
      };
    } catch (error) {
      console.error('RouteStatsCalculator error:', error);
      return defaultStats;
    }
  },

  // Validate and fix stop sequences
  validateStopSequences: (stops: any[]): any[] => {
    if (!Array.isArray(stops)) return [];

    return stops
      .filter(stop => stop && typeof stop === 'object')
      .map((stop, index) => ({
        ...stop,
        sequence: index + 1, // Fix sequence numbers
      }))
      .sort((a, b) => a.sequence - b.sequence);
  }
};

// 4. NETWORK: Retry Logic with Exponential Backoff
export class RetryManager {
  static async withRetry<T>(
    operation: () => Promise<T>,
    maxAttempts: number = 3,
    baseDelay: number = 1000
  ): Promise<T> {
    let lastError: Error;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        
        if (attempt === maxAttempts) {
          throw lastError;
        }

        // Exponential backoff with jitter
        const delay = baseDelay * Math.pow(2, attempt - 1) + Math.random() * 1000;
        console.log(`Retry attempt ${attempt} failed, waiting ${delay}ms:`, error);
        
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw lastError!;
  }
}

// 5. PERFORMANCE: Memory-Safe Route Loader
export class RouteManager {
  private static readonly MAX_STOPS_IN_MEMORY = 100;
  private static readonly MAX_PACKAGES_PER_STOP = 50;

  static validateAndOptimizeRoute(route: any): any {
    if (!route || !Array.isArray(route.stops)) {
      throw new Error('Invalid route structure');
    }

    // Limit stops to prevent memory issues
    const limitedStops = route.stops.slice(0, this.MAX_STOPS_IN_MEMORY);

    // Validate and optimize each stop
    const optimizedStops = limitedStops.map((stop: any, index: number) => {
      // Validate coordinates
      if (!ValidationUtils.validateCoordinates(stop.lat, stop.lng)) {
        console.warn(`Invalid coordinates for stop ${index}:`, stop.lat, stop.lng);
        // Use default NYC coordinates as fallback
        stop.lat = 40.7128;
        stop.lng = -74.0060;
      }

      // Limit packages per stop
      if (Array.isArray(stop.packages)) {
        stop.packages = stop.packages.slice(0, this.MAX_PACKAGES_PER_STOP);
        
        // Validate each package
        stop.packages = stop.packages.filter((pkg: any) => {
          return pkg && 
                 typeof pkg.id === 'string' && 
                 ValidationUtils.validateTrackingNumber(pkg.trackingNumber);
        });
      } else {
        stop.packages = [];
      }

      return {
        ...stop,
        sequence: index + 1,
        address: ValidationUtils.sanitizeInput(stop.address || ''),
      };
    });

    return {
      ...route,
      stops: optimizedStops,
    };
  }
}

// 6. ERROR HANDLING: Global Error Boundary
export class ErrorHandler {
  static logError(error: Error, context: string, additionalData?: any): void {
    const errorReport = {
      message: error.message,
      stack: error.stack,
      context,
      timestamp: new Date().toISOString(),
      additionalData: additionalData ? JSON.stringify(additionalData) : null,
    };

    // Log to console (in production, send to error reporting service)
    console.error('App Error:', errorReport);

    // Store locally for later sync
    this.storeErrorReport(errorReport);
  }

  private static async storeErrorReport(errorReport: any): Promise<void> {
    try {
      const existingErrors = await AsyncStorage.getItem('error_reports');
      const errors = existingErrors ? JSON.parse(existingErrors) : [];
      
      errors.push(errorReport);
      
      // Keep only last 50 errors to prevent storage overflow
      const limitedErrors = errors.slice(-50);
      
      await AsyncStorage.setItem('error_reports', JSON.stringify(limitedErrors));
    } catch (error) {
      console.error('Failed to store error report:', error);
    }
  }

  static async getStoredErrors(): Promise<any[]> {
    try {
      const stored = await AsyncStorage.getItem('error_reports');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to retrieve error reports:', error);
      return [];
    }
  }
}

// 7. SYNC: Improved Sync Queue Manager
export class SyncQueueManager {
  private static readonly MAX_QUEUE_SIZE = 500;
  private static readonly MAX_RETRY_ATTEMPTS = 5;

  static async addToQueue(type: string, payload: any): Promise<void> {
    try {
      const queue = await this.getQueue();
      
      // Prevent queue overflow
      if (queue.length >= this.MAX_QUEUE_SIZE) {
        console.warn('Sync queue full, removing oldest items');
        queue.splice(0, queue.length - this.MAX_QUEUE_SIZE + 1);
      }

      const event = {
        id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type,
        payload,
        timestamp: new Date().toISOString(),
        synced: false,
        attempts: 0,
        lastAttempt: null,
      };

      queue.push(event);
      await this.saveQueue(queue);
    } catch (error) {
      ErrorHandler.logError(error as Error, 'SyncQueueManager.addToQueue', { type, payload });
    }
  }

  static async processQueue(): Promise<void> {
    try {
      const queue = await this.getQueue();
      const pendingEvents = queue.filter(event => 
        !event.synced && event.attempts < this.MAX_RETRY_ATTEMPTS
      );

      for (const event of pendingEvents) {
        try {
          await this.syncEvent(event);
          event.synced = true;
        } catch (error) {
          event.attempts += 1;
          event.lastAttempt = new Date().toISOString();
          console.warn(`Sync failed for event ${event.id}, attempt ${event.attempts}:`, error);
        }
      }

      await this.saveQueue(queue);
    } catch (error) {
      ErrorHandler.logError(error as Error, 'SyncQueueManager.processQueue');
    }
  }

  private static async syncEvent(event: any): Promise<void> {
    // Use retry logic for network requests
    return RetryManager.withRetry(async () => {
      const response = await fetch('https://api.usps.com/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await this.getAuthToken()}`,
        },
        body: JSON.stringify(event),
      });

      if (!response.ok) {
        throw new Error(`Sync failed: ${response.status} ${response.statusText}`);
      }

      return response.json();
    });
  }

  private static async getAuthToken(): Promise<string> {
    const token = await SecureStorage.getItem('auth_token');
    if (!token) {
      throw new Error('No auth token available');
    }
    return token;
  }

  private static async getQueue(): Promise<any[]> {
    try {
      const stored = await AsyncStorage.getItem('sync_queue');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to load sync queue:', error);
      return [];
    }
  }

  private static async saveQueue(queue: any[]): Promise<void> {
    try {
      await AsyncStorage.setItem('sync_queue', JSON.stringify(queue));
    } catch (error) {
      console.error('Failed to save sync queue:', error);
    }
  }
}

// Export all utilities
export default {
  ValidationUtils,
  SecureStorage,
  RouteStatsCalculator,
  RetryManager,
  RouteManager,
  ErrorHandler,
  SyncQueueManager,
};