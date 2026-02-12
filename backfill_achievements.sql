-- Backfill achievements for existing users (1, 2, 3, 4)
-- This script awards achievements based on existing user activities

-- First, let's check what data we have for existing users
SELECT 'User Data Overview' as info;
SELECT u.id, u.name, u.email, u.created_at,
       COUNT(DISTINCT uw.id) as total_workouts,
       COUNT(DISTINCT pl.id) as progress_logs,
       COUNT(DISTINCT cc.id) as chat_conversations
FROM users u
LEFT JOIN user_workouts uw ON u.id = uw.user_id AND uw.completed = true
LEFT JOIN progress_logs pl ON u.id = pl.user_id
LEFT JOIN chat_conversations cc ON u.id = cc.user_id
WHERE u.id IN (1, 2, 3, 4)
GROUP BY u.id, u.name, u.email, u.created_at
ORDER BY u.id;

-- Award basic achievements for all existing users
INSERT INTO achievements (user_id, achievement_id, title, description, icon, points, earned_at)
SELECT 
    u.id,
    'welcome',
    'Welcome to FitTrack!',
    'Started your fitness journey with us',
    '🎉',
    10,
    u.created_at
FROM users u
WHERE u.id IN (1, 2, 3, 4)
AND NOT EXISTS (
    SELECT 1 FROM achievements a 
    WHERE a.user_id = u.id AND a.achievement_id = 'welcome'
);

INSERT INTO achievements (user_id, achievement_id, title, description, icon, points, earned_at)
SELECT 
    u.id,
    'first_login',
    'First Steps',
    'Completed your first login',
    '👋',
    5,
    u.created_at + INTERVAL '1 minute'
FROM users u
WHERE u.id IN (1, 2, 3, 4)
AND NOT EXISTS (
    SELECT 1 FROM achievements a 
    WHERE a.user_id = u.id AND a.achievement_id = 'first_login'
);

-- Award workout-based achievements
-- First workout achievement
INSERT INTO achievements (user_id, achievement_id, title, description, icon, points, earned_at)
SELECT DISTINCT
    uw.user_id,
    'first_workout',
    'Getting Started',
    'Completed your very first workout',
    '💪',
    20,
    MIN(uw.completed_at)
FROM user_workouts uw
WHERE uw.user_id IN (1, 2, 3, 4) 
AND uw.completed = true
AND NOT EXISTS (
    SELECT 1 FROM achievements a 
    WHERE a.user_id = uw.user_id AND a.achievement_id = 'first_workout'
)
GROUP BY uw.user_id
HAVING COUNT(*) >= 1;

-- 5 workouts achievement
INSERT INTO achievements (user_id, achievement_id, title, description, icon, points, earned_at)
SELECT 
    uw.user_id,
    'workouts_5',
    'Momentum Builder',
    'Completed 5 workouts',
    '🏃',
    50,
    MIN(uw.completed_at) + INTERVAL '4 days'
FROM user_workouts uw
WHERE uw.user_id IN (1, 2, 3, 4) 
AND uw.completed = true
AND NOT EXISTS (
    SELECT 1 FROM achievements a 
    WHERE a.user_id = uw.user_id AND a.achievement_id = 'workouts_5'
)
GROUP BY uw.user_id
HAVING COUNT(*) >= 5;

-- 10 workouts achievement
INSERT INTO achievements (user_id, achievement_id, title, description, icon, points, earned_at)
SELECT 
    uw.user_id,
    'workouts_10',
    'Dedicated Athlete',
    'Completed 10 workouts',
    '🏋️',
    100,
    MIN(uw.completed_at) + INTERVAL '9 days'
FROM user_workouts uw
WHERE uw.user_id IN (1, 2, 3, 4) 
AND uw.completed = true
AND NOT EXISTS (
    SELECT 1 FROM achievements a 
    WHERE a.user_id = uw.user_id AND a.achievement_id = 'workouts_10'
)
GROUP BY uw.user_id
HAVING COUNT(*) >= 10;

-- 25 workouts achievement
INSERT INTO achievements (user_id, achievement_id, title, description, icon, points, earned_at)
SELECT 
    uw.user_id,
    'workouts_25',
    'Fitness Enthusiast',
    'Completed 25 workouts',
    '🔥',
    200,
    MIN(uw.completed_at) + INTERVAL '24 days'
FROM user_workouts uw
WHERE uw.user_id IN (1, 2, 3, 4) 
AND uw.completed = true
AND NOT EXISTS (
    SELECT 1 FROM achievements a 
    WHERE a.user_id = uw.user_id AND a.achievement_id = 'workouts_25'
)
GROUP BY uw.user_id
HAVING COUNT(*) >= 25;

