// Firebase Cloud Messaging (FCM) Push Notifications Service
import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage, isSupported } from 'firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Firebase configuration
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
};

class NotificationService {
  constructor() {
    this.app = null;
    this.messaging = null;
    this.isInitialized = false;
    this.token = null;
    this.listeners = new Map();
    this.notificationQueue = [];
    this.isSupported = false;
  }

  // Initialize Firebase and FCM
  async initialize() {
    if (this.isInitialized) return;

    try {
      // Check if FCM is supported
      this.isSupported = await isSupported();
      if (!this.isSupported) {
        console.warn('Firebase messaging is not supported in this browser');
        return;
      }

      // Initialize Firebase app
      this.app = initializeApp(firebaseConfig);
      this.messaging = getMessaging(this.app);
      
      // Set up message listener
      this.setupMessageListener();
      
      this.isInitialized = true;
      console.log('Firebase messaging initialized successfully');
    } catch (error) {
      console.error('Firebase messaging initialization error:', error);
      throw error;
    }
  }

  // Request notification permission and get FCM token
  async requestPermission() {
    if (!this.isSupported) {
      throw new Error('Push notifications are not supported in this browser');
    }

    try {
      // Request notification permission
      const permission = await Notification.requestPermission();
      
      if (permission === 'granted') {
        console.log('Notification permission granted');
        
        // Get FCM token
        const token = await getToken(this.messaging, {
          vapidKey: process.env.REACT_APP_FIREBASE_VAPID_KEY,
        });
        
        if (token) {
          this.token = token;
          await this.saveTokenToStorage(token);
          await this.sendTokenToServer(token);
          return token;
        } else {
          throw new Error('No registration token available');
        }
      } else if (permission === 'denied') {
        throw new Error('Notification permission denied');
      } else {
        throw new Error('Notification permission dismissed');
      }
    } catch (error) {
      console.error('Request permission error:', error);
      throw error;
    }
  }

  // Set up foreground message listener
  setupMessageListener() {
    if (!this.messaging) return;

    onMessage(this.messaging, (payload) => {
      console.log('Foreground message received:', payload);
      
      const { notification, data } = payload;
      
      // Create notification object
      const notificationData = {
        id: Date.now().toString(),
        title: notification?.title || 'FairFlow',
        body: notification?.body || '',
        icon: notification?.icon || '/favicon.ico',
        badge: notification?.badge,
        image: notification?.image,
        data: data || {},
        timestamp: new Date().toISOString(),
        read: false,
      };

      // Add to notification queue
      this.notificationQueue.push(notificationData);
      
      // Show browser notification if permission granted
      this.showBrowserNotification(notificationData);
      
      // Notify listeners
      this.notifyListeners('message', notificationData);
    });
  }

  // Show browser notification
  showBrowserNotification(notificationData) {
    if (Notification.permission === 'granted') {
      const notification = new Notification(notificationData.title, {
        body: notificationData.body,
        icon: notificationData.icon,
        badge: notificationData.badge,
        image: notificationData.image,
        tag: notificationData.id,
        requireInteraction: true,
        data: notificationData.data,
      });

      // Handle notification click
      notification.onclick = () => {
        window.focus();
        notification.close();
        
        // Notify listeners about click
        this.notifyListeners('click', notificationData);
      };

      // Auto close after 5 seconds
      setTimeout(() => {
        notification.close();
      }, 5000);
    }
  }

  // Send token to server
  async sendTokenToServer(token) {
    try {
      const response = await fetch('/api/notifications/register-token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify({
          token,
          platform: 'web',
          userAgent: navigator.userAgent,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to register token with server');
      }

      console.log('Token registered with server successfully');
    } catch (error) {
      console.error('Send token to server error:', error);
      // Don't throw error - token registration failure shouldn't break the app
    }
  }

  // Save token to local storage
  async saveTokenToStorage(token) {
    try {
      await AsyncStorage.setItem('fcm_token', token);
    } catch (error) {
      console.error('Save token to storage error:', error);
    }
  }

  // Get saved token from storage
  async getTokenFromStorage() {
    try {
      return await AsyncStorage.getItem('fcm_token');
    } catch (error) {
      console.error('Get token from storage error:', error);
      return null;
    }
  }

  // Subscribe to topic
  async subscribeToTopic(topic) {
    try {
      const response = await fetch('/api/notifications/subscribe-topic', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify({
          token: this.token,
          topic,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to subscribe to topic');
      }

      console.log(`Subscribed to topic: ${topic}`);
    } catch (error) {
      console.error('Subscribe to topic error:', error);
      throw error;
    }
  }

  // Unsubscribe from topic
  async unsubscribeFromTopic(topic) {
    try {
      const response = await fetch('/api/notifications/unsubscribe-topic', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify({
          token: this.token,
          topic,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to unsubscribe from topic');
      }

      console.log(`Unsubscribed from topic: ${topic}`);
    } catch (error) {
      console.error('Unsubscribe from topic error:', error);
      throw error;
    }
  }

  // Add event listener
  addEventListener(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
  }

  // Remove event listener
  removeEventListener(event, callback) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(callback);
    }
  }

  // Notify listeners
  notifyListeners(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Listener callback error:', error);
        }
      });
    }
  }

  // Get notification queue
  getNotificationQueue() {
    return [...this.notificationQueue];
  }

  // Mark notification as read
  markAsRead(notificationId) {
    const notification = this.notificationQueue.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
      this.notifyListeners('read', notification);
    }
  }

  // Clear notification queue
  clearNotificationQueue() {
    this.notificationQueue = [];
    this.notifyListeners('clear', null);
  }

  // Get unread count
  getUnreadCount() {
    return this.notificationQueue.filter(n => !n.read).length;
  }

  // Check if notifications are supported
  isNotificationSupported() {
    return this.isSupported && 'Notification' in window;
  }

  // Get current permission status
  getPermissionStatus() {
    if (!this.isNotificationSupported()) {
      return 'unsupported';
    }
    return Notification.permission;
  }

  // Get current token
  getCurrentToken() {
    return this.token;
  }

  // Cleanup
  destroy() {
    this.listeners.clear();
    this.notificationQueue = [];
    this.token = null;
    this.isInitialized = false;
  }
}

// Create singleton instance
const notificationService = new NotificationService();

export default notificationService;
