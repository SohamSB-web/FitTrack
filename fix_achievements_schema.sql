-- Fix achievements table schema to match the application code
-- This script migrates from achievement_type to achievement_id and adds points column

-- Step 1: Add missing columns to achievements table
ALTER TABLE achievements 
ADD COLUMN IF NOT EXISTS achievement_id VARCHAR(100),
ADD COLUMN IF NOT EXISTS points INTEGER DEFAULT 0;

-- Step 2: Migrate existing data from achievement_type to achievement_id
UPDATE achievements 
SET achievement_id = achievement_type 
WHERE achievement_id IS NULL AND achievement_type IS NOT NULL;

-- Step 3: Drop the old achievement_type column
ALTER TABLE achievements DROP COLUMN IF EXISTS achievement_type;

-- Step 4: Make achievement_id NOT NULL if it isn't already
ALTER TABLE achievements ALTER COLUMN achievement_id SET NOT NULL;

-- Step 5: Verify the table structure
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'achievements' 
ORDER BY ordinal_position;
