// Analytics and Performance Monitoring Service
import ReactGA from 'react-ga4';
import * as Sentry from '@sentry/react';

class AnalyticsService {
  constructor() {
    this.isInitialized = false;
    this.userId = null;
    this.sessionId = null;
    this.pageLoadTime = null;
  }

  // Initialize analytics services
  initialize() {
    if (this.isInitialized) return;

    try {
      // Initialize Google Analytics 4
      const gaTrackingId = process.env.REACT_APP_GA_TRACKING_ID;
      if (gaTrackingId) {
        ReactGA.initialize(gaTrackingId, {
          debug: process.env.NODE_ENV === 'development',
          titleCase: false,
          gaOptions: {
            send_page_view: false, // We'll send manually
          },
        });
        console.log('Google Analytics initialized');
      }

      // Initialize Sentry
      const sentryDsn = process.env.REACT_APP_SENTRY_DSN;
      if (sentryDsn) {
        Sentry.init({
          dsn: sentryDsn,
          environment: process.env.NODE_ENV,
          integrations: [
            new Sentry.BrowserTracing({
              // Set sampling rate for performance monitoring
              tracePropagationTargets: ['localhost', /^https:\/\/api\.fairflow\.com/],
            }),
          ],
          // Performance Monitoring
          tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
          // Session Replay
          replaysSessionSampleRate: 0.1,
          replaysOnErrorSampleRate: 1.0,
        });
        console.log('Sentry initialized');
      }

      // Generate session ID
      this.sessionId = this.generateSessionId();
      
      // Track page load performance
      this.trackPageLoadPerformance();
      
      this.isInitialized = true;
    } catch (error) {
      console.error('Analytics initialization error:', error);
    }
  }

  // Set user information
  setUser(userInfo) {
    this.userId = userInfo.id;
    
    // Set user in Google Analytics
    ReactGA.set({ user_id: userInfo.id });
    
    // Set user in Sentry
    Sentry.setUser({
      id: userInfo.id,
      email: userInfo.email,
      username: userInfo.name,
    });
  }

  // Track page views
  trackPageView(page, title = '') {
    try {
      // Google Analytics
      ReactGA.send({
        hitType: 'pageview',
        page,
        title,
        custom_map: {
          dimension1: this.sessionId,
          dimension2: this.userId,
        },
      });

      // Custom event for page view timing
      this.trackEvent('Navigation', 'Page View', page);
    } catch (error) {
      console.error('Track page view error:', error);
    }
  }

  // Track custom events
  trackEvent(category, action, label = '', value = 0, customParameters = {}) {
    try {
      // Google Analytics
      ReactGA.event({
        category,
        action,
        label,
        value,
        custom_map: {
          dimension1: this.sessionId,
          dimension2: this.userId,
          ...customParameters,
        },
      });

      // Sentry breadcrumb
      Sentry.addBreadcrumb({
        category: 'user-action',
        message: `${category}: ${action}`,
        level: 'info',
        data: { label, value, ...customParameters },
      });
    } catch (error) {
      console.error('Track event error:', error);
    }
  }

  // Track user interactions
  trackUserAction(action, details = {}) {
    this.trackEvent('User Interaction', action, '', 0, details);
  }

  // Track business events
  trackBusinessEvent(event, data = {}) {
    const events = {
      // Booking events
      'ride_requested': { category: 'Booking', action: 'Ride Requested' },
      'ride_booked': { category: 'Booking', action: 'Ride Booked' },
      'ride_cancelled': { category: 'Booking', action: 'Ride Cancelled' },
      'ride_completed': { category: 'Booking', action: 'Ride Completed' },
      
      // Food delivery events
      'restaurant_viewed': { category: 'Food', action: 'Restaurant Viewed' },
      'item_added_to_cart': { category: 'Food', action: 'Item Added to Cart' },
      'order_placed': { category: 'Food', action: 'Order Placed' },
      'order_delivered': { category: 'Food', action: 'Order Delivered' },
      
      // Payment events
      'payment_initiated': { category: 'Payment', action: 'Payment Initiated' },
      'payment_completed': { category: 'Payment', action: 'Payment Completed' },
      'payment_failed': { category: 'Payment', action: 'Payment Failed' },
      
      // User engagement
      'search_performed': { category: 'Engagement', action: 'Search Performed' },
      'filter_applied': { category: 'Engagement', action: 'Filter Applied' },
      'rating_submitted': { category: 'Engagement', action: 'Rating Submitted' },
      'tip_added': { category: 'Engagement', action: 'Tip Added' },
    };

    const eventConfig = events[event];
    if (eventConfig) {
      this.trackEvent(eventConfig.category, eventConfig.action, '', 0, data);
    } else {
      this.trackEvent('Custom', event, '', 0, data);
    }
  }

