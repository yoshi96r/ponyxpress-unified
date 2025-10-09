class WebSocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
  }
  
  connect() {
    console.log('WebSocket service initialized');
    this.isConnected = true;
  }
  
  disconnect() {
    this.isConnected = false;
  }
}

export default new WebSocketService();
