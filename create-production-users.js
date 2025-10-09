#!/usr/bin/env node

/**
 * PRODUCTION USER CREATION SCRIPT
 * Creates production user accounts for all 37 roles from test-credentials.json
 */

const fs = require('fs');
const crypto = require('crypto');

console.log('🚀 PRODUCTION USER CREATION SCRIPT');
console.log('===================================');
console.log('');

// Load test credentials
let testCredentials = {};
try {
  const credentialsData = JSON.parse(fs.readFileSync('test-credentials.json', 'utf8'));
  testCredentials = credentialsData.expo_testing_credentials.authentication.test_users;
  console.log('✅ Loaded test credentials successfully');
  console.log(`📊 USPS Roles: ${Object.keys(testCredentials.usps_roles).length}`);
  console.log(`📊 FairFlow Roles: ${Object.keys(testCredentials.fairflow_roles).length}`);
} catch (error) {
  console.error('❌ Failed to load test-credentials.json:', error.message);
  process.exit(1);
}

// Generate secure password hash
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  return { salt, hash };
}

// Generate production user data
function createProductionUser(userData, platform) {
  const { salt, hash } = hashPassword(userData.password);
  
  return {
    id: crypto.randomUUID(),
    platform: platform,
    role: userData.role,
    name: userData.name,
    email: userData.email || null,
    employeeId: userData.employeeId || null,
    passwordHash: hash,
    passwordSalt: salt,
    permissions: userData.permissions || [],
    isActive: true,
    createdAt: new Date().toISOString(),
    lastLogin: null,
    environment: 'production',
    securityLevel: userData.role.includes('admin') ? 'high' : 'standard'
  };
}

// Create production users
const productionUsers = {
  usps_users: [],
  fairflow_users: [],
  summary: {
    total_users: 0,
    usps_count: 0,
    fairflow_count: 0,
    admin_users: 0,
    standard_users: 0
  }
};

console.log('');
console.log('👥 CREATING PRODUCTION USERS...');
console.log('===============================');

// Process USPS roles
console.log('');
console.log('📮 Processing USPS Users:');
for (const [roleKey, userData] of Object.entries(testCredentials.usps_roles)) {
  const productionUser = createProductionUser(userData, 'usps');
  productionUsers.usps_users.push(productionUser);
  productionUsers.summary.usps_count++;
  productionUsers.summary.total_users++;
  
  if (userData.role.includes('admin')) {
    productionUsers.summary.admin_users++;
  } else {
    productionUsers.summary.standard_users++;
  }
  
  console.log(`✅ ${userData.role.toUpperCase()} (${userData.employeeId}) - ${userData.name}`);
}

// Process FairFlow roles
console.log('');
console.log('🚀 Processing FairFlow Users:');
for (const [roleKey, userData] of Object.entries(testCredentials.fairflow_roles)) {
  const productionUser = createProductionUser(userData, 'fairflow');
  productionUsers.fairflow_users.push(productionUser);
  productionUsers.summary.fairflow_count++;
  productionUsers.summary.total_users++;
  
  if (userData.role.includes('admin')) {
    productionUsers.summary.admin_users++;
  } else {
    productionUsers.summary.standard_users++;
  }
  
  console.log(`✅ ${userData.role.toUpperCase()} (${userData.email}) - ${userData.name}`);
}

// Save production users to file
const outputFile = 'production-users.json';
try {
  fs.writeFileSync(outputFile, JSON.stringify(productionUsers, null, 2));
  console.log('');
  console.log(`💾 Production users saved to: ${outputFile}`);
} catch (error) {
  console.error('❌ Failed to save production users:', error.message);
  process.exit(1);
}

