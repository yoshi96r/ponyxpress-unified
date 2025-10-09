// Mock Redis configuration for Jest tests

// Create mock function that works both inside and outside Jest
const createMockFn = (impl) => {
  if (typeof jest !== 'undefined' && jest.fn) {
    return jest.fn(impl);
  }
  return impl;
};

// Mock Redis client
const mockRedisClient = {
  get: createMockFn(async (key) => null),
  set: createMockFn(async (key, value, options) => 'OK'),
  del: createMockFn(async (key) => 1),
  exists: createMockFn(async (key) => 0),
  expire: createMockFn(async (key, seconds) => 1),
  ttl: createMockFn(async (key) => -1),
  keys: createMockFn(async (pattern) => []),
  flushall: createMockFn(async () => 'OK'),
  quit: createMockFn(async () => 'OK'),
  disconnect: createMockFn(() => {}),
  on: createMockFn((event, callback) => {}),
  off: createMockFn((event, callback) => {}),
  ping: createMockFn(async () => 'PONG'),
  isReady: true,
  status: 'ready'
};

// Mock testConnection function
const testConnection = createMockFn(async () => {
  return Promise.resolve();
});

// Mock cache object
const cache = {
  testConnection,
  client: mockRedisClient,
  get: mockRedisClient.get,
  set: mockRedisClient.set,
  del: mockRedisClient.del,
  exists: mockRedisClient.exists,
  expire: mockRedisClient.expire,
  ttl: mockRedisClient.ttl,
  keys: mockRedisClient.keys,
  flushall: mockRedisClient.flushall
};

// Export the cache object (this is how the server imports it)
module.exports = {
  cache,
  testConnection
};
