import express from 'express';
import { Pool } from 'pg';
import { AnalyticsService } from '../services/analyticsService';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = express.Router();

export function createAnalyticsRouter(pool: Pool) {
  const analyticsService = new AnalyticsService(pool);

  /**
   * GET /api/analytics/dashboard
   * Get real-time dashboard data
   */
  router.get('/dashboard', authenticateToken, async (req, res) => {
    try {
      const data = await analyticsService.getDashboardData();
      res.json(data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      res.status(500).json({ error: 'Failed to fetch dashboard data' });
    }
  });

  /**
   * GET /api/analytics/metrics
   * Get overall platform metrics
   */
  router.get('/metrics', authenticateToken, requireRole(['admin', 'manager']), async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      
      const start = startDate ? new Date(startDate as string) : undefined;
      const end = endDate ? new Date(endDate as string) : undefined;

      const metrics = await analyticsService.getOverallMetrics(start, end);
      res.json(metrics);
    } catch (error) {
      console.error('Error fetching metrics:', error);
      res.status(500).json({ error: 'Failed to fetch metrics' });
    }
  });

  /**
   * GET /api/analytics/performance
   * Get delivery performance over time
   */
  router.get('/performance', authenticateToken, async (req, res) => {
    try {
      const days = parseInt(req.query.days as string) || 30;
      const performance = await analyticsService.getDeliveryPerformance(days);
      res.json(performance);
    } catch (error) {
      console.error('Error fetching performance data:', error);
      res.status(500).json({ error: 'Failed to fetch performance data' });
    }
  });

  /**
   * GET /api/analytics/drivers
   * Get driver performance metrics
   */
  router.get('/drivers', authenticateToken, requireRole(['admin', 'manager']), async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const drivers = await analyticsService.getDriverPerformance(limit);
      res.json(drivers);
    } catch (error) {
      console.error('Error fetching driver performance:', error);
      res.status(500).json({ error: 'Failed to fetch driver performance' });
    }
  });

  /**
   * GET /api/analytics/revenue
   * Get revenue metrics over time
   */
  router.get('/revenue', authenticateToken, requireRole(['admin', 'manager']), async (req, res) => {
    try {
      const days = parseInt(req.query.days as string) || 30;
      const revenue = await analyticsService.getRevenueMetrics(days);
      res.json(revenue);
    } catch (error) {
      console.error('Error fetching revenue data:', error);
      res.status(500).json({ error: 'Failed to fetch revenue data' });
    }
  });

  /**
   * POST /api/analytics/events
   * Record custom analytics event
   */
  router.post('/events', authenticateToken, async (req, res) => {
    try {
      const { eventType, metadata } = req.body;
      const userId = (req as any).user?.id;

      if (!eventType) {
        return res.status(400).json({ error: 'Event type is required' });
      }

      const eventId = await analyticsService.recordEvent({
        eventType,
        userId,
        metadata
      });

      res.json({ success: true, eventId });
    } catch (error) {
      console.error('Error recording event:', error);
      res.status(500).json({ error: 'Failed to record event' });
    }
  });

  /**
   * GET /api/analytics/events/:eventType
   * Get analytics for specific event type
   */
  router.get('/events/:eventType', authenticateToken, requireRole(['admin', 'manager']), async (req, res) => {
    try {
      const { eventType } = req.params;
      const days = parseInt(req.query.days as string) || 30;

      const analytics = await analyticsService.getEventAnalytics(eventType, days);
      res.json(analytics);
    } catch (error) {
      console.error('Error fetching event analytics:', error);
      res.status(500).json({ error: 'Failed to fetch event analytics' });
    }
  });

  return router;
}

export default createAnalyticsRouter;

