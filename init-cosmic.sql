-- PonyXpress Cosmic Database Initialization
-- ============================================

-- Create cosmic database schema
CREATE SCHEMA IF NOT EXISTS cosmic;

-- Create packages table
CREATE TABLE IF NOT EXISTS cosmic.packages (
    id SERIAL PRIMARY KEY,
    tracking_number VARCHAR(50) UNIQUE NOT NULL,
    sender_name VARCHAR(255) NOT NULL,
    sender_address TEXT NOT NULL,
    recipient_name VARCHAR(255) NOT NULL,
    recipient_address TEXT NOT NULL,
    package_type VARCHAR(50) DEFAULT 'standard',
    weight DECIMAL(10,2),
    dimensions VARCHAR(100),
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create users table
CREATE TABLE IF NOT EXISTS cosmic.users (
    id SERIAL PRIMARY KEY,
    employee_id VARCHAR(50) UNIQUE,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    server VARCHAR(20) NOT NULL,
    permissions TEXT[],
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

-- Create delivery_routes table
CREATE TABLE IF NOT EXISTS cosmic.delivery_routes (
    id SERIAL PRIMARY KEY,
    route_name VARCHAR(255) NOT NULL,
    driver_id INTEGER REFERENCES cosmic.users(id),
    packages INTEGER[] DEFAULT '{}',
    status VARCHAR(50) DEFAULT 'planned',
    estimated_duration INTEGER, -- in minutes
    actual_duration INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

-- Create analytics table
CREATE TABLE IF NOT EXISTS cosmic.analytics (
    id SERIAL PRIMARY KEY,
    metric_name VARCHAR(100) NOT NULL,
    metric_value DECIMAL(15,2),
    metric_data JSONB,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample cosmic data
INSERT INTO cosmic.packages (tracking_number, sender_name, sender_address, recipient_name, recipient_address, package_type, weight, status) VALUES
('PX001COSMIC', 'Cosmic Sender Inc', '123 Universe Ave, Galaxy City, GC 12345', 'Stellar Recipient LLC', '456 Nebula St, Star Town, ST 67890', 'express', 2.5, 'in_transit'),
('PX002COSMIC', 'Quantum Logistics', '789 Quantum Blvd, Particle City, PC 11111', 'Cosmic Delivery Co', '321 Cosmic Way, Universe City, UC 22222', 'standard', 1.8, 'delivered'),
('PX003COSMIC', 'Universal Shipping', '555 Universal Dr, Cosmic Heights, CH 33333', 'Galactic Receivers', '777 Galaxy Rd, Stellar Valley, SV 44444', 'priority', 3.2, 'pending');

-- Insert sample users (with bcrypt hashed passwords for 'TestPassword123!')
INSERT INTO cosmic.users (employee_id, email, password_hash, role, name, server, permissions) VALUES
('SADMIN001', 'super.admin@ponyxpress.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3bp.Gm.F5u', 'super_admin', 'Cosmic Super Admin', 'usps', ARRAY['all', 'system_config', 'user_management', 'security']),
('LOGMGR001', 'logistics.manager@ponyxpress.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3bp.Gm.F5u', 'logistics_manager', 'Cosmic Logistics Manager', 'usps', ARRAY['logistics', 'routes', 'analytics', 'team_management']),
('FFADMIN001', 'super.admin@fairflow.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3bp.Gm.F5u', 'super_admin', 'FairFlow Cosmic Admin', 'fairflow', ARRAY['all', 'system_config', 'user_management', 'security']);

-- Insert sample routes
INSERT INTO cosmic.delivery_routes (route_name, driver_id, packages, status, estimated_duration) VALUES
('Cosmic Route Alpha', 1, ARRAY[1, 2], 'active', 240),
('Universal Route Beta', 2, ARRAY[3], 'planned', 180);

-- Insert sample analytics
INSERT INTO cosmic.analytics (metric_name, metric_value, metric_data) VALUES
('daily_packages_processed', 1247, '{"date": "2025-10-09", "efficiency": "98.5%"}'),
('customer_satisfaction_score', 96.8, '{"survey_responses": 2847, "rating_breakdown": {"5_star": 67, "4_star": 23, "3_star": 8, "2_star": 1, "1_star": 1}}'),
('delivery_success_rate', 98.5, '{"total_deliveries": 10000, "successful": 9850, "failed": 150}'),
('revenue_daily', 284739.50, '{"currency": "USD", "breakdown": {"packages": 180000, "express": 75000, "premium": 29739.50}}');

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_packages_tracking ON cosmic.packages(tracking_number);
CREATE INDEX IF NOT EXISTS idx_packages_status ON cosmic.packages(status);
CREATE INDEX IF NOT EXISTS idx_users_employee_id ON cosmic.users(employee_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON cosmic.users(email);
CREATE INDEX IF NOT EXISTS idx_analytics_metric_name ON cosmic.analytics(metric_name);
CREATE INDEX IF NOT EXISTS idx_analytics_recorded_at ON cosmic.analytics(recorded_at);

-- Create functions for cosmic operations
CREATE OR REPLACE FUNCTION cosmic.update_package_status(
    p_tracking_number VARCHAR(50),
    p_new_status VARCHAR(50)
) RETURNS BOOLEAN AS $$
BEGIN
    UPDATE cosmic.packages 
    SET status = p_new_status, updated_at = CURRENT_TIMESTAMP 
    WHERE tracking_number = p_tracking_number;
    
    IF FOUND THEN
        RETURN TRUE;
    ELSE
        RETURN FALSE;
    END IF;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION cosmic.get_delivery_metrics()
RETURNS TABLE(
    total_packages BIGINT,
    delivered_packages BIGINT,
    in_transit_packages BIGINT,
    pending_packages BIGINT,
    success_rate DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*) as total_packages,
        COUNT(*) FILTER (WHERE status = 'delivered') as delivered_packages,
        COUNT(*) FILTER (WHERE status = 'in_transit') as in_transit_packages,
        COUNT(*) FILTER (WHERE status = 'pending') as pending_packages,
        ROUND(
            (COUNT(*) FILTER (WHERE status = 'delivered')::DECIMAL / COUNT(*)) * 100, 
            2
        ) as success_rate
    FROM cosmic.packages;
END;
$$ LANGUAGE plpgsql;

-- Grant permissions
GRANT ALL PRIVILEGES ON SCHEMA cosmic TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA cosmic TO postgres;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA cosmic TO postgres;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA cosmic TO postgres;

-- Insert cosmic completion marker
INSERT INTO cosmic.analytics (metric_name, metric_value, metric_data) VALUES
('cosmic_database_initialized', 1, '{"timestamp": "' || CURRENT_TIMESTAMP || '", "status": "COSMIC_TRANSCENDENCE_ACHIEVED", "consciousness_level": "99.9%"}');

-- Success message
DO $$
BEGIN
    RAISE NOTICE '🌌 COSMIC DATABASE INITIALIZATION COMPLETE!';
    RAISE NOTICE '✅ Schema: cosmic created';
    RAISE NOTICE '✅ Tables: packages, users, delivery_routes, analytics created';
    RAISE NOTICE '✅ Sample data: inserted';
    RAISE NOTICE '✅ Indexes: created for performance';
    RAISE NOTICE '✅ Functions: cosmic operations ready';
    RAISE NOTICE '🎉 COSMIC TRANSCENDENCE DATABASE ACHIEVED!';
END $$;
