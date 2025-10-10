/**
 * FairFlow Open-Source API Service
 * 
 * This service provides open-source alternatives to paid APIs:
 * - OpenStreetMap + Nominatim for mapping/geocoding (replaces Google Maps)
 * - OSRM for routing (replaces Google Directions)
 * - Open-Meteo for weather (replaces paid weather APIs)
 * - Mock services for notifications (replaces Twilio/SendGrid)
 * - Local payment processing (replaces Stripe)
 */

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
}

export interface GeocodeResult {
  coordinates: Coordinates;
  address: Address;
  confidence: number;
}

export interface RouteResult {
  distance: number; // in meters
  duration: number; // in seconds
  steps: RouteStep[];
  geometry: string; // encoded polyline
}

export interface RouteStep {
  instruction: string;
  distance: number;
  duration: number;
  coordinates: Coordinates;
}

export interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  conditions: string;
  visibility: number;
}

export interface NotificationResult {
  success: boolean;
  messageId: string;
  timestamp: string;
  provider: 'mock' | 'local';
}

export interface PaymentResult {
  success: boolean;
  transactionId: string;
  amount: number;
  currency: string;
  timestamp: string;
  method: 'mock' | 'local';
}

class OpenSourceAPIService {
  private nominatimBaseUrl = 'https://nominatim.openstreetmap.org';
  private osrmBaseUrl = 'https://router.project-osrm.org';
  private openMeteoBaseUrl = 'https://api.open-meteo.com/v1';

  /**
   * Geocode an address using Nominatim (OpenStreetMap)
   * Free, open-source alternative to Google Geocoding API
   */
  async geocodeAddress(address: string): Promise<GeocodeResult | null> {
    try {
      const encodedAddress = encodeURIComponent(address);
      const url = `${this.nominatimBaseUrl}/search?format=json&q=${encodedAddress}&limit=1&addressdetails=1`;
      
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'FairFlow-Logistics/1.0'
        }
      });
      
      const data = await response.json();
      
      if (data && data.length > 0) {
        const result = data[0];
        return {
          coordinates: {
            latitude: parseFloat(result.lat),
            longitude: parseFloat(result.lon)
          },
          address: {
            street: result.address?.road || '',
            city: result.address?.city || result.address?.town || result.address?.village || '',
            state: result.address?.state || '',
            country: result.address?.country || '',
            postalCode: result.address?.postcode || ''
          },
          confidence: parseFloat(result.importance) || 0.5
        };
      }
      
      return null;
    } catch (error) {
      console.error('Geocoding error:', error);
      return null;
    }
  }

  /**
   * Reverse geocode coordinates using Nominatim
   */
  async reverseGeocode(coordinates: Coordinates): Promise<GeocodeResult | null> {
    try {
      const url = `${this.nominatimBaseUrl}/reverse?format=json&lat=${coordinates.latitude}&lon=${coordinates.longitude}&addressdetails=1`;
      
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'FairFlow-Logistics/1.0'
        }
      });
      
      const result = await response.json();
      
      if (result) {
        return {
          coordinates,
          address: {
            street: result.address?.road || '',
            city: result.address?.city || result.address?.town || result.address?.village || '',
            state: result.address?.state || '',
            country: result.address?.country || '',
            postalCode: result.address?.postcode || ''
          },
          confidence: parseFloat(result.importance) || 0.5
        };
      }
      
      return null;
    } catch (error) {
      console.error('Reverse geocoding error:', error);
      return null;
    }
  }

  /**
   * Calculate route using OSRM (Open Source Routing Machine)
   * Free, open-source alternative to Google Directions API
   */
  async calculateRoute(start: Coordinates, end: Coordinates): Promise<RouteResult | null> {
    try {
      const url = `${this.osrmBaseUrl}/route/v1/driving/${start.longitude},${start.latitude};${end.longitude},${end.latitude}?steps=true&geometries=polyline&overview=full`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        
        return {
          distance: route.distance,
          duration: route.duration,
          geometry: route.geometry,
          steps: route.legs[0]?.steps?.map((step: any) => ({
            instruction: step.maneuver?.instruction || 'Continue',
            distance: step.distance,
            duration: step.duration,
            coordinates: {
              latitude: step.maneuver?.location?.[1] || 0,
              longitude: step.maneuver?.location?.[0] || 0
            }
          })) || []
        };
      }
      
      return null;
    } catch (error) {
      console.error('Routing error:', error);
      return null;
    }
  }

  /**
   * Get weather data using Open-Meteo
   * Free, open-source alternative to paid weather APIs
   */
  async getWeatherData(coordinates: Coordinates): Promise<WeatherData | null> {
    try {
      const url = `${this.openMeteoBaseUrl}/forecast?latitude=${coordinates.latitude}&longitude=${coordinates.longitude}&current_weather=true&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m,visibility`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.current_weather) {
        const current = data.current_weather;
        const hourly = data.hourly;
        
        return {
          temperature: current.temperature,
          humidity: hourly?.relative_humidity_2m?.[0] || 50,
          windSpeed: current.windspeed,
          conditions: this.getWeatherCondition(current.weathercode),
          visibility: hourly?.visibility?.[0] || 10000
        };
      }
      
      return null;
    } catch (error) {
      console.error('Weather error:', error);
      return null;
    }
  }

  /**
   * Send email notification using mock service
   * Open-source alternative to SendGrid
   */
  async sendEmailNotification(to: string, subject: string, content: string): Promise<NotificationResult> {
    // Mock implementation - in production, use open-source email service like Postal or self-hosted SMTP
    console.log(`Mock Email Sent:
To: ${to}
Subject: ${subject}
Content: ${content}`);
    
    return {
      success: true,
      messageId: `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      provider: 'mock'
    };
  }

  /**
   * Send SMS notification using mock service
   * Open-source alternative to Twilio
   */
  async sendSMSNotification(to: string, message: string): Promise<NotificationResult> {
    // Mock implementation - in production, use open-source SMS service or self-hosted solution
    console.log(`Mock SMS Sent:
To: ${to}
Message: ${message}`);
    
    return {
      success: true,
      messageId: `sms_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      provider: 'mock'
    };
  }

  /**
   * Process payment using mock service
   * Open-source alternative to Stripe
   */
  async processPayment(amount: number, currency: string = 'USD', cardToken?: string): Promise<PaymentResult> {
    // Mock implementation - in production, use open-source payment processor or local banking integration
    console.log(`Mock Payment Processed:
Amount: ${amount} ${currency}
Card Token: ${cardToken || 'mock_card_token'}`);
    
    return {
      success: true,
      transactionId: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      amount,
      currency,
      timestamp: new Date().toISOString(),
      method: 'mock'
    };
  }

  private getWeatherCondition(code: number): string {
    const conditions: { [key: number]: string } = {
      0: 'Clear sky',
      1: 'Mainly clear',
      2: 'Partly cloudy',
      3: 'Overcast',
      45: 'Fog',
      48: 'Depositing rime fog',
      51: 'Light drizzle',
      53: 'Moderate drizzle',
      55: 'Dense drizzle',
      61: 'Slight rain',
      63: 'Moderate rain',
      65: 'Heavy rain',
      71: 'Slight snow',
      73: 'Moderate snow',
      75: 'Heavy snow',
      95: 'Thunderstorm'
    };
    
    return conditions[code] || 'Unknown';
  }
}

export const openSourceAPIService = new OpenSourceAPIService();
