// Mock for socket.io to avoid initialization errors in tests

// Create mock function that works both inside and outside Jest
const createMockFn = (impl) => {
  if (typeof jest !== 'undefined' && jest.fn) {
    return jest.fn(impl);
  }
  return impl;
};

// Mock Socket.IO Server
class MockServer {
  constructor(server, options = {}) {
    this.server = server;
    this.options = options;
    this.sockets = new Map();
    this.rooms = new Map();
    
    // Mock methods
    this.on = createMockFn((event, callback) => {
      return this;
    });
    
    this.emit = createMockFn((event, ...args) => {
      return this;
    });
    
    this.to = createMockFn((room) => {
      return this;
    });
    
    this.in = createMockFn((room) => {
      return this;
    });
    
    this.use = createMockFn((middleware) => {
      return this;
    });
    
    this.close = createMockFn((callback) => {
      if (callback) callback();
      return this;
    });
    
    this.listen = createMockFn((port, callback) => {
      if (callback) callback();
      return this;
    });
    
    this.attach = createMockFn((server) => {
      return this;
    });
    
    this.bind = createMockFn((engine) => {
      return this;
    });
    
    this.onconnection = createMockFn((socket) => {
      return this;
    });
    
    // Mock engine property
    this.engine = {
      generateId: createMockFn(() => 'mock-socket-id'),
      on: createMockFn(() => {}),
      emit: createMockFn(() => {}),
      close: createMockFn(() => {})
    };
    
    // Mock sockets namespace
    this.sockets = {
      on: this.on,
      emit: this.emit,
      to: this.to,
      in: this.in,
      use: this.use,
      adapter: {
        rooms: new Map(),
        sids: new Map()
      }
    };
  }
}

// Mock Socket class
class MockSocket {
  constructor(id = 'mock-socket-id') {
    this.id = id;
    this.connected = true;
    this.rooms = new Set();
    
    this.on = createMockFn((event, callback) => {
      return this;
    });
    
    this.emit = createMockFn((event, ...args) => {
      return this;
    });
    
    this.join = createMockFn((room) => {
      this.rooms.add(room);
      return this;
    });
    
    this.leave = createMockFn((room) => {
      this.rooms.delete(room);
      return this;
    });
    
    this.disconnect = createMockFn((close) => {
      this.connected = false;
      return this;
    });
    
    this.to = createMockFn((room) => {
      return this;
    });
    
    this.in = createMockFn((room) => {
      return this;
    });
  }
}

// Export the mock classes
module.exports = {
  Server: MockServer,
  Socket: MockSocket
};
