/**
 * 🔒 Input Validation & Sanitization Service
 * =========================================
 */

const validator = require('validator');
const xss = require('xss');

class InputValidationService {
  // Sanitize string input
  sanitizeString(input) {
    if (typeof input !== 'string') return '';
    
    // Remove XSS attempts
    let sanitized = xss(input);
    
    // Trim whitespace
    sanitized = sanitized.trim();
    
    // Remove null bytes
    sanitized = sanitized.replace(/\0/g, '');
    
    return sanitized;
  }

  // Validate email
  validateEmail(email) {
    const sanitized = this.sanitizeString(email);
    return {
      isValid: validator.isEmail(sanitized),
      sanitized,
      errors: validator.isEmail(sanitized) ? [] : ['Invalid email format']
    };
  }

  // Validate phone number
  validatePhone(phone) {
    const sanitized = this.sanitizeString(phone);
    const phoneRegex = /^[+]?[1-9]\d{1,14}$/;
    
    return {
      isValid: phoneRegex.test(sanitized),
      sanitized,
      errors: phoneRegex.test(sanitized) ? [] : ['Invalid phone number format']
    };
  }

  // Validate tracking number
  validateTrackingNumber(trackingNumber) {
    const sanitized = this.sanitizeString(trackingNumber);
    const trackingRegex = /^[A-Z0-9]{10,20}$/;
    
    return {
      isValid: trackingRegex.test(sanitized),
      sanitized,
      errors: trackingRegex.test(sanitized) ? [] : ['Invalid tracking number format']
    };
  }

  // Validate address
  validateAddress(address) {
    const sanitized = this.sanitizeString(address);
    
    return {
      isValid: sanitized.length >= 5 && sanitized.length <= 200,
      sanitized,
      errors: sanitized.length < 5 ? ['Address too short'] : 
              sanitized.length > 200 ? ['Address too long'] : []
    };
  }

  // Validate coordinates
  validateCoordinates(lat, lng) {
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    
    const isValidLat = !isNaN(latitude) && latitude >= -90 && latitude <= 90;
    const isValidLng = !isNaN(longitude) && longitude >= -180 && longitude <= 180;
    
    return {
      isValid: isValidLat && isValidLng,
      sanitized: { latitude, longitude },
      errors: [
        ...(!isValidLat ? ['Invalid latitude'] : []),
        ...(!isValidLng ? ['Invalid longitude'] : [])
      ]
    };
  }
}

module.exports = new InputValidationService();
