import { io } from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';

// WebSocket Configuration
const WS_BASE_URL = process.env.NODE_ENV === 'production'
  ? 'https://fairflow-backend-production.railway.app' // Update with actual Railway URL after deployment
  : 'http://localhost:3003'; // Updated to use production-ready backend port

class WebSocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000; // Start with 1 second
    this.listeners = new Map();
    this.userRooms = new Set();
  }

  // Initialize WebSocket connection
  async connect() {
    if (this.socket && this.isConnected) {
      return;
    }

    try {
      // Get auth token for authenticated connection
      const token = await AsyncStorage.getItem('authToken');
      
      const socketOptions = {
        transports: ['websocket', 'polling'],
        timeout: 10000,
        forceNew: true
      };

      // Add auth token if available
      if (token) {
        socketOptions.auth = {
          token: token
        };
      }

      this.socket = io(WS_BASE_URL, socketOptions);

      this.setupEventHandlers();
      
      console.log('WebSocket connecting to:', WS_BASE_URL);
    } catch (error) {
      console.error('WebSocket connection failed:', error);
      this.scheduleReconnect();
    }
  }

  // Setup socket event handlers
  setupEventHandlers() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('WebSocket connected');
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.reconnectDelay = 1000;
      
      // Rejoin rooms after reconnection
      this.rejoinRooms();
      
      // Notify listeners
      this.emit('connected');
    });

    this.socket.on('disconnect', (reason) => {
      console.log('WebSocket disconnected:', reason);
      this.isConnected = false;
      
      // Notify listeners
      this.emit('disconnected', reason);
      
      // Auto-reconnect unless manually disconnected
      if (reason !== 'io client disconnect') {
        this.scheduleReconnect();
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
      this.isConnected = false;
      this.scheduleReconnect();
    });

    // Package tracking events
    this.socket.on('tracking_update', (data) => {
      console.log('Tracking update received:', data);
      this.emit('tracking_update', data);
    });

    this.socket.on('location_update', (data) => {
      console.log('Location update received:', data);
      this.emit('location_update', data);
    });

    this.socket.on('delivery_update', (data) => {
      console.log('Delivery update received:', data);
      this.emit('delivery_update', data);
    });

    // Driver events
    this.socket.on('driver_assigned', (data) => {
      console.log('Driver assigned:', data);
      this.emit('driver_assigned', data);
    });

    this.socket.on('route_updated', (data) => {
      console.log('Route updated:', data);
      this.emit('route_updated', data);
    });

    // System events
    this.socket.on('notification', (data) => {
      console.log('Notification received:', data);
      this.emit('notification', data);
    });

    this.socket.on('error', (error) => {
      console.error('WebSocket error:', error);
      this.emit('error', error);
    });
  }

  // Schedule reconnection with exponential backoff
  scheduleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached');
      this.emit('max_reconnect_attempts_reached');
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
    
    console.log(`Scheduling reconnection attempt ${this.reconnectAttempts} in ${delay}ms`);
    
    setTimeout(() => {
      if (!this.isConnected) {
        this.connect();
      }
    }, delay);
  }

  // Rejoin rooms after reconnection
  rejoinRooms() {
    this.userRooms.forEach(room => {
      this.joinRoom(room);
    });
  }

  // Join a room for targeted updates
  joinRoom(room) {
    if (!this.socket || !this.isConnected) {
      console.warn('Cannot join room: WebSocket not connected');
      return;
    }

    this.socket.emit('join_room', room);
    this.userRooms.add(room);
    console.log('Joined room:', room);
  }

  // Leave a room
  leaveRoom(room) {
    if (!this.socket || !this.isConnected) {
      console.warn('Cannot leave room: WebSocket not connected');
      return;
    }

    this.socket.emit('leave_room', room);
    this.userRooms.delete(room);
    console.log('Left room:', room);
  }

  // Subscribe to package tracking updates
  subscribeToPackage(trackingNumber) {
    this.joinRoom(`package_${trackingNumber}`);
  }

  // Unsubscribe from package tracking updates
  unsubscribeFromPackage(trackingNumber) {
    this.leaveRoom(`package_${trackingNumber}`);
  }

  // Subscribe to user-specific updates
  subscribeToUser(userId) {
    this.joinRoom(`user_${userId}`);
  }

  // Subscribe to customer-specific updates
  subscribeToCustomer(customerId) {
    this.joinRoom(`customer_${customerId}`);
  }

  // Subscribe to driver-specific updates
  subscribeToDriver(driverId) {
    this.joinRoom(`driver_${driverId}`);
  }

  // Send location update (for drivers)
  sendLocationUpdate(locationData) {
    if (!this.socket || !this.isConnected) {
      console.warn('Cannot send location update: WebSocket not connected');
      return;
    }

    this.socket.emit('location_update', locationData);
  }

  // Send delivery status update
  sendDeliveryUpdate(deliveryData) {
    if (!this.socket || !this.isConnected) {
      console.warn('Cannot send delivery update: WebSocket not connected');
      return;
    }

    this.socket.emit('delivery_update', deliveryData);
  }

  // Add event listener
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
  }

  // Remove event listener
  off(event, callback) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(callback);
    }
  }

  // Emit event to listeners
  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Error in WebSocket event listener:', error);
        }
      });
    }
  }

  // Disconnect WebSocket
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.isConnected = false;
    this.userRooms.clear();
    this.listeners.clear();
    console.log('WebSocket disconnected manually');
  }

  // Get connection status
  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      rooms: Array.from(this.userRooms)
    };
  }

  // Update authentication token
  async updateAuthToken() {
    const token = await AsyncStorage.getItem('authToken');
    if (this.socket && token) {
      this.socket.auth = { token };
      // Reconnect with new token
      this.disconnect();
      this.connect();
    }
  }
}

// Create and export a singleton instance
const websocketService = new WebSocketService();

export default websocketService;
