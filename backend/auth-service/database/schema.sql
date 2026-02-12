-- FitTrack Database Schema
-- PostgreSQL Database Setup

-- ============================================
-- STEP 1: Create Database (run separately)
-- ============================================
-- CREATE DATABASE fittrack;
-- Then connect: \c fittrack

-- ============================================
-- STEP 2: Create Users Table
-- ============================================

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  password VARCHAR(255),
  google_id VARCHAR(255) UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT check_email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- ============================================
-- STEP 3: Create Indexes for Performance
-- ============================================

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id) WHERE google_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at DESC);

-- ============================================
-- STEP 4: Create Updated At Trigger
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- STEP 5: Verify Installation
-- ============================================

-- Check if table exists and view structure
-- \d users

-- View all users (should be empty initially)
-- SELECT id, email, name, created_at FROM users;

-- ============================================
-- STEP 6: Sample Data (Optional - for testing)
-- ============================================

-- Uncomment to insert test user
-- INSERT INTO users (email, name, password) 
-- VALUES ('test@example.com', 'Test User', '$2a$10$abcdefghijklmnopqrstuvwxyz123456789');

-- ============================================
-- Useful Queries
-- ============================================

-- Count total users
-- SELECT COUNT(*) as total_users FROM users;

-- Find users by email
-- SELECT * FROM users WHERE email = 'your-email@example.com';

-- Recent registrations
-- SELECT id, email, name, created_at FROM users ORDER BY created_at DESC LIMIT 10;

-- Clean up (WARNING: Deletes all data)
-- TRUNCATE TABLE users RESTART IDENTITY CASCADE;
