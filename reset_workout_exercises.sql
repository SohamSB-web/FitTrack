-- Reset Workout Plan Exercises with Updated Counts
-- This will clear existing workout plan exercises and re-apply them with correct counts

-- First, clear existing workout plan exercises for the default plans
DELETE FROM workout_plan_exercises 
WHERE workout_plan_id IN (
  SELECT id FROM workout_plans WHERE is_custom = false
);

-- Deactivate any active plans temporarily to avoid conflicts
UPDATE user_active_plans SET is_active = false 
WHERE workout_plan_id IN (
  SELECT id FROM workout_plans WHERE is_custom = false
);

-- Now re-insert with updated counts
-- Beginner Full Body Plan (3 days per week: Mon/Wed/Fri = 1/3/5) - 12 exercises
INSERT INTO workout_plan_exercises (workout_plan_id, exercise_id, sets, reps, day_of_week, order_index)
SELECT 
  (SELECT id FROM workout_plans WHERE name = 'Beginner Full Body'),
  e.id,
  3,
  CASE e.name
    WHEN 'Plank' THEN 30 -- 30 seconds
    WHEN 'Jumping Jacks' THEN 20
    ELSE 15
  END,
  day,
  ord
FROM (VALUES
  -- Monday
  ((SELECT id FROM exercises WHERE name = 'Push-ups'), 1, 1),
  ((SELECT id FROM exercises WHERE name = 'Bodyweight Squats'), 1, 2),
  ((SELECT id FROM exercises WHERE name = 'Plank'), 1, 3),
  ((SELECT id FROM exercises WHERE name = 'Lunges'), 1, 4),
  
  -- Wednesday  
  ((SELECT id FROM exercises WHERE name = 'Mountain Climbers'), 3, 1),
  ((SELECT id FROM exercises WHERE name = 'Bodyweight Squats'), 3, 2),
  ((SELECT id FROM exercises WHERE name = 'Push-ups'), 3, 3),
  ((SELECT id FROM exercises WHERE name = 'Jumping Jacks'), 3, 4),
  
  -- Friday
  ((SELECT id FROM exercises WHERE name = 'Lunges'), 5, 1),
  ((SELECT id FROM exercises WHERE name = 'Plank'), 5, 2),
  ((SELECT id FROM exercises WHERE name = 'Push-ups'), 5, 3),
  ((SELECT id FROM exercises WHERE name = 'Mountain Climbers'), 5, 4)
) AS v(id, day, ord), exercises e
WHERE e.id = v.id;

-- Intermediate Strength Plan (4 days per week: Mon/Tue/Thu/Fri = 1/2/4/5) - 16 exercises
INSERT INTO workout_plan_exercises (workout_plan_id, exercise_id, sets, reps, day_of_week, order_index)
SELECT 
  (SELECT id FROM workout_plans WHERE name = 'Intermediate Strength'),
  e.id,
  CASE e.name
    WHEN 'Barbell Squat' THEN 4
    WHEN 'Dumbbell Bench Press' THEN 4
    ELSE 3
  END,
  CASE e.name
    WHEN 'Barbell Squat' THEN 8
    WHEN 'Romanian Deadlift' THEN 10
    WHEN 'Dumbbell Curl' THEN 12
    WHEN 'Tricep Dips' THEN 10
    WHEN 'Plank' THEN 30 -- 30 seconds hold
    ELSE 12
  END,
  day,
  ord