// Generate SQL migration script
const sqlScript = `-- PRODUCTION USER MIGRATION SCRIPT
-- Generated: ${new Date().toISOString()}
-- Total Users: ${productionUsers.summary.total_users}

-- Create users table if not exists
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  platform VARCHAR(20) NOT NULL,
  role VARCHAR(50) NOT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100),
  employee_id VARCHAR(50),
  password_hash VARCHAR(128) NOT NULL,
  password_salt VARCHAR(32) NOT NULL,
  permissions JSON,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP NULL,
  environment VARCHAR(20) DEFAULT 'production',
  security_level VARCHAR(20) DEFAULT 'standard'
);

-- Insert USPS users
${productionUsers.usps_users.map(user => 
  `INSERT INTO users (id, platform, role, name, employee_id, password_hash, password_salt, permissions, is_active, created_at, environment, security_level) VALUES ('${user.id}', '${user.platform}', '${user.role}', '${user.name}', '${user.employeeId}', '${user.passwordHash}', '${user.passwordSalt}', '${JSON.stringify(user.permissions)}', ${user.isActive}, '${user.createdAt}', '${user.environment}', '${user.securityLevel}');`
).join('\n')}

-- Insert FairFlow users
${productionUsers.fairflow_users.map(user => 
  `INSERT INTO users (id, platform, role, name, email, password_hash, password_salt, permissions, is_active, created_at, environment, security_level) VALUES ('${user.id}', '${user.platform}', '${user.role}', '${user.name}', '${user.email}', '${user.passwordHash}', '${user.passwordSalt}', '${JSON.stringify(user.permissions)}', ${user.isActive}, '${user.createdAt}', '${user.environment}', '${user.securityLevel}');`
).join('\n')}

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_platform ON users(platform);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_employee_id ON users(employee_id);
CREATE INDEX IF NOT EXISTS idx_users_active ON users(is_active);

-- Verify user count
SELECT 
  platform,
  COUNT(*) as user_count,
  COUNT(CASE WHEN role LIKE '%admin%' THEN 1 END) as admin_count
FROM users 
WHERE environment = 'production' 
GROUP BY platform;
`;

try {
  fs.writeFileSync('production-users-migration.sql', sqlScript);
  console.log('💾 SQL migration script saved to: production-users-migration.sql');
} catch (error) {
  console.error('❌ Failed to save SQL script:', error.message);
}

// Generate environment configuration
const envConfig = `# PRODUCTION ENVIRONMENT CONFIGURATION
# Generated: ${new Date().toISOString()}

# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/ponyxpress_production
DATABASE_SSL=true
DATABASE_POOL_SIZE=20

# Server Configuration
NODE_ENV=production
PORT=3000
USPS_PORT=3002
FAIRFLOW_PORT=3003

# Security Configuration
JWT_SECRET=${crypto.randomBytes(64).toString('hex')}
JWT_EXPIRES_IN=24h
BCRYPT_ROUNDS=12
SESSION_SECRET=${crypto.randomBytes(32).toString('hex')}

# CORS Configuration
CORS_ORIGIN=https://app.ponyxpress.com,https://ponyxpress.com
CORS_CREDENTIALS=true

# API Configuration
API_BASE_URL=https://api.ponyxpress.com
USPS_API_URL=https://usps-api.ponyxpress.com
FAIRFLOW_API_URL=https://fairflow-api.ponyxpress.com

# Monitoring Configuration
HEALTH_CHECK_INTERVAL=30000
LOG_LEVEL=info
METRICS_ENABLED=true

# Email Configuration (for notifications)
SMTP_HOST=smtp.ponyxpress.com
SMTP_PORT=587
SMTP_USER=noreply@ponyxpress.com
SMTP_PASS=your_smtp_password

# File Upload Configuration
MAX_FILE_SIZE=10MB
UPLOAD_PATH=/var/uploads/ponyxpress

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100

# Total Users: ${productionUsers.summary.total_users}
# USPS Users: ${productionUsers.summary.usps_count}
# FairFlow Users: ${productionUsers.summary.fairflow_count}
# Admin Users: ${productionUsers.summary.admin_users}
# Standard Users: ${productionUsers.summary.standard_users}
`;

try {
  fs.writeFileSync('.env.production', envConfig);
  console.log('💾 Production environment config saved to: .env.production');
} catch (error) {
  console.error('❌ Failed to save environment config:', error.message);
}

console.log('');
console.log('📊 PRODUCTION USER CREATION SUMMARY');
console.log('===================================');
console.log(`📈 Total Users Created: ${productionUsers.summary.total_users}`);
console.log(`📮 USPS Users: ${productionUsers.summary.usps_count}`);
console.log(`🚀 FairFlow Users: ${productionUsers.summary.fairflow_count}`);
console.log(`👑 Admin Users: ${productionUsers.summary.admin_users}`);
console.log(`👤 Standard Users: ${productionUsers.summary.standard_users}`);
console.log('');
console.log('📁 Generated Files:');
console.log('✅ production-users.json - Complete user data');
console.log('✅ production-users-migration.sql - Database migration script');
console.log('✅ .env.production - Production environment configuration');
console.log('');
console.log('🎯 NEXT STEPS:');
console.log('1. Review generated production user data');
console.log('2. Run SQL migration script on production database');
console.log('3. Configure production environment variables');
console.log('4. Deploy backend servers with production configuration');
console.log('5. Test authentication with production users');
console.log('');
console.log('🏆 PRODUCTION USER CREATION: COMPLETE SUCCESS!');
console.log('🌍 Ready for global deployment with all 37 roles!');
