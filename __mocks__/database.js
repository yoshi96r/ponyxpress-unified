// Mock database module that works both inside and outside Jest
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

// Helper to generate mock UUID-style IDs
const generateId = () => {
  // Generate a UUID-like string for consistency with real database
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

// Create mock function that works both inside and outside Jest
const createMockFn = (impl) => {
  if (typeof jest !== 'undefined' && jest.fn) {
    return jest.fn(impl);
  }
  return impl;
};

const mockDb = function(tableName) {
  // Ensure table exists
  if (!mockData[tableName]) {
    mockData[tableName] = [];
  }

  const queryBuilder = {
    _tableName: tableName,
    _conditions: [],
    _joins: [],
    _selects: ['*'],
    _orderBy: [],
    _limitValue: null,
    _offsetValue: null,
    _groupBy: [],
    _having: [],
    _distinct: null,
    _unions: [],

    select: function(columns) {
      this._selects = Array.isArray(columns) ? columns : [columns];
      return this;
    },

    where: function(column, operator, value) {
      if (arguments.length === 2) {
        value = operator;
        operator = '=';
      }
      this._conditions.push({ column, operator, value, type: 'where' });
      return this;
    },

    orWhere: function(column, operator, value) {
      if (arguments.length === 2) {
        value = operator;
        operator = '=';
      }
      this._conditions.push({ column, operator, value, type: 'orWhere' });
      return this;
    },

    whereNull: function(column) {
      this._conditions.push({ column, operator: 'is', value: null, type: 'where' });
      return this;
    },

    whereNotNull: function(column) {
      this._conditions.push({ column, operator: 'is not', value: null, type: 'where' });
      return this;
    },

    orWhereNull: function(column) {
      this._conditions.push({ column, operator: 'is', value: null, type: 'orWhere' });
      return this;
    },

    orWhereNotNull: function(column) {
      this._conditions.push({ column, operator: 'is not', value: null, type: 'orWhere' });
      return this;
    },

    whereIn: function(column, values) {
      this._conditions.push({ column, operator: 'in', value: values, type: 'where' });
      return this;
    },

    whereNotIn: function(column, values) {
      this._conditions.push({ column, operator: 'not in', value: values, type: 'where' });
      return this;
    },

    orWhereIn: function(column, values) {
      this._conditions.push({ column, operator: 'in', value: values, type: 'orWhere' });
      return this;
    },

    orWhereNotIn: function(column, values) {
      this._conditions.push({ column, operator: 'not in', value: values, type: 'orWhere' });
      return this;
    },

    whereBetween: function(column, values) {
      if (Array.isArray(values) && values.length === 2) {
        this._conditions.push({ column, operator: 'between', value: values, type: 'where' });
      }
      return this;
    },

    whereNotBetween: function(column, values) {
      if (Array.isArray(values) && values.length === 2) {
        this._conditions.push({ column, operator: 'not between', value: values, type: 'where' });
      }
      return this;
    },

    orWhereBetween: function(column, values) {
      if (Array.isArray(values) && values.length === 2) {
        this._conditions.push({ column, operator: 'between', value: values, type: 'orWhere' });
      }
      return this;
    },

    orWhereNotBetween: function(column, values) {
      if (Array.isArray(values) && values.length === 2) {
        this._conditions.push({ column, operator: 'not between', value: values, type: 'orWhere' });
      }
      return this;
    },

    groupBy: function(column) {
      if (!this._groupBy) this._groupBy = [];
      this._groupBy.push(column);
      return this;
    },

    having: function(column, operator, value) {
      if (arguments.length === 2) {
        value = operator;
        operator = '=';
      }
      if (!this._having) this._having = [];
      this._having.push({ column, operator, value });
      return this;
    },

    distinct: function(columns) {
      this._distinct = Array.isArray(columns) ? columns : [columns || '*'];
      return this;
    },

    union: function(query) {
      if (!this._unions) this._unions = [];
      this._unions.push(query);
      return this;
    },

    unionAll: function(query) {
      if (!this._unions) this._unions = [];
      this._unions.push({ query, all: true });
      return this;
    },

    raw: function(sql, bindings) {
      // Handle raw SQL queries (simplified)
      return {
        then: (callback) => {
          // For now, return empty result for raw queries
          const result = [];
          return Promise.resolve(callback ? callback(result) : result);
        }
      };
    },

    whereExists: function(subquery) {
      // Simplified EXISTS handling - assume true for now
      this._conditions.push({ type: 'whereExists', subquery, result: true });
      return this;
    },

    whereNotExists: function(subquery) {
      // Simplified NOT EXISTS handling - assume false for now
      this._conditions.push({ type: 'whereNotExists', subquery, result: false });
      return this;
    },

    whereRaw: function(raw, bindings) {
      this._conditions.push({ raw, bindings, type: 'whereRaw' });
      return this;
    },

    whereIn: function(column, values) {
      this._conditions.push({ column, operator: 'in', value: values, type: 'whereIn' });
      return this;
    },

    leftJoin: function(table, first, operator, second) {
      // Handle both 3-parameter and 4-parameter forms
      if (arguments.length === 3) {
        // 3-parameter form: leftJoin(table, column1, column2)
        second = operator;
        operator = '=';
      }
      this._joins.push({ type: 'leftJoin', table, first, operator, second });
      return this;
    },

    join: function(table, first, operator, second) {
      // Handle both 3-parameter and 4-parameter forms
      if (arguments.length === 3) {
        // 3-parameter form: join(table, column1, column2)
        second = operator;
        operator = '=';
      }
      this._joins.push({ type: 'join', table, first, operator, second });
      return this;
    },

    orderBy: function(column, direction = 'asc') {
      this._orderBy.push({ column, direction });
      return this;
    },

    limit: function(count) {
      this._limitValue = count;
      return this;
    },

    offset: function(count) {
      this._offsetValue = count;
      return this;
    },

    first: function() {
      // Return first matching record or null
      const data = mockData[this._tableName] || [];
      const result = this._applyAllConditions(data);
      return Promise.resolve(result[0] || null);
    },

    insert: function(data) {
      const table = mockData[this._tableName] || [];
      // Only generate ID if not provided
      const record = { ...data };
      if (!record.id) {
        record.id = generateId();
      }

      // Ensure unique timestamps for chat messages to fix ordering
      if (this._tableName === 'chat_messages' && record.created_at) {
        // Add a small increment to ensure unique timestamps
        const existingMessages = table.filter(r => r.created_at);
        if (existingMessages.length > 0) {
          const lastTimestamp = Math.max(...existingMessages.map(r => new Date(r.created_at).getTime()));
          const currentTimestamp = new Date(record.created_at).getTime();
          if (currentTimestamp <= lastTimestamp) {
            record.created_at = new Date(lastTimestamp + 1);
          }
        }
      }

      table.push(record);
      mockData[this._tableName] = table;
      return Promise.resolve([record.id]);
    },

    update: function(data) {
      const table = mockData[this._tableName] || [];
      let updated = 0;
      table.forEach(record => {
        if (this._matchesConditions(record)) {
          // Preserve original values for comparison
          const originalRecord = { ...record };
          Object.assign(record, data);

          // Handle timestamp updates
          if (data.updated_at && !originalRecord.updated_at) {
            record.updated_at = data.updated_at;
          }

          // Handle special JSON field updates
          if (data.read_by && typeof data.read_by === 'string') {
            try {
              // Validate JSON format
              JSON.parse(data.read_by);
              record.read_by = data.read_by;
            } catch (e) {
              // If invalid JSON, keep original or set to null
              record.read_by = originalRecord.read_by || null;
            }
          }

          updated++;
        }
      });
      return Promise.resolve(updated);
    },

    delete: function() {
      const table = mockData[this._tableName] || [];
      const filtered = table.filter(record => !this._matchesConditions(record));
      const deleted = table.length - filtered.length;
      mockData[this._tableName] = filtered;
      return Promise.resolve(deleted);
    },

    del: function() {
      // Alias for delete method (Knex uses both)
      return this.delete();
    },

    count: function(column = '*') {
      const data = mockData[this._tableName] || [];
      const filtered = this._applyAllConditions(data); // Use _applyAllConditions to include joins



      // Handle column aliases like 'chat_messages.id as count'
      const columnName = column.includes(' as ') ? column.split(' as ')[1] : 'count';

      // Handle distinct counts
      let count = filtered.length;
      if (column !== '*' && !column.includes(' as ')) {
        // Count non-null values for specific column
        const columnKey = column.includes('.') ? column.split('.')[1] : column;
        count = filtered.filter(record => {
          const value = record[columnKey] || record[column];
          return value !== null && value !== undefined;
        }).length;
      }

      const countResult = [{ [columnName]: count }];

      // Return a chainable object that supports .first()
      return {
        first: () => Promise.resolve(countResult[0] || { [columnName]: 0 }),
        then: (callback) => Promise.resolve(callback ? callback(countResult) : countResult)
      };
    },

    sum: function(column) {
      const data = mockData[this._tableName] || [];
      const filtered = this._applyAllConditions(data);

      const columnKey = column.includes('.') ? column.split('.')[1] : column;
      const sum = filtered.reduce((total, record) => {
        const value = record[columnKey] || record[column];
        return total + (Number(value) || 0);
      }, 0);

      return Promise.resolve([{ sum }]);
    },

    avg: function(column) {
      const data = mockData[this._tableName] || [];
      const filtered = this._applyAllConditions(data);

      if (filtered.length === 0) {
        return Promise.resolve([{ avg: 0 }]);
      }

      const columnKey = column.includes('.') ? column.split('.')[1] : column;
      const sum = filtered.reduce((total, record) => {
        const value = record[columnKey] || record[column];
        return total + (Number(value) || 0);
      }, 0);

      const avg = sum / filtered.length;
      return Promise.resolve([{ avg }]);
    },

    max: function(column) {
      const data = mockData[this._tableName] || [];
      const filtered = this._applyAllConditions(data);

      if (filtered.length === 0) {
        return Promise.resolve([{ max: null }]);
      }

      const columnKey = column.includes('.') ? column.split('.')[1] : column;
      const max = Math.max(...filtered.map(record => {
        const value = record[columnKey] || record[column];
        return Number(value) || 0;
      }));

      return Promise.resolve([{ max }]);
    },

    min: function(column) {
      const data = mockData[this._tableName] || [];
      const filtered = this._applyAllConditions(data);

      if (filtered.length === 0) {
        return Promise.resolve([{ min: null }]);
      }

      const columnKey = column.includes('.') ? column.split('.')[1] : column;
      const min = Math.min(...filtered.map(record => {
        const value = record[columnKey] || record[column];
        return Number(value) || 0;
      }));

      return Promise.resolve([{ min }]);
    },

    raw: function() {
      return Promise.resolve([]);
    },

    transaction: function(callback) {
      // Create a transaction context that behaves like the main db
      const transactionDb = Object.create(mockDb);
      transactionDb._isTransaction = true;

      try {
        const result = callback(transactionDb);
        // If callback returns a promise, handle it
        if (result && typeof result.then === 'function') {
          return result.then(res => {
            // Transaction succeeded
            return res;
          }).catch(err => {
            // Transaction failed - in a real DB we'd rollback
            throw err;
          });
        }
        return Promise.resolve(result);
      } catch (error) {
        // Transaction failed - in a real DB we'd rollback
        return Promise.reject(error);
      }
    },

    then: function(callback) {
      const data = mockData[this._tableName] || [];
      let result = this._applyAllConditions(data);

      // Apply DISTINCT if specified
      if (this._distinct) {
        const distinctKey = this._distinct.join('|');
        const seen = new Set();
        result = result.filter(record => {
          const key = this._distinct.map(col => {
            const columnName = col.includes('.') ? col.split('.')[1] : col;
            return record[columnName] || record[col];
          }).join('|');

          if (seen.has(key)) {
            return false;
          }
          seen.add(key);
          return true;
        });
      }

      return Promise.resolve(callback ? callback(result) : result);
    },

    // Helper methods
    _applyConditions: function(data) {
      let result = data;

      // Apply joins first
      if (this._joins.length > 0) {
        result = this._applyJoins(result);
      }

      // Then filter by conditions
      return result.filter(record => this._matchesConditions(record));
    },

    _applyJoins: function(data) {
      let result = data;

      for (const join of this._joins) {
        if (join.type === 'leftJoin') {
          const joinTableData = mockData[join.table] || [];

          result = result.map(record => {
            // Find matching records in join table
            const matches = joinTableData.filter(joinRecord => {
              // Simple join condition: table1.column = table2.column
              const leftColumn = join.first && join.first.includes('.') ? join.first.split('.')[1] : join.first;
              const rightColumn = join.second && join.second.includes('.') ? join.second.split('.')[1] : join.second;

              const leftValue = record[leftColumn];
              const rightValue = joinRecord[rightColumn];
              return leftValue === rightValue;
            });

            if (matches.length > 0) {
              // Join with first match (simplified)
              const joinedRecord = { ...record };
              const match = matches[0];

              // Add joined fields with table prefix
              Object.keys(match).forEach(key => {
                joinedRecord[`${join.table}.${key}`] = match[key];
                // Also add without prefix for compatibility, but don't overwrite existing fields
                if (joinedRecord[key] === undefined) {
                  joinedRecord[key] = match[key];
                }
              });

              return joinedRecord;
            } else {
              // Left join: keep original record with null joined fields
              const joinedRecord = { ...record };
              // Add null fields for joined table columns (simplified)
              const joinTableData = mockData[join.table] || [];
              if (joinTableData.length > 0) {
                const sampleRecord = joinTableData[0];
                Object.keys(sampleRecord).forEach(key => {
                  joinedRecord[`${join.table}.${key}`] = null;
                  if (joinedRecord[key] === undefined) {
                    joinedRecord[key] = null;
                  }
                });
              }
              return joinedRecord;
            }
          });
        }
      }

      return result;
    },

    _applyAllConditions: function(data) {
      // Apply WHERE conditions
      let result = this._applyConditions(data);
      
      // Apply GROUP BY
      if (this._groupBy && this._groupBy.length > 0) {
        const groups = {};
        result.forEach(record => {
          const groupKey = this._groupBy.map(column => {
            const columnName = column.includes('.') ? column.split('.')[1] : column;
            return record[columnName] || record[column];
          }).join('|');

          if (!groups[groupKey]) {
            groups[groupKey] = [];
          }
          groups[groupKey].push(record);
        });

        // For simplicity, return first record from each group
        // In a real implementation, this would aggregate the data
        result = Object.values(groups).map(group => group[0]);
      }

      // Apply HAVING (simplified - only works after GROUP BY)
      if (this._having && this._having.length > 0) {
        result = result.filter(record => {
          return this._having.every(condition => {
            const columnName = condition.column.includes('.') ?
              condition.column.split('.')[1] : condition.column;
            const value = record[columnName] || record[condition.column];

            switch (condition.operator) {
              case '=': return value === condition.value;
              case '!=': return value !== condition.value;
              case '>': return value > condition.value;
              case '<': return value < condition.value;
              case '>=': return value >= condition.value;
              case '<=': return value <= condition.value;
              default: return value === condition.value;
            }
          });
        });
      }

      // Apply ORDER BY
      if (this._orderBy.length > 0) {
        result = result.sort((a, b) => {
          for (const order of this._orderBy) {
            // Handle table-prefixed column names
            const columnName = order.column.includes('.') ?
              order.column.split('.')[1] : order.column;
            const aVal = a[columnName] || a[order.column];
            const bVal = b[columnName] || b[order.column];

            // Handle date comparison
            if (aVal instanceof Date && bVal instanceof Date) {
              const diff = aVal.getTime() - bVal.getTime();
              if (diff !== 0) return order.direction === 'asc' ? diff : -diff;
            } else {
              if (aVal < bVal) return order.direction === 'asc' ? -1 : 1;
              if (aVal > bVal) return order.direction === 'asc' ? 1 : -1;
            }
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
      // Group conditions by type for proper AND/OR logic
      const whereConditions = [];
      const orWhereConditions = [];
      const whereRawConditions = [];
      const existsConditions = [];

      for (const condition of this._conditions) {
        if (condition.type === 'whereRaw') {
          whereRawConditions.push(condition);
        } else if (condition.type === 'orWhere') {
          orWhereConditions.push(condition);
        } else if (condition.type === 'whereExists' || condition.type === 'whereNotExists') {
          existsConditions.push(condition);
        } else {
          whereConditions.push(condition);
        }
      }

      // All WHERE conditions must be true (AND logic)
      const whereResult = whereConditions.every(condition => this._evaluateCondition(condition, record));

      // At least one OR WHERE condition must be true (OR logic)
      const orWhereResult = orWhereConditions.length === 0 ||
        orWhereConditions.some(condition => this._evaluateCondition(condition, record));

      // All WHERE RAW conditions must be true
      const whereRawResult = whereRawConditions.every(condition => {
        const rawQuery = condition.raw;

        // Handle unread message count query with OR logic
        if (rawQuery.includes('read_by IS NULL') && rawQuery.includes('JSON_EXTRACT')) {
          const readBy = record.read_by;

          // Extract userId from the LIKE pattern in the query
          // Query looks like: "(read_by IS NULL OR JSON_EXTRACT(...) NOT LIKE '%user-id-123%')"
          const likeMatch = rawQuery.match(/NOT LIKE\s+['"]%([^%]+)%['"]/);
          if (!likeMatch) {
            // If we can't extract userId, check if read_by is null
            return !readBy || readBy === null || readBy === undefined;
          }
          const userId = likeMatch[1];

          // This is an OR condition: read_by IS NULL OR user hasn't read it
          // Case 1: read_by is null/undefined/empty - message is unread
          if (!readBy || readBy === null || readBy === undefined || readBy === '') {
            return true;
          }

          // Case 2: read_by exists, check if current user has read it
          try {
            const readByArray = JSON.parse(readBy);
            if (!Array.isArray(readByArray) || readByArray.length === 0) {
              return true; // Invalid format or empty array, assume unread
            }

            // Check if the user has read this message
            const hasRead = readByArray.some(r => {
              return r && typeof r === 'object' && r.userId === userId;
            });

            return !hasRead; // Return true if user hasn't read it
          } catch (e) {
            // If JSON parsing fails, assume unread
            return true;
          }
        }

        // Handle other whereRaw patterns
        if (rawQuery.includes('created_at') && rawQuery.includes('<')) {
          // Handle date comparison queries like "created_at < ?"
          const dateMatch = rawQuery.match(/created_at\s*<\s*\?/);
          if (dateMatch) {
            const createdAt = record.created_at;
            if (createdAt instanceof Date) {
              // For cleanup queries, assume old messages should be cleaned up
              return true;
            }
          }
        }

        // For other whereRaw conditions, just return true (simplified)
        return true;
      });

      // All EXISTS conditions must be true
      const existsResult = existsConditions.every(condition => {
        if (condition.type === 'whereExists') {
          return condition.result !== false; // Simplified - assume true unless explicitly false
        } else if (condition.type === 'whereNotExists') {
          return condition.result === false; // Simplified - assume false for NOT EXISTS
        }
        return true;
      });

      return whereResult && orWhereResult && whereRawResult && existsResult;
    },

    _evaluateCondition: function(condition, record) {
      try {
        // Handle column names with table prefixes
        const columnName = condition.column && condition.column.includes('.') ?
          condition.column.split('.')[1] : condition.column;
        const value = record[columnName] || record[condition.column];

        // Handle null/undefined values
        if (condition.value === null || condition.value === undefined) {
          if (condition.operator === '=' || condition.operator === 'is') {
            return value === null || value === undefined;
          }
          if (condition.operator === '!=' || condition.operator === 'is not') {
            return value !== null && value !== undefined;
          }
        }

        switch (condition.operator) {
          case '=':
          case 'is':
            return value === condition.value;
          case '!=':
          case 'is not':
            return value !== condition.value;
          case '>':
            // Handle Date comparisons
            if (value instanceof Date && condition.value instanceof Date) {
              return value.getTime() > condition.value.getTime();
            }
            // Handle null/undefined
            if (value === null || value === undefined || condition.value === null || condition.value === undefined) {
              return false;
            }
            return value > condition.value;
          case '<':
            // Handle Date comparisons
            if (value instanceof Date && condition.value instanceof Date) {
              return value.getTime() < condition.value.getTime();
            }
            // Handle null/undefined
            if (value === null || value === undefined || condition.value === null || condition.value === undefined) {
              return false;
            }
            return value < condition.value;
          case '>=':
            // Handle Date comparisons
            if (value instanceof Date && condition.value instanceof Date) {
              return value.getTime() >= condition.value.getTime();
            }
            // Handle null/undefined
            if (value === null || value === undefined || condition.value === null || condition.value === undefined) {
              return false;
            }
            return value >= condition.value;
          case '<=':
            // Handle Date comparisons
            if (value instanceof Date && condition.value instanceof Date) {
              return value.getTime() <= condition.value.getTime();
            }
            // Handle null/undefined
            if (value === null || value === undefined || condition.value === null || condition.value === undefined) {
              return false;
            }
            return value <= condition.value;
          case 'like':
            if (value === null || value === undefined) return false;
            return String(value).includes(condition.value.replace(/%/g, ''));
          case 'in':
            if (!Array.isArray(condition.value)) return false;
            return condition.value.includes(value);
          case 'not in':
            if (!Array.isArray(condition.value)) return true;
            return !condition.value.includes(value);
          case 'between':
            if (!Array.isArray(condition.value) || condition.value.length !== 2) return false;
            const [min, max] = condition.value;
            if (value instanceof Date && min instanceof Date && max instanceof Date) {
              return value.getTime() >= min.getTime() && value.getTime() <= max.getTime();
            }
            return value >= min && value <= max;
          case 'not between':
            if (!Array.isArray(condition.value) || condition.value.length !== 2) return true;
            const [minVal, maxVal] = condition.value;
            if (value instanceof Date && minVal instanceof Date && maxVal instanceof Date) {
              return value.getTime() < minVal.getTime() || value.getTime() > maxVal.getTime();
            }
            return value < minVal || value > maxVal;
          default:
            return value === condition.value;
        }
      } catch (error) {
        // If there's an error evaluating the condition, return false to be safe
        console.warn('Error evaluating database condition:', error);
        return false;
      }
    }
  };

  return queryBuilder;
};

// Helper methods for tests
mockDb.clearAllTables = () => {
  Object.keys(mockData).forEach(table => {
    mockData[table] = [];
  });
};

mockDb.ensureTable = (tableName) => {
  if (!mockData[tableName]) {
    mockData[tableName] = [];
  }
};

mockDb.tableExists = (tableName) => {
  return mockData.hasOwnProperty(tableName);
};

mockDb.getTables = () => {
  return Object.keys(mockData);
};

mockDb.getTableData = (tableName) => {
  return mockData[tableName] || [];
};

mockDb.addTestData = (tableName, data) => {
  if (!mockData[tableName]) {
    mockData[tableName] = [];
  }
  mockData[tableName].push(data);
};

mockDb.updateTestData = (tableName, whereConditions, updateData) => {
  if (!mockData[tableName]) {
    mockData[tableName] = [];
  }

  const table = mockData[tableName];
  let updatedCount = 0;

  table.forEach(record => {
    let matches = true;
    for (const [key, value] of Object.entries(whereConditions)) {
      if (record[key] !== value) {
        matches = false;
        break;
      }
    }

    if (matches) {
      Object.assign(record, updateData);
      updatedCount++;
    }
  });

  return updatedCount;
};

mockDb.getTestData = (tableName) => {
  return mockData[tableName] || [];
};

mockDb.findTestData = (tableName, condition) => {
  const table = mockData[tableName] || [];
  return table.find(record => {
    return Object.keys(condition).every(key => record[key] === condition[key]);
  });
};

mockDb.destroy = () => {
  // Mock destroy method for test cleanup
  return Promise.resolve();
};

// Mock testConnection and closeConnection functions
const testConnection = createMockFn(async () => {
  return Promise.resolve();
});

const closeConnection = createMockFn(async () => {
  return Promise.resolve();
});

// Delete test data based on condition
mockDb.deleteTestData = (tableName, condition) => {
  if (!mockData[tableName]) {
    return 0;
  }

  const table = mockData[tableName];
  const initialLength = table.length;

  // Filter out records that match the condition
  mockData[tableName] = table.filter(record => !condition(record));

  return initialLength - mockData[tableName].length;
};

// Get test data for a table
mockDb.getTestData = (tableName) => {
  return mockData[tableName] || [];
};

// Clear all test data for cleanup between tests
mockDb.clearTestData = () => {
  for (const tableName in mockData) {
    mockData[tableName] = [];
  }
};

// Destroy method to simulate database connection issues (simplified)
mockDb.destroy = () => {
  return Promise.resolve();
};

// Export the database instance directly (this is how the services import it)
module.exports = mockDb;

// Also export named exports for compatibility with server.js
module.exports.db = {
  testConnection,
  closeConnection
};
module.exports.testConnection = testConnection;
module.exports.closeConnection = closeConnection;
