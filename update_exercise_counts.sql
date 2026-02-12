-- Update Exercise Counts for Workout Plans
-- Target: Beginner=12, Intermediate=16, Advanced=20

-- First, add 2 more exercises to Intermediate Strength plan to reach 16 total
-- Adding exercises to Tuesday (Lower Body) and Thursday (Upper Body)

-- Add one more exercise to Tuesday - Lower Body (currently has 3, making it 4)
INSERT INTO workout_plan_exercises (workout_plan_id, exercise_id, sets, reps, day_of_week, order_index)
SELECT 
  (SELECT id FROM workout_plans WHERE name = 'Intermediate Strength'),
  (SELECT id FROM exercises WHERE name = 'Plank'),
  3,
  30, -- 30 seconds hold
  2, -- Tuesday
  4  -- Order 4
WHERE NOT EXISTS (
  SELECT 1 FROM workout_plan_exercises wpe
  JOIN workout_plans wp ON wpe.workout_plan_id = wp.id
  JOIN exercises e ON wpe.exercise_id = e.id
  WHERE wp.name = 'Intermediate Strength' 
    AND e.name = 'Plank' 
    AND wpe.day_of_week = 2
);

-- Add one more exercise to Thursday - Upper Body (currently has 4, making it 5)
INSERT INTO workout_plan_exercises (workout_plan_id, exercise_id, sets, reps, day_of_week, order_index)
SELECT 
  (SELECT id FROM workout_plans WHERE name = 'Intermediate Strength'),
  (SELECT id FROM exercises WHERE name = 'Dumbbell Rows'),
  3,
  12,
  4, -- Thursday
  5  -- Order 5
WHERE NOT EXISTS (
  SELECT 1 FROM workout_plan_exercises wpe
  JOIN workout_plans wp ON wpe.workout_plan_id = wp.id
  JOIN exercises e ON wpe.exercise_id = e.id
  WHERE wp.name = 'Intermediate Strength' 
    AND e.name = 'Dumbbell Rows' 
    AND wpe.day_of_week = 4
    AND wpe.order_index = 5
);

-- Verify the new counts
-- Expected results: Beginner=12, Intermediate=16, Advanced=20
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