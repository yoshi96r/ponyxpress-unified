import { Pool } from 'pg';

export interface AnalyticsMetrics {
  totalDeliveries: number;
  completedDeliveries: number;
  pendingDeliveries: number;
  failedDeliveries: number;
  averageDeliveryTime: number;
  onTimeDeliveryRate: number;
  customerSatisfactionScore: number;
  activeDrivers: number;
  totalRevenue: number;
}

export interface DeliveryPerformance {
  date: string;
  deliveries: number;
  onTime: number;
  late: number;
  failed: number;
  averageTime: number;
}

export interface DriverPerformance {
  driverId: string;
  driverName: string;
  totalDeliveries: number;
  completedDeliveries: number;
  averageRating: number;
  onTimeRate: number;
  totalDistance: number;
  totalTime: number;
}

export interface RevenueMetrics {
  date: string;
  revenue: number;
  deliveries: number;
  averageOrderValue: number;
}

export class AnalyticsService {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  /**
   * Get overall platform metrics
   */
  async getOverallMetrics(startDate?: Date, endDate?: Date): Promise<AnalyticsMetrics> {
    const dateFilter = startDate && endDate 
      ? `WHERE created_at BETWEEN $1 AND $2`
      : '';
    
    const params = startDate && endDate ? [startDate, endDate] : [];

    const query = `
      SELECT 
        COUNT(*) as total_deliveries,
        COUNT(*) FILTER (WHERE status = 'delivered') as completed_deliveries,
        COUNT(*) FILTER (WHERE status IN ('pending', 'out_for_delivery')) as pending_deliveries,
        COUNT(*) FILTER (WHERE status = 'failed') as failed_deliveries,
        AVG(EXTRACT(EPOCH FROM (delivered_at - created_at))/60) as avg_delivery_time,
        (COUNT(*) FILTER (WHERE delivered_at <= estimated_delivery_time)::float / 
         NULLIF(COUNT(*) FILTER (WHERE status = 'delivered'), 0)) * 100 as on_time_rate,
        AVG(customer_rating) as avg_customer_rating
      FROM packages
      ${dateFilter}
    `;

    const driversQuery = `
      SELECT COUNT(DISTINCT id) as active_drivers
      FROM users
      WHERE role = 'driver' AND is_active = true
    `;

    const revenueQuery = `
      SELECT COALESCE(SUM(amount), 0) as total_revenue
      FROM payments
      WHERE status = 'completed'
      ${startDate && endDate ? 'AND created_at BETWEEN $1 AND $2' : ''}
    `;

    const [metricsResult, driversResult, revenueResult] = await Promise.all([
      this.pool.query(query, params),
      this.pool.query(driversQuery),
      this.pool.query(revenueQuery, params)
    ]);

    const metrics = metricsResult.rows[0];
    const drivers = driversResult.rows[0];
    const revenue = revenueResult.rows[0];

    return {
      totalDeliveries: parseInt(metrics.total_deliveries) || 0,
      completedDeliveries: parseInt(metrics.completed_deliveries) || 0,
      pendingDeliveries: parseInt(metrics.pending_deliveries) || 0,
      failedDeliveries: parseInt(metrics.failed_deliveries) || 0,
      averageDeliveryTime: parseFloat(metrics.avg_delivery_time) || 0,
      onTimeDeliveryRate: parseFloat(metrics.on_time_rate) || 0,
      customerSatisfactionScore: parseFloat(metrics.avg_customer_rating) || 0,
      activeDrivers: parseInt(drivers.active_drivers) || 0,
      totalRevenue: parseFloat(revenue.total_revenue) || 0
    };
  }

  /**
   * Get delivery performance over time
   */
  async getDeliveryPerformance(days: number = 30): Promise<DeliveryPerformance[]> {
    const query = `
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as deliveries,
        COUNT(*) FILTER (WHERE delivered_at <= estimated_delivery_time) as on_time,
        COUNT(*) FILTER (WHERE delivered_at > estimated_delivery_time) as late,
        COUNT(*) FILTER (WHERE status = 'failed') as failed,
        AVG(EXTRACT(EPOCH FROM (delivered_at - created_at))/60) as average_time
      FROM packages
      WHERE created_at >= NOW() - INTERVAL '${days} days'
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `;

    const result = await this.pool.query(query);

    return result.rows.map(row => ({
      date: row.date,
      deliveries: parseInt(row.deliveries),
      onTime: parseInt(row.on_time) || 0,
      late: parseInt(row.late) || 0,
      failed: parseInt(row.failed) || 0,
      averageTime: parseFloat(row.average_time) || 0
    }));
  }