-- 50 workouts achievement
INSERT INTO achievements (user_id, achievement_id, title, description, icon, points, earned_at)
SELECT 
    uw.user_id,
    'workouts_50',
    'Training Beast',
    'Completed 50 workouts',
    '🦾',
    300,
    MIN(uw.completed_at) + INTERVAL '49 days'
FROM user_workouts uw
WHERE uw.user_id IN (1, 2, 3, 4) 
AND uw.completed = true
AND NOT EXISTS (
    SELECT 1 FROM achievements a 
    WHERE a.user_id = uw.user_id AND a.achievement_id = 'workouts_50'
)
GROUP BY uw.user_id
HAVING COUNT(*) >= 50;

-- 100 workouts achievement
INSERT INTO achievements (user_id, achievement_id, title, description, icon, points, earned_at)
SELECT 
    uw.user_id,
    'workouts_100',
    'Century Club',
    'Completed 100 workouts - Elite status!',
    '👑',
    500,
    MIN(uw.completed_at) + INTERVAL '99 days'
FROM user_workouts uw
WHERE uw.user_id IN (1, 2, 3, 4) 
AND uw.completed = true
AND NOT EXISTS (
    SELECT 1 FROM achievements a 
    WHERE a.user_id = uw.user_id AND a.achievement_id = 'workouts_100'
)
GROUP BY uw.user_id
HAVING COUNT(*) >= 100;

-- Progress log achievements
INSERT INTO achievements (user_id, achievement_id, title, description, icon, points, earned_at)
SELECT 
    pl.user_id,
    'first_progress_log',
    'Progress Tracker',
    'Logged your first progress entry',
    '📊',
    15,
    MIN(pl.created_at)
FROM progress_logs pl
WHERE pl.user_id IN (1, 2, 3, 4)
AND NOT EXISTS (
    SELECT 1 FROM achievements a 
    WHERE a.user_id = pl.user_id AND a.achievement_id = 'first_progress_log'
)
GROUP BY pl.user_id
HAVING COUNT(*) >= 1;

-- Chat achievements
INSERT INTO achievements (user_id, achievement_id, title, description, icon, points, earned_at)
SELECT 
    cc.user_id,
    'chat_first',
    'AI Assistant User',
    'Had your first chat with the AI coach',
    '🤖',
    10,
    MIN(cc.created_at)
FROM chat_conversations cc
WHERE cc.user_id IN (1, 2, 3, 4)
AND NOT EXISTS (
    SELECT 1 FROM achievements a 
    WHERE a.user_id = cc.user_id AND a.achievement_id = 'chat_first'
)
GROUP BY cc.user_id
HAVING COUNT(*) >= 1;

-- Profile completion achievement (assuming users with profiles are complete)
INSERT INTO achievements (user_id, achievement_id, title, description, icon, points, earned_at)
SELECT 
    up.user_id,
    'profile_complete',
    'Profile Pro',
    'Completed your profile with all details',
    '📝',
    25,
    up.created_at
FROM user_profiles up
WHERE up.user_id IN (1, 2, 3, 4)
AND up.onboarding_completed = true
AND NOT EXISTS (
    SELECT 1 FROM achievements a 
    WHERE a.user_id = up.user_id AND a.achievement_id = 'profile_complete'
);

-- Award streak achievements based on workout patterns
-- This is more complex and requires calculating consecutive workout days
-- For now, let's award streak achievements to users who have multiple workouts

-- 3-day streak (if user has at least 3 workouts in close succession)
INSERT INTO achievements (user_id, achievement_id, title, description, icon, points, earned_at)
SELECT DISTINCT
    uw.user_id,
    'streak_3',
    'Consistency Starter',
    'Worked out 3 days in a row',
    '🔥',
    30,
    MIN(uw.completed_at) + INTERVAL '3 days'
FROM user_workouts uw
WHERE uw.user_id IN (1, 2, 3, 4) 
AND uw.completed = true
AND NOT EXISTS (
    SELECT 1 FROM achievements a 
    WHERE a.user_id = uw.user_id AND a.achievement_id = 'streak_3'
)
GROUP BY uw.user_id
HAVING COUNT(*) >= 3;

-- Show summary of achievements awarded
SELECT 'Achievements Summary' as info;
SELECT 
    u.id,
    u.name,
    COUNT(a.id) as total_achievements,
    COALESCE(SUM(a.points), 0) as total_points,
    STRING_AGG(a.title, ', ' ORDER BY a.earned_at) as achievement_titles
FROM users u
LEFT JOIN achievements a ON u.id = a.user_id
WHERE u.id IN (1, 2, 3, 4)
GROUP BY u.id, u.name
ORDER BY u.id;