  // Track performance metrics
  trackPerformance(metric, value, context = {}) {
    try {
      // Google Analytics custom metric
      ReactGA.event({
        category: 'Performance',
        action: metric,
        value: Math.round(value),
        custom_map: {
          dimension1: this.sessionId,
          ...context,
        },
      });

      // Sentry performance measurement
      Sentry.addBreadcrumb({
        category: 'performance',
        message: `${metric}: ${value}ms`,
        level: 'info',
        data: context,
      });
    } catch (error) {
      console.error('Track performance error:', error);
    }
  }

  // Track API response times
  trackApiPerformance(endpoint, method, duration, status) {
    this.trackPerformance('API Response Time', duration, {
      endpoint,
      method,
      status,
    });

    // Track API errors
    if (status >= 400) {
      this.trackEvent('API Error', `${method} ${endpoint}`, `Status ${status}`, status);
    }
  }

  // Track errors
  trackError(error, context = {}) {
    try {
      // Sentry error tracking
      Sentry.captureException(error, {
        tags: {
          section: context.section || 'unknown',
          userId: this.userId,
          sessionId: this.sessionId,
        },
        extra: context,
      });

      // Google Analytics error event
      this.trackEvent('Error', error.name || 'Unknown Error', error.message, 0, {
        stack: error.stack,
        ...context,
      });
    } catch (trackingError) {
      console.error('Error tracking failed:', trackingError);
    }
  }

  // Track conversion funnel
  trackFunnelStep(funnel, step, data = {}) {
    this.trackEvent('Funnel', `${funnel} - ${step}`, '', 0, {
      funnel_name: funnel,
      funnel_step: step,
      ...data,
    });
  }

  // Track page load performance
  trackPageLoadPerformance() {
    if (typeof window !== 'undefined' && window.performance) {
      window.addEventListener('load', () => {
        setTimeout(() => {
          const navigation = performance.getEntriesByType('navigation')[0];
          if (navigation) {
            this.trackPerformance('Page Load Time', navigation.loadEventEnd - navigation.fetchStart);
            this.trackPerformance('DOM Content Loaded', navigation.domContentLoadedEventEnd - navigation.fetchStart);
            this.trackPerformance('First Paint', navigation.responseEnd - navigation.fetchStart);
          }
        }, 0);
      });
    }
  }

  // Track user session duration
  startSession() {
    this.sessionStartTime = Date.now();
  }

  endSession() {
    if (this.sessionStartTime) {
      const duration = Date.now() - this.sessionStartTime;
      this.trackPerformance('Session Duration', duration);
    }
  }

  // Generate unique session ID
  generateSessionId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Track custom timing
  startTiming(name) {
    if (typeof window !== 'undefined' && window.performance) {
      performance.mark(`${name}-start`);
    }
  }

  endTiming(name, context = {}) {
    if (typeof window !== 'undefined' && window.performance) {
      performance.mark(`${name}-end`);
      performance.measure(name, `${name}-start`, `${name}-end`);
      
      const measure = performance.getEntriesByName(name)[0];
      if (measure) {
        this.trackPerformance(name, measure.duration, context);
      }
    }
  }

  // Track user demographics and behavior
  trackUserDemographics(demographics) {
    ReactGA.set({
      custom_map: {
        dimension3: demographics.age_group,
        dimension4: demographics.location,
        dimension5: demographics.user_type,
      },
    });
  }

  // Track A/B test participation
  trackABTest(testName, variant) {
    this.trackEvent('A/B Test', testName, variant);
    
    ReactGA.set({
      custom_map: {
        dimension6: `${testName}:${variant}`,
      },
    });
  }

  // Get analytics data (for debugging)
  getAnalyticsInfo() {
    return {
      isInitialized: this.isInitialized,
      userId: this.userId,
      sessionId: this.sessionId,
      sessionStartTime: this.sessionStartTime,
    };
  }
}

// Create singleton instance
const analyticsService = new AnalyticsService();

export default analyticsService;
