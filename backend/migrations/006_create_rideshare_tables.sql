-- Migration: Create Rideshare Tables
-- Description: Add tables for rideshare functionality (rides, drivers, ratings, etc.)

-- Drivers table
CREATE TABLE IF NOT EXISTS drivers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  rating DECIMAL(3, 2) DEFAULT 5.00,
  total_rides INTEGER DEFAULT 0,
  vehicle JSONB NOT NULL, -- {make, model, color, plate, year}
  current_location JSONB, -- {latitude, longitude}
  photo_url TEXT,
  status VARCHAR(20) DEFAULT 'offline', -- offline, online, on_ride
  license_number VARCHAR(50),
  license_expiry DATE,
  insurance_policy VARCHAR(100),
  insurance_expiry DATE,
  background_check_status VARCHAR(20) DEFAULT 'pending',
  background_check_date DATE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_active_at TIMESTAMP
);

-- Rides table
CREATE TABLE IF NOT EXISTS rides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  driver_id UUID REFERENCES drivers(id) ON DELETE SET NULL,
  pickup_location JSONB NOT NULL, -- {latitude, longitude, address}
  destination_location JSONB NOT NULL, -- {latitude, longitude, address}
  stops JSONB[], -- Array of {latitude, longitude, address}
  ride_type VARCHAR(20) NOT NULL, -- economy, premium, xl
  status VARCHAR(20) NOT NULL, -- searching, matched, arriving, in-progress, completed, cancelled
  pricing JSONB NOT NULL, -- Full pricing breakdown
  estimated_arrival VARCHAR(20),
  start_time TIMESTAMP,
  end_time TIMESTAMP,
  actual_distance DECIMAL(10, 2),
  actual_duration INTEGER, -- in minutes
  tip DECIMAL(10, 2) DEFAULT 0,
  cancellation_fee DECIMAL(10, 2) DEFAULT 0,
  promo_code VARCHAR(50),
  discount_amount DECIMAL(10, 2) DEFAULT 0,
  final_amount DECIMAL(10, 2),
  payment_method VARCHAR(50),
  payment_status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Ride ratings table
CREATE TABLE IF NOT EXISTS ride_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id UUID REFERENCES rides(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  driver_id UUID REFERENCES drivers(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  feedback TEXT,
  tags TEXT[], -- Array of tags like 'clean', 'friendly', 'safe'
  created_at TIMESTAMP DEFAULT NOW()
);

-- Scheduled rides table
CREATE TABLE IF NOT EXISTS scheduled_rides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  pickup_location JSONB NOT NULL,
  destination_location JSONB NOT NULL,
  scheduled_time TIMESTAMP NOT NULL,
  ride_type VARCHAR(20) NOT NULL,
  status VARCHAR(20) DEFAULT 'scheduled', -- scheduled, cancelled, converted
  ride_id UUID REFERENCES rides(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Saved places table
CREATE TABLE IF NOT EXISTS saved_places (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL, -- Home, Work, etc.
  location JSONB NOT NULL, -- {latitude, longitude, address}
  icon VARCHAR(50), -- home, work, star, etc.
  created_at TIMESTAMP DEFAULT NOW()
);

-- Favorite drivers table
CREATE TABLE IF NOT EXISTS favorite_drivers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  driver_id UUID REFERENCES drivers(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, driver_id)
);

-- Ride split requests table
CREATE TABLE IF NOT EXISTS ride_split_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id UUID REFERENCES rides(id) ON DELETE CASCADE,
  requester_id UUID REFERENCES users(id) ON DELETE CASCADE,
  recipient_email VARCHAR(255) NOT NULL,
  recipient_name VARCHAR(255),
  amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending', -- pending, accepted, declined, expired
  created_at TIMESTAMP DEFAULT NOW(),
  responded_at TIMESTAMP
);

-- Promo codes table
CREATE TABLE IF NOT EXISTS promo_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  discount_type VARCHAR(20) NOT NULL, -- percentage, fixed
  discount_value DECIMAL(10, 2) NOT NULL,
  max_uses INTEGER,
  current_uses INTEGER DEFAULT 0,
  valid_from TIMESTAMP DEFAULT NOW(),
  valid_until TIMESTAMP,
  min_ride_amount DECIMAL(10, 2),
  ride_types TEXT[], -- Array of applicable ride types
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- User promo code usage table
CREATE TABLE IF NOT EXISTS user_promo_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  promo_code_id UUID REFERENCES promo_codes(id) ON DELETE CASCADE,
  ride_id UUID REFERENCES rides(id) ON DELETE CASCADE,
  discount_amount DECIMAL(10, 2) NOT NULL,
  used_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, promo_code_id)
);

