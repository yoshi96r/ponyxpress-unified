-- Production Database Initialization
-- FairFlow/PonyXpress Unified Platform

-- Create databases
CREATE DATABASE IF NOT EXISTS ponyxpress_prod;
CREATE DATABASE IF NOT EXISTS fairflow_prod;

-- Create users
CREATE USER IF NOT EXISTS 'app_user'@'%' IDENTIFIED BY '${DB_PASSWORD}';
CREATE USER IF NOT EXISTS 'readonly_user'@'%' IDENTIFIED BY '${READONLY_PASSWORD}';

-- Grant permissions
GRANT ALL PRIVILEGES ON ponyxpress_prod.* TO 'app_user'@'%';
GRANT ALL PRIVILEGES ON fairflow_prod.* TO 'app_user'@'%';
GRANT SELECT ON ponyxpress_prod.* TO 'readonly_user'@'%';
GRANT SELECT ON fairflow_prod.* TO 'readonly_user'@'%';

-- Create tables for session management
CREATE TABLE IF NOT EXISTS sessions (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255),
  server_id VARCHAR(50),
  data TEXT,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create audit log table
CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(255),
  action VARCHAR(100),
  resource VARCHAR(100),
  details JSON,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create performance metrics table
CREATE TABLE IF NOT EXISTS performance_metrics (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  metric_name VARCHAR(100),
  metric_value DECIMAL(10,2),
  server_id VARCHAR(50),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_metric_timestamp (metric_name, timestamp)
);

FLUSH PRIVILEGES;
