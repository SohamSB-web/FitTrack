-- Delete all progress logs for User 5 for testing
DELETE FROM progress_logs WHERE user_id = 5;

-- Verify deletion
SELECT COUNT(*) as remaining_logs FROM progress_logs WHERE user_id = 5;

-- Show user 5 profile to confirm it still exists
SELECT id, full_name, weight, target_weight FROM user_profiles WHERE user_id = 5;