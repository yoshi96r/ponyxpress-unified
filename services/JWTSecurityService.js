/**
 * 🔒 JWT Security Service
 * ======================
 */

const jwt = require('jsonwebtoken');
const crypto = require('crypto');

class JWTSecurityService {
  constructor() {
    this.jwtSecret = process.env.JWT_SECRET || crypto.randomBytes(64).toString('hex');
    this.refreshSecret = process.env.JWT_REFRESH_SECRET || crypto.randomBytes(64).toString('hex');
    this.accessTokenExpiry = '1h';
    this.refreshTokenExpiry = '7d';
  }

  // Generate access token
  generateAccessToken(payload) {
    return jwt.sign(
      {
        ...payload,
        type: 'access',
        iat: Math.floor(Date.now() / 1000)
      },
      this.jwtSecret,
      { 
        expiresIn: this.accessTokenExpiry,
        issuer: 'ponyxpress-logistics',
        audience: 'ponyxpress-users'
      }
    );
  }

  // Generate refresh token
  generateRefreshToken(payload) {
    return jwt.sign(
      {
        userId: payload.userId,
        type: 'refresh',
        iat: Math.floor(Date.now() / 1000)
      },
      this.refreshSecret,
      { 
        expiresIn: this.refreshTokenExpiry,
        issuer: 'ponyxpress-logistics',
        audience: 'ponyxpress-users'
      }
    );
  }

  // Verify access token
  verifyAccessToken(token) {
    try {
      const decoded = jwt.verify(token, this.jwtSecret);
      if (decoded.type !== 'access') {
        throw new Error('Invalid token type');
      }
      return decoded;
    } catch (error) {
      throw new Error('Invalid access token: ' + error.message);
    }
  }

  // Verify refresh token
  verifyRefreshToken(token) {
    try {
      const decoded = jwt.verify(token, this.refreshSecret);
      if (decoded.type !== 'refresh') {
        throw new Error('Invalid token type');
      }
      return decoded;
    } catch (error) {
      throw new Error('Invalid refresh token: ' + error.message);
    }
  }

  // Generate token pair
  generateTokenPair(payload) {
    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload),
      expiresIn: 3600, // 1 hour in seconds
      tokenType: 'Bearer'
    };
  }
}

module.exports = new JWTSecurityService();
