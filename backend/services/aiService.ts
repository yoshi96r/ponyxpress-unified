import { Pool } from 'pg';

export interface DeliveryPrediction {
  estimatedTime: number; // minutes
  confidence: number; // 0-1
  factors: {
    distance: number;
    traffic: string;
    weather: string;
    timeOfDay: string;
    driverPerformance: number;
  };
}

export interface RouteSuggestion {
  route: string[];
  estimatedTime: number;
  estimatedDistance: number;
  confidence: number;
  reasoning: string;
}

export interface ChatbotResponse {
  message: string;
  suggestions?: string[];
  action?: {
    type: string;
    data: any;
  };
}

export class AIService {
  private pool: Pool;
  private apiEndpoint: string;

  constructor(pool: Pool, apiEndpoint: string = 'https://toolkit.rork.com/text/llm/') {
    this.pool = pool;
    this.apiEndpoint = apiEndpoint;
  }

  /**
   * Predict delivery time using AI
   */
  async predictDeliveryTime(params: {
    packageId: string;
    origin: { lat: number; lng: number };
    destination: { lat: number; lng: number };
    driverId?: string;
    timeOfDay?: string;
  }): Promise<DeliveryPrediction> {
    
    const { origin, destination, driverId, timeOfDay } = params;

    // Calculate base distance
    const distance = this.calculateDistance(origin, destination);

    // Get historical driver performance if available
    let driverPerformance = 1.0;
    if (driverId) {
      const driverStats = await this.getDriverStats(driverId);
      driverPerformance = driverStats.averageEfficiency || 1.0;
    }

    // Get traffic and weather data (simplified for now)
    const traffic = this.estimateTraffic(timeOfDay || new Date().toISOString());
    const weather = 'clear'; // Would integrate with weather API

    // Use AI to predict delivery time
    try {
      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: 'You are an expert delivery time prediction AI. Return ONLY a JSON object with: {"estimatedMinutes": number, "confidence": number (0-1), "reasoning": "brief explanation"}'
            },
            {
              role: 'user',
              content: `Predict delivery time for:
Distance: ${distance.toFixed(2)} miles
Traffic: ${traffic}
Weather: ${weather}
Time: ${timeOfDay || 'current'}
Driver efficiency: ${driverPerformance.toFixed(2)}x average`
            }
          ]
        })
      });

      if (response.ok) {
        const result = await response.json();
        const parsed = this.parseAIPrediction(result.completion);
        
        if (parsed) {
          return {
            estimatedTime: parsed.estimatedMinutes,
            confidence: parsed.confidence,
            factors: {
              distance,
              traffic,
              weather,
              timeOfDay: timeOfDay || new Date().toISOString(),
              driverPerformance
            }
          };
        }
      }
    } catch (error) {
      console.warn('AI prediction failed, using fallback:', error);
    }

    // Fallback to rule-based prediction
    const baseTime = distance * 2; // 2 minutes per mile
    const trafficMultiplier = traffic === 'heavy' ? 1.5 : traffic === 'moderate' ? 1.2 : 1.0;
    const estimatedTime = baseTime * trafficMultiplier / driverPerformance;

    return {
      estimatedTime,
      confidence: 0.7,
      factors: {
        distance,
        traffic,
        weather,
        timeOfDay: timeOfDay || new Date().toISOString(),
        driverPerformance
      }
    };
  }

  /**
   * Get AI-powered route suggestions
   */
  async suggestOptimalRoute(stops: Array<{
    id: string;
    address: string;
    lat: number;
    lng: number;
    priority: string;
  }>): Promise<RouteSuggestion> {
    
    try {
      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: 'You are an expert route optimization AI. Return ONLY a JSON object with: {"optimizedOrder": ["id1", "id2", ...], "estimatedTime": number, "estimatedDistance": number, "confidence": number, "reasoning": "brief explanation"}'
            },
            {
              role: 'user',
              content: `Optimize delivery route for ${stops.length} stops:\n${JSON.stringify(stops, null, 2)}`
            }
          ]
        })
      });

      if (response.ok) {
        const result = await response.json();
        const parsed = this.parseRouteSuggestion(result.completion);
        
        if (parsed) {
          return {
            route: parsed.optimizedOrder,
            estimatedTime: parsed.estimatedTime,
            estimatedDistance: parsed.estimatedDistance,
            confidence: parsed.confidence,
            reasoning: parsed.reasoning
          };
        }
      }
    } catch (error) {
      console.warn('AI route suggestion failed, using fallback:', error);
    }

    // Fallback to nearest neighbor
    const route = this.nearestNeighborRoute(stops);
    const totalDistance = this.calculateRouteDistance(route, stops);

    return {
      route: route.map(stop => stop.id),
      estimatedTime: totalDistance * 2,
      estimatedDistance: totalDistance,
      confidence: 0.6,
      reasoning: 'Fallback nearest neighbor algorithm'
    };
  }

  /**
   * AI Chatbot for customer support
   */
  async chatbot(message: string, context?: {
    userId?: string;
    packageId?: string;
    conversationHistory?: Array<{ role: string; content: string }>;
  }): Promise<ChatbotResponse> {
    
    const history = context?.conversationHistory || [];
    
    // Get relevant context
    let contextInfo = '';
    if (context?.packageId) {
      const packageInfo = await this.getPackageInfo(context.packageId);
      contextInfo = `Package Info: ${JSON.stringify(packageInfo)}`;
    }

    try {
      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: `You are a helpful Pony-Xpress customer support assistant. Help customers with package tracking, delivery questions, and general inquiries. Be friendly and concise. ${contextInfo}`
            },
            ...history,
            {
              role: 'user',
              content: message
            }
          ]
        })
      });

      if (response.ok) {
        const result = await response.json();
        
        return {
          message: result.completion,
          suggestions: this.generateSuggestions(message)
        };
      }
    } catch (error) {
      console.error('Chatbot error:', error);
    }

    // Fallback response
    return {
      message: "I'm here to help! You can ask me about package tracking, delivery status, or general questions about our service.",
      suggestions: [
        "Where is my package?",
        "When will my delivery arrive?",
        "How do I track my package?"
      ]
    };
  }

  /**
   * Predictive analytics for demand forecasting
   */
  async forecastDemand(days: number = 7): Promise<Array<{
    date: string;
    predictedDeliveries: number;
    confidence: number;
  }>> {
    
    // Get historical data
    const query = `
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as deliveries
      FROM packages
      WHERE created_at >= NOW() - INTERVAL '90 days'
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `;

    const result = await this.pool.query(query);
    const historicalData = result.rows;

    // Simple moving average for prediction (would use more sophisticated ML in production)
    const avgDeliveries = historicalData.slice(0, 30).reduce((sum, row) => sum + parseInt(row.deliveries), 0) / 30;

    const forecast = [];
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      
      forecast.push({
        date: date.toISOString().split('T')[0],
        predictedDeliveries: Math.round(avgDeliveries * (1 + (Math.random() * 0.2 - 0.1))), // ±10% variance
        confidence: 0.75
      });
    }

    return forecast;
  }

  // Helper methods

  private calculateDistance(point1: { lat: number; lng: number }, point2: { lat: number; lng: number }): number {
    const R = 3959; // Earth's radius in miles
    const dLat = (point2.lat - point1.lat) * Math.PI / 180;
    const dLon = (point2.lng - point1.lng) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(point1.lat * Math.PI / 180) * Math.cos(point2.lat * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private estimateTraffic(timeOfDay: string): 'light' | 'moderate' | 'heavy' {
    const hour = new Date(timeOfDay).getHours();
    if ((hour >= 7 && hour <= 9) || (hour >= 16 && hour <= 18)) {
      return 'heavy'; // Rush hour
    } else if (hour >= 10 && hour <= 15) {
      return 'moderate';
    }
    return 'light';
  }

  private async getDriverStats(driverId: string) {
    const query = `
      SELECT 
        AVG(EXTRACT(EPOCH FROM (delivered_at - created_at)) / 
            EXTRACT(EPOCH FROM (estimated_delivery_time - created_at))) as average_efficiency
      FROM packages
      WHERE driver_id = $1 AND status = 'delivered'
    `;

    const result = await this.pool.query(query, [driverId]);
    return {
      averageEfficiency: parseFloat(result.rows[0]?.average_efficiency) || 1.0
    };
  }

  private async getPackageInfo(packageId: string) {
    const query = `SELECT * FROM packages WHERE id = $1`;
    const result = await this.pool.query(query, [packageId]);
    return result.rows[0] || null;
  }

  private parseAIPrediction(response: string): { estimatedMinutes: number; confidence: number; reasoning: string } | null {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (error) {
      console.error('Failed to parse AI prediction:', error);
    }
    return null;
  }

  private parseRouteSuggestion(response: string): any | null {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (error) {
      console.error('Failed to parse route suggestion:', error);
    }
    return null;
  }

  private nearestNeighborRoute(stops: Array<{ id: string; lat: number; lng: number }>): typeof stops {
    if (stops.length === 0) return [];
    
    const route = [stops[0]];
    const remaining = stops.slice(1);

    while (remaining.length > 0) {
      const current = route[route.length - 1];
      let nearest = remaining[0];
      let minDistance = this.calculateDistance(current, nearest);

      for (const stop of remaining) {
        const distance = this.calculateDistance(current, stop);
        if (distance < minDistance) {
          minDistance = distance;
          nearest = stop;
        }
      }

      route.push(nearest);
      remaining.splice(remaining.indexOf(nearest), 1);
    }

    return route;
  }

  private calculateRouteDistance(route: Array<{ lat: number; lng: number }>, stops: typeof route): number {
    let total = 0;
    for (let i = 0; i < route.length - 1; i++) {
      total += this.calculateDistance(route[i], route[i + 1]);
    }
    return total;
  }

  private generateSuggestions(message: string): string[] {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('track') || lowerMessage.includes('where')) {
      return [
        "Track my package",
        "Get delivery status",
        "View delivery history"
      ];
    } else if (lowerMessage.includes('when') || lowerMessage.includes('time')) {
      return [
        "Estimated delivery time",
        "Change delivery time",
        "Delivery schedule"
      ];
    } else {
      return [
        "Track a package",
        "Contact support",
        "View my deliveries"
      ];
    }
  }
}

export default AIService;

