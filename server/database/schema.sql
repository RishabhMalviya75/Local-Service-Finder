-- Enable PostGIS extension for geospatial querying
CREATE EXTENSION IF NOT EXISTS postgis;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(50) UNIQUE NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('CUSTOMER', 'PROVIDER', 'ADMIN')),
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Customer Profiles Table
CREATE TABLE IF NOT EXISTS customer_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  address TEXT,
  default_radius_km DECIMAL(5, 2) DEFAULT 5.0
);

-- 3. Provider Profiles Table
CREATE TABLE IF NOT EXISTS provider_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  is_available BOOLEAN DEFAULT true,
  travel_radius_km DECIMAL(5, 2) DEFAULT 10.0,
  rating DECIMAL(3, 2) DEFAULT 5.00,
  total_reviews INT DEFAULT 0,
  is_verified BOOLEAN DEFAULT false,
  skills TEXT[] DEFAULT '{}',
  bio TEXT,
  portfolio_images TEXT[] DEFAULT '{}'
);

-- 4. Provider Locations (PostGIS Point Geometry)
CREATE TABLE IF NOT EXISTS provider_locations (
  provider_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  location GEOMETRY(Point, 4326) NOT NULL,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- PostGIS Spatial Index for lightning-fast radius queries
CREATE INDEX IF NOT EXISTS idx_provider_locations_gix ON provider_locations USING GIST (location);

-- 5. Service Categories Table (with Design-Doc Soft Pastel Tints)
CREATE TABLE IF NOT EXISTS service_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  icon VARCHAR(50) NOT NULL,
  bg_tint VARCHAR(20) NOT NULL, -- Soft pastel background tint
  description TEXT NOT NULL
);

-- 6. Broadcast Requests Table
CREATE TABLE IF NOT EXISTS broadcast_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES service_categories(id),
  description TEXT NOT NULL,
  photo_urls TEXT[] DEFAULT '{}',
  audio_url TEXT,
  radius_km DECIMAL(5, 2) DEFAULT 5.0,
  location GEOMETRY(Point, 4326) NOT NULL,
  status VARCHAR(20) DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'ACCEPTED', 'COMPLETED', 'CANCELLED')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_broadcast_requests_gix ON broadcast_requests USING GIST (location);

-- 7. Bidding Quotes Table
CREATE TABLE IF NOT EXISTS quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES broadcast_requests(id) ON DELETE CASCADE,
  provider_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  price DECIMAL(10, 2) NOT NULL,
  pricing_type VARCHAR(20) NOT NULL CHECK (pricing_type IN ('FIXED', 'HOURLY')),
  notes TEXT,
  status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Jobs & OTP Sessions Table
CREATE TABLE IF NOT EXISTS jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES broadcast_requests(id),
  quote_id UUID NOT NULL REFERENCES quotes(id),
  customer_id UUID NOT NULL REFERENCES users(id),
  provider_id UUID NOT NULL REFERENCES users(id),
  status VARCHAR(20) DEFAULT 'ACCEPTED' CHECK (status IN ('ACCEPTED', 'EN_ROUTE', 'ARRIVED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
  otp_code VARCHAR(4) NOT NULL,
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  total_amount DECIMAL(10, 2) NOT NULL,
  is_paid BOOLEAN DEFAULT false
);

-- 9. Real-time Chat Threads & Messages Table
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id VARCHAR(100) NOT NULL,
  sender_id UUID NOT NULL REFERENCES users(id),
  receiver_id UUID NOT NULL REFERENCES users(id),
  content TEXT NOT NULL,
  media_url TEXT,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_thread ON chat_messages (thread_id, timestamp);

-- 10. KYC Documents Verification Table
CREATE TABLE IF NOT EXISTS kyc_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  id_proof_url TEXT NOT NULL,
  certificate_url TEXT,
  status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT
);

-- 11. Customer Reviews Table
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES users(id),
  provider_id UUID NOT NULL REFERENCES users(id),
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seed Data: Core Service Categories with Urban Company style Soft Pastel Tints
INSERT INTO service_categories (name, slug, icon, bg_tint, description) VALUES
('Plumbing Services', 'plumbing', 'Wrench', '#E0F2FE', 'Emergency pipe leak repair, tap installation & bathroom fitting'),
('Electrical Repair', 'electrical', 'Zap', '#FEF3C7', 'Wiring, circuit breaker repair, fan & light fixture installation'),
('Home Tutoring', 'tutoring', 'BookOpen', '#F3E8FF', 'Subject-specific academic tutoring, test prep & music instruction'),
('Vehicle Mechanic', 'mechanic', 'Car', '#DCFCE7', 'On-demand car/bike roadside assistance, oil change & engine diagnostic'),
('AC Maintenance', 'ac-repair', 'Wind', '#E0E7FF', 'AC deep cleaning, gas refill, compressor repair & installation'),
('Home Cleaning', 'cleaning', 'Sparkles', '#FCE7F3', 'Full house deep cleaning, sofa shampooing & sanitization')
ON CONFLICT (slug) DO NOTHING;
