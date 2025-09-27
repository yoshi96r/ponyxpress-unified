// Utility functions for common app operations
import AsyncStorage from '@react-native-async-storage/async-storage';

// Input validation utilities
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
      .replace(/[<>"'&]/g, '') // Remove potential XSS characters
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

// Safe route statistics calculator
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

// Retry logic with exponential backoff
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

// Error logging utility
export class ErrorLogger {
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

// Safe JSON parsing
export const SafeJSON = {
  parse: <T>(jsonString: string, fallback: T): T => {
    try {
      return JSON.parse(jsonString);
    } catch (error) {
      console.warn('Failed to parse JSON, using fallback:', error);
      return fallback;
    }
  },

  stringify: (obj: any, fallback: string = '{}'): string => {
    try {
      return JSON.stringify(obj);
    } catch (error) {
      console.warn('Failed to stringify object, using fallback:', error);
      return fallback;
    }
  }
};

// Platform-specific utilities
export const PlatformUtils = {
  isWeb: () => typeof window !== 'undefined',
  isMobile: () => typeof window === 'undefined',
  
  // Safe feature detection
  hasFeature: (feature: string): boolean => {
    try {
      switch (feature) {
        case 'geolocation':
          return typeof navigator !== 'undefined' && 'geolocation' in navigator;
        case 'camera':
          return typeof navigator !== 'undefined' && 'mediaDevices' in navigator;
        case 'notifications':
          return typeof Notification !== 'undefined';
        default:
          return false;
      }
    } catch (error) {
      console.warn(`Feature detection failed for ${feature}:`, error);
      return false;
    }
  }
};

export default {
  ValidationUtils,
  RouteStatsCalculator,
  RetryManager,
  ErrorLogger,
  SafeJSON,
  PlatformUtils,
};