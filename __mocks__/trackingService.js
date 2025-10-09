const { v4: uuidv4 } = require('uuid');

/**
 * Mock Tracking Service
 * Provides mock implementation for package tracking functionality
 */
class MockTrackingService {
  constructor() {
    this.initialized = false;
    this.events = new Map(); // packageId -> events array
    this.packageStatuses = new Map(); // packageId -> current status
  }

  /**
   * Initialize the tracking service
   */
  initialize() {
    if (this.initialized) return;
    this.initialized = true;
  }

  /**
   * Create a new tracking event
   * @param {Object} eventData - Event data
   * @returns {Object} Created event
   */
  async createEvent(eventData) {
    try {
      const {
        packageId,
        deliveryId = null,
        driverId = null,
        eventType,
        eventCode,
        status,
        previousStatus = null,
        description,
        details = null,
        location = null,
        address = null,
        city = null,
        state = null,
        postalCode = null,
        country = null,
        eventTime = new Date(),
        scheduledTime = null,
        source = 'system',
        sourceIp = null,
        userAgent = null,
        createdBy = null,
        isException = false,
        exceptionType = null,
        exceptionReason = null,
        requiresAction = false,
        customerNotified = false,
        recipientName = null,
        deliveryNotes = null,
        signatureUrl = null,
        photos = [],
        signatureRequired = false,
        signatureObtained = false,
        weatherConditions = {},
        trafficConditions = {},
        metadata = {},
        customFields = {},
        systemData = {},
        visibleToCustomer = true,
        visibleToDriver = true,
        internalOnly = false,
        notificationLevel = 'info',
        externalEventId = null,
        externalSystem = null,
        externalData = {}
      } = eventData;

      // Validate required fields
      if (!packageId || !eventType || !eventCode || !status || !description) {
        throw new Error('Missing required fields for tracking event');
      }

      // Create the tracking event
      const event = {
        id: uuidv4(),
        package_id: packageId,
        delivery_id: deliveryId,
        driver_id: driverId,
        event_type: eventType,
        event_code: eventCode,
        status: status,
        previous_status: previousStatus,
        description: description,
        details: details,
        location: location,
        address: address,
        city: city,
        state: state,
        postal_code: postalCode,
        country: country,
        event_time: eventTime,
        scheduled_time: scheduledTime,
        on_schedule: scheduledTime ? new Date(eventTime) <= new Date(scheduledTime) : null,
        delay_minutes: scheduledTime ? Math.max(0, Math.floor((new Date(eventTime) - new Date(scheduledTime)) / 60000)) : null,
        source: source,
        source_ip: sourceIp,
        user_agent: userAgent,
        created_by: createdBy,
        is_exception: isException,
        exception_type: exceptionType,
        exception_reason: exceptionReason,
        requires_action: requiresAction,
        customer_notified: customerNotified,
        recipient_name: recipientName,
        delivery_notes: deliveryNotes,
        signature_url: signatureUrl,
        photos: JSON.stringify(photos),
        signature_required: signatureRequired,
        signature_obtained: signatureObtained,
        weather_conditions: JSON.stringify(weatherConditions),
        traffic_conditions: JSON.stringify(trafficConditions),
        metadata: JSON.stringify(metadata),
        custom_fields: JSON.stringify(customFields),
        system_data: JSON.stringify(systemData),
        visible_to_customer: visibleToCustomer,
        visible_to_driver: visibleToDriver,
        internal_only: internalOnly,
        notification_level: notificationLevel,
        external_event_id: externalEventId,
        external_system: externalSystem,
        external_data: JSON.stringify(externalData),
        created_at: new Date(),
        updated_at: new Date()
      };

      // Store the event
      if (!this.events.has(packageId)) {
        this.events.set(packageId, []);
      }
      this.events.get(packageId).push(event);

      // Update package status if this is a status change event
      if (eventType === 'status_change') {
        await this.updatePackageStatus(packageId, status, eventTime);
      }

      return event;

    } catch (error) {
      throw error;
    }
  }

  /**
   * Update package status and related timestamps
   * @param {string} packageId - Package ID
   * @param {string} status - New status
   * @param {Date} eventTime - Event timestamp
   */
  async updatePackageStatus(packageId, status, eventTime) {
    try {
      // Update in-memory status tracking
      this.packageStatuses.set(packageId, {
        status: status,
        updated_at: new Date(),
        event_time: eventTime
      });

      // Update database if available
      try {
        const db = require('./database');
        if (db && typeof db.updateTestData === 'function') {
          const updateData = { status: status, updated_at: new Date() };

          // Set specific timestamps based on status
          switch (status) {
            case 'picked_up':
              updateData.picked_up_at = eventTime;
              break;
            case 'in_transit':
              updateData.in_transit_at = eventTime;
              break;
            case 'out_for_delivery':
              updateData.out_for_delivery_at = eventTime;
              break;
            case 'delivered':
              updateData.delivered_at = eventTime;
              break;
            case 'exception':
              updateData.exception_at = eventTime;
              break;
          }

          db.updateTestData('packages', { id: packageId }, updateData);
        }
      } catch (error) {
        // Ignore database errors in mock
      }

    } catch (error) {
      throw error;
    }
  }

  /**
   * Get tracking information for a package
   * @param {string} trackingNumber - Tracking number
   * @param {boolean} includeInternal - Include internal events
   * @returns {Object} Tracking information
   */
  async getTrackingInfo(trackingNumber, includeInternal = false) {
    try {
      // Mock implementation - return basic tracking info
      return {
        package: {
          trackingNumber: trackingNumber,
          status: 'created',
          serviceType: 'standard'
        },
        events: [],
        currentDelivery: null,
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Format package information for API response
   * @param {Object} packageInfo - Raw package data
   * @returns {Object} Formatted package info
   */
  formatPackageInfo(packageInfo) {
    return {
      id: packageInfo.id,
      trackingNumber: packageInfo.tracking_number,
      status: packageInfo.status,
      serviceType: packageInfo.service_type,
      createdAt: packageInfo.created_at
    };
  }

  /**
   * Format tracking event for API response
   * @param {Object} event - Raw event data
   * @returns {Object} Formatted event
   */
  formatTrackingEvent(event) {
    return {
      id: event.id,
      eventType: event.event_type,
      eventCode: event.event_code,
      status: event.status,
      description: event.description,
      eventTime: event.event_time,
      isException: event.is_exception
    };
  }

  /**
   * Cache tracking information for real-time access
   * @param {string} packageId - Package ID
   */
  async cacheTrackingInfo(packageId) {
    // Mock implementation - no-op
    return Promise.resolve();
  }

  /**
   * Broadcast tracking update via WebSocket
   * @param {string} packageId - Package ID
   * @param {Object} event - Tracking event
   */
  async broadcastTrackingUpdate(packageId, event) {
    // Mock implementation - no-op
    return Promise.resolve();
  }
}

// Create singleton instance
const trackingService = new MockTrackingService();

module.exports = trackingService;