  /**
   * Get driver performance metrics
   */
  async getDriverPerformance(limit: number = 10): Promise<DriverPerformance[]> {
    const query = `
      SELECT 
        u.id as driver_id,
        u.name as driver_name,
        COUNT(p.id) as total_deliveries,
        COUNT(p.id) FILTER (WHERE p.status = 'delivered') as completed_deliveries,
        AVG(p.driver_rating) as average_rating,
        (COUNT(p.id) FILTER (WHERE p.delivered_at <= p.estimated_delivery_time)::float / 
         NULLIF(COUNT(p.id) FILTER (WHERE p.status = 'delivered'), 0)) * 100 as on_time_rate,
        COALESCE(SUM(r.distance_miles), 0) as total_distance,
        COALESCE(SUM(r.duration_minutes), 0) as total_time
      FROM users u
      LEFT JOIN packages p ON p.driver_id = u.id
      LEFT JOIN routes r ON r.driver_id = u.id
      WHERE u.role = 'driver'
      GROUP BY u.id, u.name
      HAVING COUNT(p.id) > 0
      ORDER BY completed_deliveries DESC
      LIMIT $1
    `;

    const result = await this.pool.query(query, [limit]);

    return result.rows.map(row => ({
      driverId: row.driver_id,
      driverName: row.driver_name,
      totalDeliveries: parseInt(row.total_deliveries),
      completedDeliveries: parseInt(row.completed_deliveries),
      averageRating: parseFloat(row.average_rating) || 0,
      onTimeRate: parseFloat(row.on_time_rate) || 0,
      totalDistance: parseFloat(row.total_distance) || 0,
      totalTime: parseFloat(row.total_time) || 0
    }));
  }

  /**
   * Get revenue metrics over time
   */
  async getRevenueMetrics(days: number = 30): Promise<RevenueMetrics[]> {
    const query = `
      SELECT 
        DATE(created_at) as date,
        SUM(amount) as revenue,
        COUNT(*) as deliveries,
        AVG(amount) as average_order_value
      FROM payments
      WHERE status = 'completed'
        AND created_at >= NOW() - INTERVAL '${days} days'
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `;

    const result = await this.pool.query(query);

    return result.rows.map(row => ({
      date: row.date,
      revenue: parseFloat(row.revenue) || 0,
      deliveries: parseInt(row.deliveries),
      averageOrderValue: parseFloat(row.average_order_value) || 0
    }));
  }

  /**
   * Get real-time dashboard data
   */
  async getDashboardData() {
    const [
      overallMetrics,
      recentPerformance,
      topDrivers,
      recentRevenue
    ] = await Promise.all([
      this.getOverallMetrics(),
      this.getDeliveryPerformance(7),
      this.getDriverPerformance(5),
      this.getRevenueMetrics(7)
    ]);

    return {
      metrics: overallMetrics,
      performance: recentPerformance,
      topDrivers,
      revenue: recentRevenue,
      lastUpdated: new Date().toISOString()
    };
  }

  /**
   * Record custom analytics event
   */
  async recordEvent(event: {
    eventType: string;
    userId?: string;
    metadata?: any;
  }) {
    const query = `
      INSERT INTO analytics_events (event_type, user_id, metadata, created_at)
      VALUES ($1, $2, $3, NOW())
      RETURNING id
    `;

    const result = await this.pool.query(query, [
      event.eventType,
      event.userId || null,
      JSON.stringify(event.metadata || {})
    ]);

    return result.rows[0].id;
  }

  /**
   * Get custom event analytics
   */
  async getEventAnalytics(eventType: string, days: number = 30) {
    const query = `
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as event_count,
        COUNT(DISTINCT user_id) as unique_users
      FROM analytics_events
      WHERE event_type = $1
        AND created_at >= NOW() - INTERVAL '${days} days'
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `;

    const result = await this.pool.query(query, [eventType]);

    return result.rows.map(row => ({
      date: row.date,
      eventCount: parseInt(row.event_count),
      uniqueUsers: parseInt(row.unique_users)
    }));
  }
}

export default AnalyticsService;