-- Driver earnings table
CREATE TABLE IF NOT EXISTS driver_earnings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID REFERENCES drivers(id) ON DELETE CASCADE,
  ride_id UUID REFERENCES rides(id) ON DELETE CASCADE,
  base_earnings DECIMAL(10, 2) NOT NULL,
  tip_amount DECIMAL(10, 2) DEFAULT 0,
  bonus_amount DECIMAL(10, 2) DEFAULT 0,
  total_earnings DECIMAL(10, 2) NOT NULL,
  payout_status VARCHAR(20) DEFAULT 'pending', -- pending, processing, paid
  payout_date DATE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Ride events table (for tracking ride lifecycle)
CREATE TABLE IF NOT EXISTS ride_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id UUID REFERENCES rides(id) ON DELETE CASCADE,
  event_type VARCHAR(50) NOT NULL, -- requested, matched, driver_arrived, started, completed, cancelled
  event_data JSONB,
  location JSONB, -- {latitude, longitude}
  created_at TIMESTAMP DEFAULT NOW()
);

-- Emergency contacts table
CREATE TABLE IF NOT EXISTS emergency_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  relationship VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

-- SOS alerts table
CREATE TABLE IF NOT EXISTS sos_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id UUID REFERENCES rides(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  location JSONB NOT NULL,
  status VARCHAR(20) DEFAULT 'active', -- active, resolved, false_alarm
  emergency_services_notified BOOLEAN DEFAULT false,
  contacts_notified BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  resolved_at TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_rides_user_id ON rides(user_id);
CREATE INDEX IF NOT EXISTS idx_rides_driver_id ON rides(driver_id);
CREATE INDEX IF NOT EXISTS idx_rides_status ON rides(status);
CREATE INDEX IF NOT EXISTS idx_rides_created_at ON rides(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_drivers_status ON drivers(status);
CREATE INDEX IF NOT EXISTS idx_drivers_location ON drivers USING GIN (current_location);
CREATE INDEX IF NOT EXISTS idx_ride_ratings_driver_id ON ride_ratings(driver_id);
CREATE INDEX IF NOT EXISTS idx_scheduled_rides_user_id ON scheduled_rides(user_id);
CREATE INDEX IF NOT EXISTS idx_scheduled_rides_scheduled_time ON scheduled_rides(scheduled_time);
CREATE INDEX IF NOT EXISTS idx_saved_places_user_id ON saved_places(user_id);
CREATE INDEX IF NOT EXISTS idx_favorite_drivers_user_id ON favorite_drivers(user_id);
CREATE INDEX IF NOT EXISTS idx_ride_events_ride_id ON ride_events(ride_id);
CREATE INDEX IF NOT EXISTS idx_driver_earnings_driver_id ON driver_earnings(driver_id);
CREATE INDEX IF NOT EXISTS idx_driver_earnings_payout_status ON driver_earnings(payout_status);

-- Create function to update driver rating
CREATE OR REPLACE FUNCTION update_driver_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE drivers
  SET rating = (
    SELECT AVG(rating)
    FROM ride_ratings
    WHERE driver_id = NEW.driver_id
  ),
  total_rides = (
    SELECT COUNT(*)
    FROM rides
    WHERE driver_id = NEW.driver_id AND status = 'completed'
  )
  WHERE id = NEW.driver_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic driver rating update
DROP TRIGGER IF EXISTS trigger_update_driver_rating ON ride_ratings;
CREATE TRIGGER trigger_update_driver_rating
  AFTER INSERT ON ride_ratings
  FOR EACH ROW
  EXECUTE FUNCTION update_driver_rating();

-- Create function to update ride final amount
CREATE OR REPLACE FUNCTION calculate_ride_final_amount()
RETURNS TRIGGER AS $$
BEGIN
  NEW.final_amount = (NEW.pricing->>'total')::DECIMAL + COALESCE(NEW.tip, 0) - COALESCE(NEW.discount_amount, 0);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic final amount calculation
DROP TRIGGER IF EXISTS trigger_calculate_final_amount ON rides;
CREATE TRIGGER trigger_calculate_final_amount
  BEFORE INSERT OR UPDATE ON rides
  FOR EACH ROW
  EXECUTE FUNCTION calculate_ride_final_amount();

-- Insert sample promo codes
INSERT INTO promo_codes (code, description, discount_type, discount_value, max_uses, valid_until)
VALUES 
  ('FIRST10', 'First ride 10% off', 'percentage', 10, 1000, NOW() + INTERVAL '30 days'),
  ('SAVE5', '$5 off any ride', 'fixed', 5, 500, NOW() + INTERVAL '30 days'),
  ('PREMIUM20', '20% off premium rides', 'percentage', 20, 200, NOW() + INTERVAL '14 days')
ON CONFLICT (code) DO NOTHING;

-- Grant permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO postgres;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO postgres;

-- Migration complete
SELECT 'Rideshare tables created successfully' AS status;

