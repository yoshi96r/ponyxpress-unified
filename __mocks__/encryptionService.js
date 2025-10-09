// Mock Encryption Service to avoid crypto.createCipher deprecation issues

class MockEncryptionService {
  constructor() {
    this.masterKey = 'mock-master-key-for-testing';
    this.encryptionKeys = new Map();
    this.keyUsageCount = new Map();
  }

  // Initialize encryption service
  async initialize() {
    return Promise.resolve();
  }

  // Generate encryption key
  async generateEncryptionKey(keyType = 'aes', keySize = 256) {
    const keyId = `key_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const mockKey = {
      id: keyId,
      type: keyType,
      size: keySize,
      key: `mock-${keyType}-key-${keyId}`,
      created_at: new Date(),
      usage_count: 0
    };
    
    this.encryptionKeys.set(keyId, mockKey);
    this.keyUsageCount.set(keyId, 0);
    
    return {
      keyId: keyId,
      keyType: keyType,
      keySize: keySize,
      created: new Date()
    };
  }

  // Encrypt data with master key
  encryptWithMasterKey(data) {
    // Mock encryption - just base64 encode for testing
    const mockEncrypted = Buffer.from(JSON.stringify({
      data: data,
      encrypted: true,
      timestamp: Date.now()
    })).toString('base64');
    
    return {
      encrypted: mockEncrypted,
      iv: 'mock-iv-' + Math.random().toString(36).substr(2, 16)
    };
  }

  // Decrypt data with master key
  decryptWithMasterKey(encryptedData) {
    try {
      // Mock decryption - decode base64
      const decoded = JSON.parse(Buffer.from(encryptedData.encrypted || encryptedData, 'base64').toString());
      return decoded.data;
    } catch (error) {
      throw new Error('Failed to decrypt data');
    }
  }

  // Encrypt data with specific key
  async encryptData(data, keyId) {
    const key = this.encryptionKeys.get(keyId);
    if (!key) {
      throw new Error('Encryption key not found');
    }

    // Increment usage count
    const currentUsage = this.keyUsageCount.get(keyId) || 0;
    this.keyUsageCount.set(keyId, currentUsage + 1);

    // Mock encryption
    const mockEncrypted = Buffer.from(JSON.stringify({
      data: data,
      keyId: keyId,
      encrypted: true,
      timestamp: Date.now()
    })).toString('base64');

    return {
      encrypted: mockEncrypted,
      keyId: keyId,
      algorithm: key.type,
      iv: 'mock-iv-' + Math.random().toString(36).substr(2, 16)
    };
  }

  // Decrypt data with specific key
  async decryptData(encryptedData, keyId) {
    const key = this.encryptionKeys.get(keyId);
    if (!key) {
      throw new Error('Encryption key not found');
    }

    try {
      // Mock decryption
      const decoded = JSON.parse(Buffer.from(encryptedData.encrypted || encryptedData, 'base64').toString());
      if (decoded.keyId !== keyId) {
        throw new Error('Key mismatch');
      }
      return decoded.data;
    } catch (error) {
      throw new Error('Failed to decrypt data');
    }
  }

  // Rotate encryption key
  async rotateKey(keyId) {
    const oldKey = this.encryptionKeys.get(keyId);
    if (!oldKey) {
      throw new Error('Key not found');
    }

    const newKeyResult = await this.generateEncryptionKey(oldKey.type, oldKey.size);
    
    // Mark old key as rotated
    oldKey.rotated_at = new Date();
    oldKey.status = 'rotated';
    
    return {
      oldKeyId: keyId,
      newKeyId: newKeyResult.keyId,
      rotatedAt: new Date()
    };
  }

  // Get key usage statistics
  getKeyUsage(keyId) {
    const key = this.encryptionKeys.get(keyId);
    const usage = this.keyUsageCount.get(keyId) || 0;
    
    if (!key) {
      return null;
    }

    return {
      keyId: keyId,
      usageCount: usage,
      created: key.created_at,
      status: key.status || 'active'
    };
  }

  // Clean up old keys
  async cleanupOldKeys(maxAge = 30) {
    const cutoffDate = new Date(Date.now() - (maxAge * 24 * 60 * 60 * 1000));
    let cleanedCount = 0;

    for (const [keyId, key] of this.encryptionKeys.entries()) {
      if (key.created_at < cutoffDate && key.status === 'rotated') {
        this.encryptionKeys.delete(keyId);
        this.keyUsageCount.delete(keyId);
        cleanedCount++;
      }
    }

    return {
      cleanedKeys: cleanedCount,
      cutoffDate: cutoffDate
    };
  }

  // Reset for testing
  reset() {
    this.encryptionKeys.clear();
    this.keyUsageCount.clear();
  }
}

module.exports = new MockEncryptionService();
