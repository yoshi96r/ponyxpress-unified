/**
 * 📊 Real-time Monitoring Service
 * ==============================
 */

const EventEmitter = require('events');
const os = require('os');

class RealTimeMonitoringService extends EventEmitter {
  constructor() {
    super();
    this.metrics = new Map();
    this.alerts = [];
    this.isMonitoring = false;
    this.monitoringInterval = null;
  }

  // Start monitoring
  startMonitoring() {
    if (this.isMonitoring) return;
    
    this.isMonitoring = true;
    console.log('📊 Real-time monitoring started');
    
    this.monitoringInterval = setInterval(() => {
      this.collectMetrics();
      this.checkAlerts();
    }, 30000); // Every 30 seconds
  }

  // Stop monitoring
  stopMonitoring() {
    if (!this.isMonitoring) return;
    
    this.isMonitoring = false;
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
    }
    console.log('📊 Real-time monitoring stopped');
  }

  // Collect system metrics
  collectMetrics() {
    const timestamp = Date.now();
    
    // System metrics
    const systemMetrics = {
      timestamp,
      cpu: {
        usage: this.getCPUUsage(),
        loadAverage: os.loadavg()
      },
      memory: {
        total: os.totalmem(),
        free: os.freemem(),
        usage: (os.totalmem() - os.freemem()) / os.totalmem()
      },
      uptime: os.uptime(),
      platform: os.platform(),
      arch: os.arch()
    };
    
    // Application metrics
    const appMetrics = {
      timestamp,
      process: {
        pid: process.pid,
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        cpu: process.cpuUsage()
      },
      nodejs: {
        version: process.version,
        platform: process.platform,
        arch: process.arch
      }
    };
    
    this.metrics.set(`system_${timestamp}`, systemMetrics);
    this.metrics.set(`app_${timestamp}`, appMetrics);
    
    // Emit metrics event
    this.emit('metrics', { system: systemMetrics, app: appMetrics });
    
    // Clean old metrics (keep last 1000 entries)
    if (this.metrics.size > 1000) {
      const oldestKey = this.metrics.keys().next().value;
      this.metrics.delete(oldestKey);
    }
  }

  // Get CPU usage
  getCPUUsage() {
    const cpus = os.cpus();
    let totalIdle = 0;
    let totalTick = 0;
    
    cpus.forEach(cpu => {
      for (type in cpu.times) {
        totalTick += cpu.times[type];
      }
      totalIdle += cpu.times.idle;
    });
    
    return 1 - (totalIdle / totalTick);
  }

  // Check for alerts
  checkAlerts() {
    const latestMetrics = Array.from(this.metrics.values()).slice(-1)[0];
    if (!latestMetrics) return;
    
    // Memory usage alert
    if (latestMetrics.memory && latestMetrics.memory.usage > 0.85) {
      this.createAlert('HIGH_MEMORY_USAGE', `Memory usage: ${(latestMetrics.memory.usage * 100).toFixed(1)}%`);
    }
    
    // CPU usage alert
    if (latestMetrics.cpu && latestMetrics.cpu.usage > 0.80) {
      this.createAlert('HIGH_CPU_USAGE', `CPU usage: ${(latestMetrics.cpu.usage * 100).toFixed(1)}%`);
    }
  }

  // Create alert
  createAlert(type, message) {
    const alert = {
      id: `alert_${Date.now()}`,
      type,
      message,
      timestamp: new Date(),
      severity: this.getAlertSeverity(type)
    };
    
    this.alerts.push(alert);
    this.emit('alert', alert);
    
    console.warn(`🚨 ALERT [${alert.severity}]: ${alert.message}`);
    
    // Keep only last 100 alerts
    if (this.alerts.length > 100) {
      this.alerts.shift();
    }
  }

  // Get alert severity
  getAlertSeverity(type) {
    const severityMap = {
      HIGH_MEMORY_USAGE: 'WARNING',
      HIGH_CPU_USAGE: 'WARNING',
      HIGH_RESPONSE_TIME: 'WARNING',
      HIGH_ERROR_RATE: 'CRITICAL',
      SERVICE_DOWN: 'CRITICAL'
    };
    return severityMap[type] || 'INFO';
  }

  // Get current metrics
  getCurrentMetrics() {
    const recent = Array.from(this.metrics.values()).slice(-10);
    return {
      current: recent[recent.length - 1],
      history: recent,
      alerts: this.alerts.slice(-10)
    };
  }

  // Get metrics summary
  getMetricsSummary() {
    const recentMetrics = Array.from(this.metrics.values()).slice(-60); // Last 30 minutes
    
    if (recentMetrics.length === 0) return null;
    
    const avgMemory = recentMetrics.reduce((sum, m) => sum + (m.memory?.usage || 0), 0) / recentMetrics.length;
    const avgCPU = recentMetrics.reduce((sum, m) => sum + (m.cpu?.usage || 0), 0) / recentMetrics.length;
    
    return {
      averageMemoryUsage: (avgMemory * 100).toFixed(1) + '%',
      averageCPUUsage: (avgCPU * 100).toFixed(1) + '%',
      totalAlerts: this.alerts.length,
      uptime: process.uptime(),
      metricsCollected: this.metrics.size
    };
  }
}

module.exports = new RealTimeMonitoringService();