FROM (VALUES
  -- Monday - Upper Body (4 exercises)
  ((SELECT id FROM exercises WHERE name = 'Dumbbell Bench Press'), 1, 1),
  ((SELECT id FROM exercises WHERE name = 'Dumbbell Rows'), 1, 2),
  ((SELECT id FROM exercises WHERE name = 'Overhead Press'), 1, 3),
  ((SELECT id FROM exercises WHERE name = 'Tricep Dips'), 1, 4),
  
  -- Tuesday - Lower Body (4 exercises)
  ((SELECT id FROM exercises WHERE name = 'Barbell Squat'), 2, 1),
  ((SELECT id FROM exercises WHERE name = 'Romanian Deadlift'), 2, 2),
  ((SELECT id FROM exercises WHERE name = 'Lunges'), 2, 3),
  ((SELECT id FROM exercises WHERE name = 'Plank'), 2, 4),
  
  -- Thursday - Upper Body (4 exercises)
  ((SELECT id FROM exercises WHERE name = 'Pull-ups'), 4, 1),
  ((SELECT id FROM exercises WHERE name = 'Dumbbell Bench Press'), 4, 2),
  ((SELECT id FROM exercises WHERE name = 'Dumbbell Curl'), 4, 3),
  ((SELECT id FROM exercises WHERE name = 'Overhead Press'), 4, 4),
  
  -- Friday - Lower Body (4 exercises)
  ((SELECT id FROM exercises WHERE name = 'Barbell Squat'), 5, 1),
  ((SELECT id FROM exercises WHERE name = 'Romanian Deadlift'), 5, 2),
  ((SELECT id FROM exercises WHERE name = 'Bodyweight Squats'), 5, 3),
  ((SELECT id FROM exercises WHERE name = 'Mountain Climbers'), 5, 4)
) AS v(id, day, ord), exercises e
WHERE e.id = v.id;

-- Advanced HIIT Plan (5 days per week: Mon-Fri = 1-5) - 20 exercises (keeping original)
INSERT INTO workout_plan_exercises (workout_plan_id, exercise_id, sets, reps, day_of_week, order_index)
SELECT 
  (SELECT id FROM workout_plans WHERE name = 'Advanced HIIT'),
  e.id,
  4,
  CASE e.name
    WHEN 'Burpees' THEN 15
    WHEN 'Box Jumps' THEN 12
    WHEN 'Muscle-ups' THEN 5
    ELSE 20
  END,
  day,
  ord
FROM (VALUES
  -- Monday - Full Body Circuit
  ((SELECT id FROM exercises WHERE name = 'Burpees'), 1, 1),
  ((SELECT id FROM exercises WHERE name = 'Box Jumps'), 1, 2),
  ((SELECT id FROM exercises WHERE name = 'Mountain Climbers'), 1, 3),
  ((SELECT id FROM exercises WHERE name = 'Jumping Jacks'), 1, 4),
  
  -- Tuesday - Upper Body Power
  ((SELECT id FROM exercises WHERE name = 'Muscle-ups'), 2, 1),
  ((SELECT id FROM exercises WHERE name = 'Handstand Push-ups'), 2, 2),
  ((SELECT id FROM exercises WHERE name = 'Pull-ups'), 2, 3),
  ((SELECT id FROM exercises WHERE name = 'Push-ups'), 2, 4),
  
  -- Wednesday - Lower Body Explosive
  ((SELECT id FROM exercises WHERE name = 'Box Jumps'), 3, 1),
  ((SELECT id FROM exercises WHERE name = 'Pistol Squats'), 3, 2),
  ((SELECT id FROM exercises WHERE name = 'Burpees'), 3, 3),
  ((SELECT id FROM exercises WHERE name = 'Lunges'), 3, 4),
  
  -- Thursday - Cardio Blast
  ((SELECT id FROM exercises WHERE name = 'Burpees'), 4, 1),
  ((SELECT id FROM exercises WHERE name = 'Mountain Climbers'), 4, 2),
  ((SELECT id FROM exercises WHERE name = 'Jumping Jacks'), 4, 3),
  ((SELECT id FROM exercises WHERE name = 'Box Jumps'), 4, 4),
  
  -- Friday - Full Body Finisher
  ((SELECT id FROM exercises WHERE name = 'Barbell Deadlift'), 5, 1),
  ((SELECT id FROM exercises WHERE name = 'Burpees'), 5, 2),
  ((SELECT id FROM exercises WHERE name = 'Pull-ups'), 5, 3),
  ((SELECT id FROM exercises WHERE name = 'Box Jumps'), 5, 4)
) AS v(id, day, ord), exercises e
WHERE e.id = v.id;

-- Verify the updated counts
SELECT 
  wp.name, 
  wp.difficulty,
  COUNT(wpe.id) as exercise_count
FROM workout_plans wp
LEFT JOIN workout_plan_exercises wpe ON wp.id = wpe.workout_plan_id
WHERE wp.is_custom = false
GROUP BY wp.id, wp.name, wp.difficulty
ORDER BY 
  CASE wp.difficulty 
    WHEN 'beginner' THEN 1 
    WHEN 'intermediate' THEN 2 
    WHEN 'advanced' THEN 3 
  END;