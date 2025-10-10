/**
 * Real-time Notification Service for Pony-Xpress Logistics
 * Handles SMS, Email, and Push notifications for delivery updates
 */

import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiService } from "./ApiService";

export interface NotificationData {
  title: string;
  body: string;
  data?: Record<string, any>;
  sound?: boolean;
  priority?: "default" | "high" | "max";
  categoryId?: string;
}

export interface SMSNotification {
  to: string;
  message: string;
  packageId?: string;
  type: "delivery_update" | "eta_update" | "delivery_attempt" | "delivered";
}

export interface EmailNotification {
  to: string;
  subject: string;
  htmlContent: string;
  textContent?: string;
  packageId?: string;
  type: "delivery_confirmation" | "delivery_update" | "delivery_receipt";
}

export interface PushNotificationPayload {
  title: string;
  body: string;
  data?: Record<string, any>;
  sound?: string;
  badge?: number;
}

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

class NotificationService {
  private expoPushToken: string | null = null;
  private notificationListeners: ((
    notification: Notifications.Notification,
  ) => void)[] = [];
  private responseListeners: ((
    response: Notifications.NotificationResponse,
  ) => void)[] = [];

  constructor() {
    // Delay initialization to allow simulator mode to be set up first
    setTimeout(() => {
      this.initializeNotifications();
    }, 1000);
  }

  private async initializeNotifications() {
    try {
      // 🎭 SIMULATOR MODE: Check if we should skip notification initialization
      try {
        const SimulatorModeService = require('./SimulatorModeService').default;
        const simulator = SimulatorModeService.getInstance();
        const state = simulator.getState();

        if (state.isActive && state.config.SIMULATOR_MODE) {
          console.log('🔔 [MOCK-NOTIFICATION] Skipping notification initialization - simulator mode active');
          console.log('✅ [MOCK-NOTIFICATION] Mock notification service initialized');
          return;
        }
      } catch (simulatorError) {
        // If simulator check fails, continue with real initialization
        console.log('⚠️ [NOTIFICATION] Simulator check failed, initializing real notifications');
      }

      // Register for push notifications
      await this.registerForPushNotifications();

      // Set up notification listeners
      this.setupNotificationListeners();

      // Configure notification categories
      await this.setupNotificationCategories();
    } catch (error) {
      console.error("Error initializing notifications:", error);
    }
  }

