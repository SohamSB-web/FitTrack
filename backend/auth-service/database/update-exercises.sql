-- Update Script: Add new exercises and fix workout plan exercise counts
-- Run this script to update the database with new exercises

-- Add new intermediate exercises
INSERT INTO exercises (name, description, muscle_group, equipment, difficulty, instructions) VALUES
('Dumbbell Curl', 'Bicep isolation exercise', 'Arms', 'Dumbbells', 'intermediate', ARRAY['Hold dumbbells at sides', 'Curl weights up to shoulders', 'Keep elbows stationary', 'Lower with control']),
('Tricep Dips', 'Tricep and chest exercise', 'Arms', 'Parallel Bars', 'intermediate', ARRAY['Grip bars and lift body', 'Lower body by bending elbows', 'Press back up to start', 'Keep core engaged'])
ON CONFLICT DO NOTHING;

-- Remove old intermediate plan exercises and add new ones with correct count (14 total)
DELETE FROM workout_plan_exercises 
WHERE workout_plan_id = (SELECT id FROM workout_plans WHERE name = 'Intermediate Strength');

-- Add updated Intermediate Strength Plan exercises (14 total)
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
  
  -- Tuesday - Lower Body (3 exercises)
  ((SELECT id FROM exercises WHERE name = 'Barbell Squat'), 2, 1),
  ((SELECT id FROM exercises WHERE name = 'Romanian Deadlift'), 2, 2),
  ((SELECT id FROM exercises WHERE name = 'Lunges'), 2, 3),
  
  -- Thursday - Upper Body (4 exercises)
  ((SELECT id FROM exercises WHERE name = 'Pull-ups'), 4, 1),
  ((SELECT id FROM exercises WHERE name = 'Dumbbell Bench Press'), 4, 2),
  ((SELECT id FROM exercises WHERE name = 'Dumbbell Curl'), 4, 3),
  ((SELECT id FROM exercises WHERE name = 'Overhead Press'), 4, 4),
  
  -- Friday - Lower Body (3 exercises)
  ((SELECT id FROM exercises WHERE name = 'Barbell Squat'), 5, 1),
  ((SELECT id FROM exercises WHERE name = 'Romanian Deadlift'), 5, 2),
  ((SELECT id FROM exercises WHERE name = 'Bodyweight Squats'), 5, 3)
) AS v(id, day, ord), exercises e
WHERE e.id = v.id;

-- Verification: Check exercise counts
SELECT wp.name, COUNT(wpe.id) as exercise_count
FROM workout_plans wp
LEFT JOIN workout_plan_exercises wpe ON wp.id = wpe.workout_plan_id
GROUP BY wp.id, wp.name
ORDER BY wp.name;
