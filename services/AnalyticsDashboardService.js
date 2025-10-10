/**
 * 📊 Analytics Dashboard Service
 * =============================
 */

class AnalyticsDashboardService {
  constructor() {
    this.analytics = new Map();
    this.dashboardData = {
      overview: {},
      performance: {},
      usage: {},
      errors: {}
    };
  }

  // Collect analytics data
  collectAnalytics(event, data) {
    const timestamp = Date.now();
    const analyticsEntry = {
      timestamp,
      event,
      data,
      sessionId: this.generateSessionId(),
      userId: data.userId || 'anonymous'
    };
    
    this.analytics.set(`${event}_${timestamp}`, analyticsEntry);
    this.updateDashboard(event, data);
    
    // Clean old analytics (keep last 10000 entries)
    if (this.analytics.size > 10000) {
      const oldestKey = this.analytics.keys().next().value;
      this.analytics.delete(oldestKey);
    }
  }

  // Update dashboard data
  updateDashboard(event, data) {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    
    // Overview metrics
    if (!this.dashboardData.overview[today]) {
      this.dashboardData.overview[today] = {
        totalEvents: 0,
        uniqueUsers: new Set(),
        apiCalls: 0,
        errors: 0
      };
    }
    
    this.dashboardData.overview[today].totalEvents++;
    
    if (data.userId) {
      this.dashboardData.overview[today].uniqueUsers.add(data.userId);
    }
    
    if (event.includes('api_')) {
      this.dashboardData.overview[today].apiCalls++;
    }
    
    if (event.includes('error_')) {
      this.dashboardData.overview[today].errors++;
    }
    
    // Performance metrics
    if (event === 'api_response' && data.responseTime) {
      if (!this.dashboardData.performance[today]) {
        this.dashboardData.performance[today] = {
          responseTimes: [],
          slowQueries: 0,
          averageResponseTime: 0
        };
      }
      
      this.dashboardData.performance[today].responseTimes.push(data.responseTime);
      
      if (data.responseTime > 1000) {
        this.dashboardData.performance[today].slowQueries++;
      }
      
      // Calculate average
      const times = this.dashboardData.performance[today].responseTimes;
      this.dashboardData.performance[today].averageResponseTime = 
        times.reduce((sum, time) => sum + time, 0) / times.length;
    }
  }

  // Generate session ID
  generateSessionId() {
    return 'session_' + Math.random().toString(36).substr(2, 9);
  }

  // Get dashboard data
  getDashboardData() {
    const today = new Date().toISOString().split('T')[0];
    const todayOverview = this.dashboardData.overview[today] || {};
    const todayPerformance = this.dashboardData.performance[today] || {};
    
    return {
      overview: {
        totalEvents: todayOverview.totalEvents || 0,
        uniqueUsers: todayOverview.uniqueUsers ? todayOverview.uniqueUsers.size : 0,
        apiCalls: todayOverview.apiCalls || 0,
        errors: todayOverview.errors || 0,
        errorRate: todayOverview.apiCalls ? 
          ((todayOverview.errors / todayOverview.apiCalls) * 100).toFixed(2) + '%' : '0%'
      },
      performance: {
        averageResponseTime: todayPerformance.averageResponseTime ? 
          Math.round(todayPerformance.averageResponseTime) + 'ms' : '0ms',
        slowQueries: todayPerformance.slowQueries || 0,
        totalRequests: todayPerformance.responseTimes ? 
          todayPerformance.responseTimes.length : 0
      },
      system: {
        uptime: Math.floor(process.uptime()),
        memoryUsage: process.memoryUsage(),
        nodeVersion: process.version,
        platform: process.platform
      },
      timestamp: new Date().toISOString()
    };
  }

  // Get analytics summary
  getAnalyticsSummary(days = 7) {
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - (days * 24 * 60 * 60 * 1000));
    
    const summary = {
      totalEvents: 0,
      uniqueUsers: new Set(),
      topEvents: new Map(),
      dailyBreakdown: []
    };
    
    for (const [key, entry] of this.analytics.entries()) {
      const entryDate = new Date(entry.timestamp);
      
      if (entryDate >= startDate && entryDate <= endDate) {
        summary.totalEvents++;
        
        if (entry.userId && entry.userId !== 'anonymous') {
          summary.uniqueUsers.add(entry.userId);
        }
        
        // Count event types
        const count = summary.topEvents.get(entry.event) || 0;
        summary.topEvents.set(entry.event, count + 1);
      }
    }
    
    return {
      totalEvents: summary.totalEvents,
      uniqueUsers: summary.uniqueUsers.size,
      topEvents: Array.from(summary.topEvents.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10),
      period: `${days} days`
    };
  }

  // Track API call
  trackAPICall(endpoint, method, responseTime, statusCode, userId = null) {
    this.collectAnalytics('api_response', {
      endpoint,
      method,
      responseTime,
      statusCode,
      userId,
      success: statusCode < 400
    });
  }

  // Track error
  trackError(error, context = {}) {
    this.collectAnalytics('error_occurred', {
      message: error.message,
      stack: error.stack,
      context,
      timestamp: new Date().toISOString()
    });
  }

  // Track user action
  trackUserAction(action, userId, metadata = {}) {
    this.collectAnalytics('user_action', {
      action,
      userId,
      metadata,
      timestamp: new Date().toISOString()
    });
  }
}

module.exports = new AnalyticsDashboardService();