  // Push Notification Setup
  private async registerForPushNotifications(): Promise<string | null> {
    try {
      if (!Device.isDevice) {
        console.warn("Push notifications only work on physical devices");
        return null;
      }

      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== "granted") {
        console.warn("Push notification permission not granted");
        return null;
      }

      // Get the Expo push token
      const projectId =
        Constants.expoConfig?.extra?.eas?.projectId ??
        Constants.easConfig?.projectId;

      if (!projectId) {
        console.error("Project ID not found for push notifications");
        return null;
      }

      const token = await Notifications.getExpoPushTokenAsync({ projectId });
      this.expoPushToken = token.data;

      // Store token locally
      await AsyncStorage.setItem("expo_push_token", this.expoPushToken);

      // Send token to backend
      await this.registerTokenWithBackend(this.expoPushToken);

      console.log("✅ Push notification token registered:", this.expoPushToken);
      return this.expoPushToken;
    } catch (error) {
      console.error("Error registering for push notifications:", error);
      return null;
    }
  }

  private async registerTokenWithBackend(token: string) {
    try {
      // 🎭 SIMULATOR MODE: Check if we should skip real API call
      try {
        const SimulatorModeService = require('./SimulatorModeService').default;
        const simulator = SimulatorModeService.getInstance();
        const state = simulator.getState();

        if (state.isActive && state.config.SIMULATOR_MODE) {
          console.log('🔔 [MOCK-NOTIFICATION] Skipping real notification registration - simulator mode active');
          console.log('✅ [MOCK-NOTIFICATION] Mock notification token registered successfully');
          return;
        }
      } catch (simulatorError) {
        // If simulator check fails, continue with real API call
        console.log('⚠️ [NOTIFICATION] Simulator check failed, using real API');
      }

      await apiService.request("POST", "/notifications/register-token", {
        token,
        platform: Platform.OS,
        deviceId: Constants.deviceId,
      });
    } catch (error) {
      // Check if we're in simulator mode and suppress the error
      try {
        const SimulatorModeService = require('./SimulatorModeService').default;
        const simulator = SimulatorModeService.getInstance();
        const state = simulator.getState();

        if (state.isActive && state.config.SIMULATOR_MODE) {
          console.log('🔔 [MOCK-NOTIFICATION] Suppressing notification registration error in simulator mode');
          return;
        }
      } catch (simulatorError) {
        // If simulator check fails, log the original error
      }

      // Only log error if it's not a network error (which is expected when backend is down)
      if (!error.message?.includes('Network error')) {
        console.error("Error registering token with backend:", error);
      } else {
        console.log('🔔 [NOTIFICATION] Network error during token registration (expected when backend is down)');
      }
    }
  }

  private setupNotificationListeners() {
    // Listen for notifications received while app is foregrounded
    const notificationListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log("📱 Notification received:", notification);
        this.notifyNotificationListeners(notification);
      },
    );

    // Listen for user interactions with notifications
    const responseListener =
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log("👆 Notification response:", response);
        this.notifyResponseListeners(response);
        this.handleNotificationResponse(response);
      });

    return () => {
      notificationListener?.remove();
      responseListener?.remove();
    };
  }

  private async setupNotificationCategories() {
    try {
      await Notifications.setNotificationCategoryAsync("delivery", [
        {
          identifier: "view_details",
          buttonTitle: "View Details",
          options: { opensAppToForeground: true },
        },
        {
          identifier: "track_package",
          buttonTitle: "Track Package",
          options: { opensAppToForeground: true },
        },
      ]);

      await Notifications.setNotificationCategoryAsync("delivery_attempt", [
        {
          identifier: "reschedule",
          buttonTitle: "Reschedule",
          options: { opensAppToForeground: true },
        },
        {
          identifier: "contact_customer",
          buttonTitle: "Contact Customer",
          options: { opensAppToForeground: true },
        },
      ]);
    } catch (error) {
      console.error("Error setting up notification categories:", error);
    }
  }

  // Local Push Notifications
  async sendLocalNotification(
    notification: NotificationData,
  ): Promise<string | null> {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: notification.title,
          body: notification.body,
          data: notification.data || {},
          sound: notification.sound !== false,
          priority:
            notification.priority === "high"
              ? Notifications.AndroidNotificationPriority.HIGH
              : Notifications.AndroidNotificationPriority.DEFAULT,
          categoryIdentifier: notification.categoryId,
        },
        trigger: null, // Send immediately
      });

      console.log("📱 Local notification sent:", notificationId);
      return notificationId;
    } catch (error) {
      console.error("Error sending local notification:", error);
      return null;
    }
  }

  // SMS Notifications
  async sendSMSNotification(sms: SMSNotification): Promise<boolean> {
    try {
      const response = await apiService.request("POST", "/notifications/sms", {
        to: sms.to,
        message: sms.message,
        packageId: sms.packageId,
        type: sms.type,
      });

      console.log("📱 SMS notification sent:", response);
      return true;
    } catch (error) {
      console.error("Error sending SMS notification:", error);
      return false;
    }
  }

  // Email Notifications
  async sendEmailNotification(email: EmailNotification): Promise<boolean> {
    try {
      const response = await apiService.request(
        "POST",
        "/notifications/email",
        {
          to: email.to,
          subject: email.subject,
          htmlContent: email.htmlContent,
          textContent: email.textContent,
          packageId: email.packageId,
          type: email.type,
        },
      );

      console.log("📧 Email notification sent:", response);
      return true;
    } catch (error) {
      console.error("Error sending email notification:", error);
      return false;
    }
  }

  // Push Notifications via Backend
  async sendPushNotification(
    payload: PushNotificationPayload,
    userIds?: string[],
  ): Promise<boolean> {
    try {
      const response = await apiService.request("POST", "/notifications/push", {
        ...payload,
        userIds,
      });

      console.log("🔔 Push notification sent via backend:", response);
      return true;
    } catch (error) {
      console.error("Error sending push notification via backend:", error);
      return false;
    }
  }

  // Delivery-specific notification helpers
  async notifyDeliveryUpdate(
    packageId: string,
    status: string,
    customerPhone?: string,
    customerEmail?: string,
  ) {
    const packageData = await this.getPackageData(packageId);
    if (!packageData) return;

    const title = `Package ${packageData.trackingNumber} Update`;
    const body = `Your package is now ${status.toLowerCase().replace("_", " ")}`;

    // Send local notification
    await this.sendLocalNotification({
      title,
      body,
      data: { packageId, status },
      categoryId: "delivery",
    });

    // Send SMS if customer phone provided
    if (customerPhone) {
      await this.sendSMSNotification({
        to: customerPhone,
        message: `${title}: ${body}. Track at ponyxpress.com/track/${packageData.trackingNumber}`,
        packageId,
        type: "delivery_update",
      });
    }

    // Send email if customer email provided
    if (customerEmail) {
      await this.sendEmailNotification({
        to: customerEmail,
        subject: title,
        htmlContent: this.generateDeliveryEmailHTML(packageData, status),
        packageId,
        type: "delivery_update",
      });
    }
  }

  async notifyETAUpdate(
    packageId: string,
    newETA: Date,
    customerPhone?: string,
  ) {
    const packageData = await this.getPackageData(packageId);
    if (!packageData) return;

    const title = `Delivery ETA Updated`;
    const body = `Your package ${packageData.trackingNumber} will arrive at ${newETA.toLocaleTimeString()}`;

    // Send local notification
    await this.sendLocalNotification({
      title,
      body,
      data: { packageId, eta: newETA.toISOString() },
      categoryId: "delivery",
    });

    // Send SMS if customer phone provided
    if (customerPhone) {
      await this.sendSMSNotification({
        to: customerPhone,
        message: body,
        packageId,
        type: "eta_update",
      });
    }
  }

  async notifyDeliveryAttempt(
    packageId: string,
    reason: string,
    customerPhone?: string,
  ) {
    const packageData = await this.getPackageData(packageId);
    if (!packageData) return;

    const title = `Delivery Attempt Failed`;
    const body = `Unable to deliver ${packageData.trackingNumber}: ${reason}`;

    // Send local notification
    await this.sendLocalNotification({
      title,
      body,
      data: { packageId, reason },
      categoryId: "delivery_attempt",
      priority: "high",
    });

    // Send SMS if customer phone provided
    if (customerPhone) {
      await this.sendSMSNotification({
        to: customerPhone,
        message: `${body}. We'll attempt redelivery tomorrow or you can reschedule at ponyxpress.com`,
        packageId,
        type: "delivery_attempt",
      });
    }
  }

  // Utility methods
  private async getPackageData(packageId: string) {
    try {
      const response = await apiService.getPackage(packageId);
      return response;
    } catch (error) {
      console.error("Error fetching package data:", error);
      return null;
    }
  }

  private generateDeliveryEmailHTML(packageData: any, status: string): string {
    return `
      <html>
        <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #003F87; color: white; padding: 20px; text-align: center;">
            <h1>Pony-Xpress Logistics</h1>
          </div>
          <div style="padding: 20px;">
            <h2>Package Update</h2>
            <p>Your package <strong>${packageData.trackingNumber}</strong> status has been updated.</p>
            <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <p><strong>Status:</strong> ${status.replace("_", " ").toUpperCase()}</p>
              <p><strong>Recipient:</strong> ${packageData.recipientName}</p>
              <p><strong>Address:</strong> ${packageData.address}</p>
            </div>
            <p>Track your package at: <a href="https://ponyxpress.com/track/${packageData.trackingNumber}">ponyxpress.com/track/${packageData.trackingNumber}</a></p>
          </div>
        </body>
      </html>
    `;
  }

  private handleNotificationResponse(
    response: Notifications.NotificationResponse,
  ) {
    const { actionIdentifier, notification } = response;
    const { data } = notification.request.content;

    switch (actionIdentifier) {
      case "view_details":
        // Navigate to package details
        console.log("Navigate to package details:", data.packageId);
        break;
      case "track_package":
        // Navigate to tracking screen
        console.log("Navigate to tracking screen:", data.packageId);
        break;
      case "reschedule":
        // Navigate to reschedule screen
        console.log("Navigate to reschedule screen:", data.packageId);
        break;
      case "contact_customer":
        // Open contact options
        console.log("Open contact options:", data.packageId);
        break;
    }
  }

  // Event listeners
  onNotificationReceived(
    callback: (notification: Notifications.Notification) => void,
  ) {
    this.notificationListeners.push(callback);
    return () => {
      this.notificationListeners = this.notificationListeners.filter(
        (cb) => cb !== callback,
      );
    };
  }

  onNotificationResponse(
    callback: (response: Notifications.NotificationResponse) => void,
  ) {
    this.responseListeners.push(callback);
    return () => {
      this.responseListeners = this.responseListeners.filter(
        (cb) => cb !== callback,
      );
    };
  }

  private notifyNotificationListeners(
    notification: Notifications.Notification,
  ) {
    this.notificationListeners.forEach((callback) => {
      try {
        callback(notification);
      } catch (error) {
        console.error("Error in notification listener:", error);
      }
    });
  }

  private notifyResponseListeners(
    response: Notifications.NotificationResponse,
  ) {
    this.responseListeners.forEach((callback) => {
      try {
        callback(response);
      } catch (error) {
        console.error("Error in response listener:", error);
      }
    });
  }

  // Getters
  getPushToken(): string | null {
    return this.expoPushToken;
  }

  // Cleanup
  destroy() {
    this.notificationListeners = [];
    this.responseListeners = [];
  }
}

// Export singleton instance
export const notificationService = new NotificationService();
export default notificationService;
