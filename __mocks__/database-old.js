// Mock database module for Jest tests
// Mock data storage
const mockData = {
  chat_rooms: [],
  chat_participants: [],
  chat_messages: [],
  deliveries: [],
  packages: [],
  users: [],
  drivers: [],
  customers: [],
  eta_calculations: [],
  driver_locations: []
};

// Helper to generate mock IDs
let idCounter = 1;
const generateId = () => idCounter++;

// Create mock function that works both inside and outside Jest
const createMockFn = (impl) => {
  if (typeof jest !== 'undefined' && jest.fn) {
    return jest.fn(impl);
  }
  return impl;
};

const mockDb = createMockFn((tableName) => {
  const queryBuilder = {
    _tableName: tableName,
    _conditions: [],
    _joins: [],
    _selects: ['*'],
    _orderBy: [],
    _limitValue: null,
    _offsetValue: null,

    select: jest.fn(function(columns) {
      this._selects = Array.isArray(columns) ? columns : [columns];
      return this;
    }),

    where: jest.fn(function(column, operator, value) {
      if (arguments.length === 2) {
        value = operator;
        operator = '=';
      }
      this._conditions.push({ column, operator, value, type: 'where' });
      return this;
    }),

    whereRaw: jest.fn(function(raw, bindings) {
      this._conditions.push({ raw, bindings, type: 'whereRaw' });
      return this;
    }),

    whereIn: jest.fn(function(column, values) {
      this._conditions.push({ column, operator: 'in', value: values, type: 'whereIn' });
      return this;
    }),

    leftJoin: jest.fn(function(table, first, operator, second) {
      this._joins.push({ type: 'leftJoin', table, first, operator, second });
      return this;
    }),

    join: jest.fn(function(table, first, operator, second) {
      this._joins.push({ type: 'join', table, first, operator, second });
      return this;
    }),

    orderBy: jest.fn(function(column, direction = 'asc') {
      this._orderBy.push({ column, direction });
      return this;
    }),

    limit: jest.fn(function(count) {
      this._limitValue = count;
      return this;
    }),

    offset: jest.fn(function(count) {
      this._offsetValue = count;
      return this;
    }),

    first: jest.fn(function() {
      // Return first matching record or null
      const data = mockData[this._tableName] || [];
      const filtered = this._applyConditions(data);
      return Promise.resolve(filtered[0] || null);
    }),

    insert: jest.fn(function(data) {
      const table = mockData[this._tableName] || [];
      const record = { ...data, id: generateId() };
      table.push(record);
      mockData[this._tableName] = table;
      return Promise.resolve([record.id]);
    }),

    update: jest.fn(function(data) {
      const table = mockData[this._tableName] || [];
      let updated = 0;
      table.forEach(record => {
        if (this._matchesConditions(record)) {
          Object.assign(record, data);
          updated++;
        }
      });
      return Promise.resolve(updated);
    }),

    delete: jest.fn(function() {
      const table = mockData[this._tableName] || [];
      const filtered = table.filter(record => !this._matchesConditions(record));
      const deleted = table.length - filtered.length;
      mockData[this._tableName] = filtered;
      return Promise.resolve(deleted);
    }),

    del: jest.fn(function() {
      return this.delete();
    }),

    count: jest.fn(function() {
      const data = mockData[this._tableName] || [];
      const filtered = this._applyConditions(data);
      return Promise.resolve([{ count: filtered.length }]);
    }),

    raw: jest.fn(function() {
      return Promise.resolve([]);
    }),

    transaction: jest.fn(function(callback) {
      return callback(mockDb);
    }),

    then: jest.fn(function(callback) {
      const data = mockData[this._tableName] || [];
      const result = this._applyAllConditions(data);
      return Promise.resolve(callback ? callback(result) : result);
    }),

    // Helper methods
    _applyConditions: function(data) {
      return data.filter(record => this._matchesConditions(record));
    },

    _applyAllConditions: function(data) {
      // Apply WHERE conditions
      let result = this._applyConditions(data);

      // Apply ORDER BY
      if (this._orderBy.length > 0) {
        result = result.sort((a, b) => {
          for (const order of this._orderBy) {
            const aVal = a[order.column];
            const bVal = b[order.column];
            if (aVal < bVal) return order.direction === 'asc' ? -1 : 1;
            if (aVal > bVal) return order.direction === 'asc' ? 1 : -1;
          }
          return 0;
        });
      }

      // Apply OFFSET
      if (this._offsetValue !== null) {
        result = result.slice(this._offsetValue);
      }

      // Apply LIMIT
      if (this._limitValue !== null) {
        result = result.slice(0, this._limitValue);
      }

      return result;
    },

    _matchesConditions: function(record) {
      return this._conditions.every(condition => {
        if (condition.type === 'whereRaw') {
          // For whereRaw, just return true for now (simplified)
          return true;
        }
        const value = record[condition.column];
        switch (condition.operator) {
          case '=': return value === condition.value;
          case '!=': return value !== condition.value;
          case '>': return value > condition.value;
          case '<': return value < condition.value;
          case '>=': return value >= condition.value;
          case '<=': return value <= condition.value;
          case 'like': return String(value).includes(condition.value.replace(/%/g, ''));
          case 'in': return Array.isArray(condition.value) && condition.value.includes(value);
          default: return value === condition.value;
        }
      });
    }
  };

  // Make all methods return the query builder for chaining
  Object.keys(queryBuilder).forEach(key => {
    if (typeof queryBuilder[key] === 'function' && !key.startsWith('_')) {
      const originalMethod = queryBuilder[key];
      queryBuilder[key] = jest.fn(function(...args) {
        const result = originalMethod.apply(this, args);
        return result === undefined ? this : result;
      });
    }
  });

  return queryBuilder;
});

// Helper methods for tests
mockDb.clearAllTables = () => {
  Object.keys(mockData).forEach(table => {
    mockData[table] = [];
  });
  idCounter = 1;
};

mockDb.addTestData = (tableName, data) => {
  if (!mockData[tableName]) {
    mockData[tableName] = [];
  }
  const record = { ...data, id: data.id || generateId() };
  mockData[tableName].push(record);
  return record;
};

mockDb.getTestData = (tableName) => {
  return mockData[tableName] || [];
};

mockDb.findTestData = (tableName, conditions) => {
  const table = mockData[tableName] || [];
  return table.find(record => {
    return Object.keys(conditions).every(key => record[key] === conditions[key]);
  });
};

// Mock additional database functions
mockDb.testConnection = jest.fn().mockResolvedValue(true);

// Set up global mock database for tests
global.mockDb = mockDb;

// Export the database instance directly (this is how the services import it)
module.exports = mockDb;
