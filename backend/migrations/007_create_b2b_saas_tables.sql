-- Migration: Create B2B SaaS Tables
-- Description: Add tables for multi-tenant B2B SaaS model (companies, subscriptions, etc.)

-- Companies/Fleets table
CREATE TABLE IF NOT EXISTS companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  
  -- Subscription info
  plan_tier VARCHAR(50) NOT NULL DEFAULT 'starter',
  max_drivers INTEGER NOT NULL DEFAULT 5,
  subscription_status VARCHAR(50) DEFAULT 'trial',
  
  -- Billing
  stripe_customer_id VARCHAR(255) UNIQUE,
  stripe_subscription_id VARCHAR(255) UNIQUE,
  monthly_price DECIMAL(10,2),
  billing_email VARCHAR(255),
  
  -- Branding
  branding JSONB DEFAULT '{}'::jsonb,
  custom_domain VARCHAR(255),
  
  -- Features enabled
  features JSONB DEFAULT '{}'::jsonb,
  
  -- Metadata
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(50),
  country VARCHAR(50) DEFAULT 'USA',
  timezone VARCHAR(50) DEFAULT 'America/New_York',
  
  -- Timestamps
  trial_ends_at TIMESTAMP DEFAULT (NOW() + INTERVAL '14 days'),
  subscription_started_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  CONSTRAINT valid_plan_tier CHECK (plan_tier IN ('starter', 'professional', 'enterprise', 'custom'))
);

-- Company subscriptions history
CREATE TABLE IF NOT EXISTS company_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  plan_tier VARCHAR(50) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(50) NOT NULL,
  stripe_subscription_id VARCHAR(255),
  stripe_invoice_id VARCHAR(255),
  current_period_start TIMESTAMP,
  current_period_end TIMESTAMP,
  cancelled_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Company admins/users
CREATE TABLE IF NOT EXISTS company_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL DEFAULT 'admin',
  permissions JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(company_id, user_id),
  CONSTRAINT valid_role CHECK (role IN ('owner', 'admin', 'dispatcher', 'viewer'))
);

-- Pricing plans configuration
CREATE TABLE IF NOT EXISTS pricing_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tier VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  monthly_price DECIMAL(10,2) NOT NULL,
  annual_price DECIMAL(10,2),
  max_drivers INTEGER NOT NULL,
  features JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Company analytics/metrics
CREATE TABLE IF NOT EXISTS company_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  total_rides INTEGER DEFAULT 0,
  completed_rides INTEGER DEFAULT 0,
  cancelled_rides INTEGER DEFAULT 0,
  total_revenue DECIMAL(10,2) DEFAULT 0,
  active_drivers INTEGER DEFAULT 0,
  average_rating DECIMAL(3,2),
  average_ride_duration INTEGER,
  average_ride_distance DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(company_id, date)
);

-- Update drivers table to link to companies AND support 1099 drivers
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES companies(id) ON DELETE CASCADE;
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS employee_id VARCHAR(50);
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS hire_date DATE;
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS driver_status VARCHAR(20) DEFAULT 'active';
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS driver_type VARCHAR(20) DEFAULT 'independent';
-- driver_type: 'company' (B2B employee) or 'independent' (1099 contractor)

