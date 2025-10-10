/**
 * 📊 Advanced Logging Service
 * ==========================
 */

const fs = require('fs');
const path = require('path');

class LoggingService {
  constructor() {
    this.logLevel = process.env.LOG_LEVEL || 'info';
    this.logDir = path.join(process.cwd(), 'logs');
    this.maxFileSize = 10 * 1024 * 1024; // 10MB
    this.maxFiles = 5;
    
    this.levels = {
      error: 0,
      warn: 1,
      info: 2,
      debug: 3,
      trace: 4
    };
    
    this.ensureLogDirectory();
  }

  // Ensure log directory exists
  ensureLogDirectory() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  // Get log file path
  getLogFilePath(level) {
    const date = new Date().toISOString().split('T')[0];
    return path.join(this.logDir, `${level}-${date}.log`);
  }

  // Write log entry
  writeLog(level, message, metadata = {}) {
    if (this.levels[level] > this.levels[this.logLevel]) {
      return; // Skip if below log level
    }
    
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level: level.toUpperCase(),
      message,
      metadata,
      pid: process.pid,
      hostname: require('os').hostname()
    };
    
    const logLine = JSON.stringify(logEntry) + '\n';
    
    // Write to file
    const logFile = this.getLogFilePath(level);
    fs.appendFileSync(logFile, logLine);
    
    // Also log to console in development
    if (process.env.NODE_ENV !== 'production') {
      const consoleMessage = `[${timestamp}] ${level.toUpperCase()}: ${message}`;
      
      switch (level) {
        case 'error':
          console.error(consoleMessage, metadata);
          break;
        case 'warn':
          console.warn(consoleMessage, metadata);
          break;
        case 'debug':
          console.debug(consoleMessage, metadata);
          break;
        default:
          console.log(consoleMessage, metadata);
      }
    }
    
    // Check file size and rotate if needed
    this.rotateLogIfNeeded(logFile);
  }

  // Rotate log file if it's too large
  rotateLogIfNeeded(logFile) {
    try {
      const stats = fs.statSync(logFile);
      if (stats.size > this.maxFileSize) {
        this.rotateLog(logFile);
      }
    } catch (error) {
      // File doesn't exist yet, ignore
    }
  }

  // Rotate log file
  rotateLog(logFile) {
    const baseName = path.basename(logFile, '.log');
    const dir = path.dirname(logFile);
    
    // Move existing numbered files
    for (let i = this.maxFiles - 1; i >= 1; i--) {
      const oldFile = path.join(dir, `${baseName}.${i}.log`);
      const newFile = path.join(dir, `${baseName}.${i + 1}.log`);
      
      if (fs.existsSync(oldFile)) {
        if (i === this.maxFiles - 1) {
          fs.unlinkSync(oldFile); // Delete oldest
        } else {
          fs.renameSync(oldFile, newFile);
        }
      }
    }
    
    // Move current file to .1
    const rotatedFile = path.join(dir, `${baseName}.1.log`);
    fs.renameSync(logFile, rotatedFile);
  }

  // Log methods
  error(message, metadata = {}) {
    this.writeLog('error', message, metadata);
  }

  warn(message, metadata = {}) {
    this.writeLog('warn', message, metadata);
  }

  info(message, metadata = {}) {
    this.writeLog('info', message, metadata);
  }

  debug(message, metadata = {}) {
    this.writeLog('debug', message, metadata);
  }

  trace(message, metadata = {}) {
    this.writeLog('trace', message, metadata);
  }

  // Get recent logs
  getRecentLogs(level = 'info', lines = 100) {
    const logFile = this.getLogFilePath(level);
    
    try {
      const content = fs.readFileSync(logFile, 'utf8');
      const logLines = content.trim().split('\n').slice(-lines);
      
      return logLines.map(line => {
        try {
          return JSON.parse(line);
        } catch {
          return { message: line, timestamp: new Date().toISOString() };
        }
      });
    } catch (error) {
      return [];
    }
  }
}

module.exports = new LoggingService();