-- Update rides table to track company AND commission
ALTER TABLE rides ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES companies(id);
ALTER TABLE rides ADD COLUMN IF NOT EXISTS commission_rate DECIMAL(5,2) DEFAULT 9.00;
ALTER TABLE rides ADD COLUMN IF NOT EXISTS platform_fee DECIMAL(10,2) DEFAULT 0.00;
ALTER TABLE rides ADD COLUMN IF NOT EXISTS driver_earnings DECIMAL(10,2) DEFAULT 0.00;

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_companies_slug ON companies(slug);
CREATE INDEX IF NOT EXISTS idx_companies_stripe_customer ON companies(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_companies_subscription_status ON companies(subscription_status);
CREATE INDEX IF NOT EXISTS idx_company_subscriptions_company_id ON company_subscriptions(company_id);
CREATE INDEX IF NOT EXISTS idx_company_users_company_id ON company_users(company_id);
CREATE INDEX IF NOT EXISTS idx_company_users_user_id ON company_users(user_id);
CREATE INDEX IF NOT EXISTS idx_company_metrics_company_date ON company_metrics(company_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_drivers_company_id ON drivers(company_id);
CREATE INDEX IF NOT EXISTS idx_rides_company_id ON rides(company_id);

-- Insert default pricing plans
INSERT INTO pricing_plans (tier, name, description, monthly_price, annual_price, max_drivers, features, sort_order) VALUES
('starter', 'Starter Plan', 'Perfect for small operators with 1-5 vehicles', 99.00, 990.00, 5, 
  '{
    "unlimited_rides": true,
    "basic_dispatch": true,
    "payment_processing": true,
    "basic_analytics": true,
    "email_support": true,
    "mobile_apps": true,
    "real_time_tracking": true
  }'::jsonb, 1),
  
('professional', 'Professional Plan', 'Ideal for growing fleets with 6-25 vehicles', 299.00, 2990.00, 25,
  '{
    "unlimited_rides": true,
    "advanced_dispatch": true,
    "multi_stop": true,
    "scheduled_rides": true,
    "corporate_accounts": true,
    "advanced_analytics": true,
    "priority_support": true,
    "custom_branding": true,
    "driver_app": true,
    "customer_app": true,
    "payment_processing": true,
    "real_time_tracking": true,
    "route_optimization": true
  }'::jsonb, 2),
  
('enterprise', 'Enterprise Plan', 'For large operators with 26-100 vehicles', 799.00, 7990.00, 100,
  '{
    "unlimited_rides": true,
    "full_white_label": true,
    "api_access": true,
    "custom_integrations": true,
    "dedicated_manager": true,
    "24_7_support": true,
    "multi_location": true,
    "custom_features": true,
    "advanced_analytics": true,
    "driver_app": true,
    "customer_app": true,
    "payment_processing": true,
    "real_time_tracking": true,
    "route_optimization": true,
    "custom_domain": true,
    "sso": true
  }'::jsonb, 3),
  
('custom', 'Custom Plan', 'Enterprise fleets with 100+ vehicles - Contact sales', 0.00, 0.00, 999999,
  '{
    "everything": true,
    "custom_pricing": true,
    "on_premise_option": true,
    "custom_development": true,
    "sla_guarantee": true,
    "white_glove_onboarding": true,
    "unlimited_drivers": true,
    "unlimited_locations": true
  }'::jsonb, 4)
ON CONFLICT (tier) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  monthly_price = EXCLUDED.monthly_price,
  annual_price = EXCLUDED.annual_price,
  max_drivers = EXCLUDED.max_drivers,
  features = EXCLUDED.features,
  sort_order = EXCLUDED.sort_order,
  updated_at = NOW();

-- Function to update company metrics daily
CREATE OR REPLACE FUNCTION update_company_metrics()
RETURNS void AS $$
DECLARE
  company_record RECORD;
BEGIN
  FOR company_record IN SELECT id FROM companies WHERE subscription_status = 'active' LOOP
    INSERT INTO company_metrics (company_id, date, total_rides, completed_rides, cancelled_rides, total_revenue, active_drivers, average_rating)
    SELECT 
      company_record.id,
      CURRENT_DATE,
      COUNT(*),
      COUNT(*) FILTER (WHERE status = 'completed'),
      COUNT(*) FILTER (WHERE status = 'cancelled'),
      SUM(final_amount) FILTER (WHERE status = 'completed'),
      (SELECT COUNT(DISTINCT driver_id) FROM rides WHERE company_id = company_record.id AND created_at >= CURRENT_DATE),
      AVG(r.rating)
    FROM rides
    LEFT JOIN ride_ratings r ON rides.id = r.ride_id
    WHERE rides.company_id = company_record.id
      AND rides.created_at >= CURRENT_DATE
      AND rides.created_at < CURRENT_DATE + INTERVAL '1 day'
    ON CONFLICT (company_id, date) DO UPDATE SET
      total_rides = EXCLUDED.total_rides,
      completed_rides = EXCLUDED.completed_rides,
      cancelled_rides = EXCLUDED.cancelled_rides,
      total_revenue = EXCLUDED.total_revenue,
      active_drivers = EXCLUDED.active_drivers,
      average_rating = EXCLUDED.average_rating;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Function to check if company is within driver limit
CREATE OR REPLACE FUNCTION check_driver_limit()
RETURNS TRIGGER AS $$
DECLARE
  company_max_drivers INTEGER;
  current_driver_count INTEGER;
BEGIN
  -- Get company's max drivers
  SELECT max_drivers INTO company_max_drivers
  FROM companies
  WHERE id = NEW.company_id;
  
  -- Count current active drivers
  SELECT COUNT(*) INTO current_driver_count
  FROM drivers
  WHERE company_id = NEW.company_id
    AND driver_status = 'active';
  
  -- Check if adding this driver would exceed limit
  IF current_driver_count >= company_max_drivers THEN
    RAISE EXCEPTION 'Company has reached maximum driver limit of %', company_max_drivers;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to enforce driver limits
DROP TRIGGER IF EXISTS trigger_check_driver_limit ON drivers;
CREATE TRIGGER trigger_check_driver_limit
  BEFORE INSERT OR UPDATE ON drivers
  FOR EACH ROW
  WHEN (NEW.driver_status = 'active' AND NEW.company_id IS NOT NULL)
  EXECUTE FUNCTION check_driver_limit();

-- Function to update company updated_at timestamp
CREATE OR REPLACE FUNCTION update_company_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update company timestamp
DROP TRIGGER IF EXISTS trigger_update_company_timestamp ON companies;
CREATE TRIGGER trigger_update_company_timestamp
  BEFORE UPDATE ON companies
  FOR EACH ROW
  EXECUTE FUNCTION update_company_timestamp();

-- Function to automatically set company_id and calculate commission on rides
CREATE OR REPLACE FUNCTION set_ride_company_and_commission()
RETURNS TRIGGER AS $$
DECLARE
  driver_record RECORD;
BEGIN
  -- If driver is assigned, get their info
  IF NEW.driver_id IS NOT NULL THEN
    SELECT company_id, driver_type INTO driver_record
    FROM drivers
    WHERE id = NEW.driver_id;

    -- Set company_id
    NEW.company_id := driver_record.company_id;

    -- Calculate commission based on driver type
    IF driver_record.driver_type = 'independent' THEN
      -- 1099 driver - charge 9% commission
      NEW.commission_rate := 9.00;
      NEW.platform_fee := (NEW.final_amount * 0.09);
      NEW.driver_earnings := (NEW.final_amount - NEW.platform_fee);
    ELSE
      -- Company driver - no commission
      NEW.commission_rate := 0.00;
      NEW.platform_fee := 0.00;
      NEW.driver_earnings := NEW.final_amount;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-set company_id and commission on rides
DROP TRIGGER IF EXISTS trigger_set_ride_company_id ON rides;
DROP TRIGGER IF EXISTS trigger_set_ride_company_and_commission ON rides;
CREATE TRIGGER trigger_set_ride_company_and_commission
  BEFORE INSERT OR UPDATE ON rides
  FOR EACH ROW
  WHEN (NEW.driver_id IS NOT NULL AND NEW.final_amount IS NOT NULL)
  EXECUTE FUNCTION set_ride_company_and_commission();

-- Create view for company dashboard stats
CREATE OR REPLACE VIEW company_dashboard_stats AS
SELECT 
  c.id as company_id,
  c.name as company_name,
  c.plan_tier,
  c.subscription_status,
  COUNT(DISTINCT d.id) as total_drivers,
  COUNT(DISTINCT d.id) FILTER (WHERE d.driver_status = 'active') as active_drivers,
  COUNT(DISTINCT r.id) FILTER (WHERE r.created_at >= CURRENT_DATE) as rides_today,
  COUNT(DISTINCT r.id) FILTER (WHERE r.created_at >= CURRENT_DATE - INTERVAL '7 days') as rides_this_week,
  COUNT(DISTINCT r.id) FILTER (WHERE r.created_at >= CURRENT_DATE - INTERVAL '30 days') as rides_this_month,
  SUM(r.final_amount) FILTER (WHERE r.status = 'completed' AND r.created_at >= CURRENT_DATE) as revenue_today,
  SUM(r.final_amount) FILTER (WHERE r.status = 'completed' AND r.created_at >= CURRENT_DATE - INTERVAL '30 days') as revenue_this_month,
  AVG(rr.rating) FILTER (WHERE r.created_at >= CURRENT_DATE - INTERVAL '30 days') as average_rating_30d
FROM companies c
LEFT JOIN drivers d ON c.id = d.company_id
LEFT JOIN rides r ON c.id = r.company_id
LEFT JOIN ride_ratings rr ON r.id = rr.ride_id
GROUP BY c.id, c.name, c.plan_tier, c.subscription_status;

-- Create view for revenue breakdown (B2B vs Consumer)
CREATE OR REPLACE VIEW revenue_breakdown AS
SELECT
  DATE_TRUNC('month', r.created_at) as month,

  -- B2B Revenue (from subscriptions)
  COUNT(DISTINCT CASE WHEN d.driver_type = 'company' THEN c.id END) as b2b_companies,
  SUM(CASE WHEN d.driver_type = 'company' THEN c.monthly_price ELSE 0 END) as b2b_monthly_revenue,

  -- Consumer Revenue (from commissions)
  COUNT(DISTINCT CASE WHEN d.driver_type = 'independent' THEN r.id END) as consumer_rides,
  SUM(CASE WHEN d.driver_type = 'independent' THEN r.platform_fee ELSE 0 END) as consumer_commission_revenue,

  -- Combined
  SUM(CASE WHEN d.driver_type = 'company' THEN c.monthly_price ELSE 0 END) +
  SUM(CASE WHEN d.driver_type = 'independent' THEN r.platform_fee ELSE 0 END) as total_revenue,

  -- Driver counts
  COUNT(DISTINCT CASE WHEN d.driver_type = 'company' THEN d.id END) as company_drivers,
  COUNT(DISTINCT CASE WHEN d.driver_type = 'independent' THEN d.id END) as independent_drivers,

  -- Ride counts
  COUNT(CASE WHEN d.driver_type = 'company' THEN r.id END) as b2b_rides,
  COUNT(CASE WHEN d.driver_type = 'independent' THEN r.id END) as independent_rides
FROM rides r
LEFT JOIN drivers d ON r.driver_id = d.id
LEFT JOIN companies c ON d.company_id = c.id
WHERE r.status = 'completed'
GROUP BY DATE_TRUNC('month', r.created_at)
ORDER BY month DESC;

-- Create view for driver earnings comparison
CREATE OR REPLACE VIEW driver_earnings_comparison AS
SELECT
  d.id as driver_id,
  d.driver_type,
  d.company_id,
  COUNT(r.id) as total_rides,
  SUM(r.final_amount) as total_fares,
  SUM(r.platform_fee) as total_platform_fees,
  SUM(r.driver_earnings) as total_driver_earnings,
  AVG(r.commission_rate) as avg_commission_rate,
  CASE
    WHEN d.driver_type = 'independent' THEN
      (SUM(r.driver_earnings) / NULLIF(SUM(r.final_amount), 0) * 100)
    ELSE 100.0
  END as earnings_percentage
FROM drivers d
LEFT JOIN rides r ON d.id = r.driver_id AND r.status = 'completed'
WHERE r.created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY d.id, d.driver_type, d.company_id;

-- Create view for 1099 driver metrics
CREATE OR REPLACE VIEW independent_driver_metrics AS
SELECT
  DATE_TRUNC('day', r.created_at) as date,
  COUNT(DISTINCT d.id) as active_drivers,
  COUNT(r.id) as total_rides,
  AVG(r.final_amount) as avg_fare,
  SUM(r.final_amount) as total_fares,
  SUM(r.platform_fee) as platform_revenue,
  SUM(r.driver_earnings) as driver_earnings,
  AVG(r.commission_rate) as avg_commission_rate
FROM rides r
JOIN drivers d ON r.driver_id = d.id
WHERE d.driver_type = 'independent'
  AND r.status = 'completed'
GROUP BY DATE_TRUNC('day', r.created_at)
ORDER BY date DESC;

-- Function to calculate projected monthly revenue
CREATE OR REPLACE FUNCTION calculate_projected_monthly_revenue()
RETURNS TABLE(
  b2b_saas_revenue DECIMAL(10,2),
  consumer_commission_revenue DECIMAL(10,2),
  total_projected_revenue DECIMAL(10,2)
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    -- B2B SaaS: Sum of all active company subscriptions
    COALESCE(SUM(c.monthly_price), 0) as b2b_saas_revenue,

    -- Consumer: Average daily commission * 30 days
    COALESCE(
      (SELECT AVG(daily_commission) * 30
       FROM (
         SELECT DATE_TRUNC('day', created_at) as day, SUM(platform_fee) as daily_commission
         FROM rides
         WHERE driver_id IN (SELECT id FROM drivers WHERE driver_type = 'independent')
           AND status = 'completed'
           AND created_at >= CURRENT_DATE - INTERVAL '30 days'
         GROUP BY DATE_TRUNC('day', created_at)
       ) daily_stats),
    0) as consumer_commission_revenue,

    -- Total
    COALESCE(SUM(c.monthly_price), 0) +
    COALESCE(
      (SELECT AVG(daily_commission) * 30
       FROM (
         SELECT DATE_TRUNC('day', created_at) as day, SUM(platform_fee) as daily_commission
         FROM rides
         WHERE driver_id IN (SELECT id FROM drivers WHERE driver_type = 'independent')
           AND status = 'completed'
           AND created_at >= CURRENT_DATE - INTERVAL '30 days'
         GROUP BY DATE_TRUNC('day', created_at)
       ) daily_stats),
    0) as total_projected_revenue
  FROM companies c
  WHERE c.subscription_status = 'active';
END;
$$ LANGUAGE plpgsql;

-- Grant permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO postgres;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO postgres;
GRANT SELECT ON company_dashboard_stats TO postgres;
GRANT SELECT ON revenue_breakdown TO postgres;
GRANT SELECT ON driver_earnings_comparison TO postgres;
GRANT SELECT ON independent_driver_metrics TO postgres;

-- Migration complete
SELECT 'Hybrid B2B + Consumer model tables created successfully' AS status;

