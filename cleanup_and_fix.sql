-- Clean up duplicate exercises and fix workout plans

-- First, remove all workout_plan_exercises to avoid foreign key issues
DELETE FROM workout_plan_exercises;

-- Remove duplicate exercises, keeping only the first one
DELETE FROM exercises e1 
WHERE e1.id NOT IN (
    SELECT MIN(e2.id) 
    FROM exercises e2 
    GROUP BY e2.name
);

-- Now add the workout plan exercises with the correct counts using the remaining exercise IDs
-- Beginner Full Body Plan - 12 exercises
INSERT INTO workout_plan_exercises (workout_plan_id, exercise_id, sets, reps, day_of_week, order_index) VALUES
-- Monday (4 exercises)
(1, (SELECT MIN(id) FROM exercises WHERE name = 'Push-ups'), 3, 15, 1, 1),
(1, (SELECT MIN(id) FROM exercises WHERE name = 'Bodyweight Squats'), 3, 15, 1, 2),
(1, (SELECT MIN(id) FROM exercises WHERE name = 'Plank'), 3, 30, 1, 3),
(1, (SELECT MIN(id) FROM exercises WHERE name = 'Lunges'), 3, 15, 1, 4),

-- Wednesday (4 exercises)
(1, (SELECT MIN(id) FROM exercises WHERE name = 'Mountain Climbers'), 3, 15, 3, 1),
(1, (SELECT MIN(id) FROM exercises WHERE name = 'Bodyweight Squats'), 3, 15, 3, 2),
(1, (SELECT MIN(id) FROM exercises WHERE name = 'Push-ups'), 3, 15, 3, 3),
(1, (SELECT MIN(id) FROM exercises WHERE name = 'Jumping Jacks'), 3, 20, 3, 4),

-- Friday (4 exercises)
(1, (SELECT MIN(id) FROM exercises WHERE name = 'Lunges'), 3, 15, 5, 1),
(1, (SELECT MIN(id) FROM exercises WHERE name = 'Plank'), 3, 30, 5, 2),
(1, (SELECT MIN(id) FROM exercises WHERE name = 'Push-ups'), 3, 15, 5, 3),
(1, (SELECT MIN(id) FROM exercises WHERE name = 'Mountain Climbers'), 3, 15, 5, 4);

-- Intermediate Strength Plan - 16 exercises
INSERT INTO workout_plan_exercises (workout_plan_id, exercise_id, sets, reps, day_of_week, order_index) VALUES
-- Monday - Upper Body (4 exercises)
(2, (SELECT MIN(id) FROM exercises WHERE name = 'Dumbbell Bench Press'), 4, 12, 1, 1),
(2, (SELECT MIN(id) FROM exercises WHERE name = 'Dumbbell Rows'), 3, 12, 1, 2),
(2, (SELECT MIN(id) FROM exercises WHERE name = 'Overhead Press'), 3, 12, 1, 3),
(2, (SELECT MIN(id) FROM exercises WHERE name = 'Tricep Dips'), 3, 10, 1, 4),

-- Tuesday - Lower Body (4 exercises)
(2, (SELECT MIN(id) FROM exercises WHERE name = 'Barbell Squat'), 4, 8, 2, 1),
(2, (SELECT MIN(id) FROM exercises WHERE name = 'Romanian Deadlift'), 3, 10, 2, 2),
(2, (SELECT MIN(id) FROM exercises WHERE name = 'Lunges'), 3, 12, 2, 3),
(2, (SELECT MIN(id) FROM exercises WHERE name = 'Plank'), 3, 30, 2, 4),

-- Thursday - Upper Body (4 exercises)
(2, (SELECT MIN(id) FROM exercises WHERE name = 'Pull-ups'), 3, 12, 4, 1),
(2, (SELECT MIN(id) FROM exercises WHERE name = 'Dumbbell Bench Press'), 4, 12, 4, 2),
(2, (SELECT MIN(id) FROM exercises WHERE name = 'Dumbbell Curl'), 3, 12, 4, 3),
(2, (SELECT MIN(id) FROM exercises WHERE name = 'Overhead Press'), 3, 12, 4, 4),

-- Friday - Lower Body (4 exercises)
(2, (SELECT MIN(id) FROM exercises WHERE name = 'Barbell Squat'), 4, 8, 5, 1),
(2, (SELECT MIN(id) FROM exercises WHERE name = 'Romanian Deadlift'), 3, 10, 5, 2),
(2, (SELECT MIN(id) FROM exercises WHERE name = 'Bodyweight Squats'), 3, 12, 5, 3),
(2, (SELECT MIN(id) FROM exercises WHERE name = 'Mountain Climbers'), 3, 12, 5, 4);

-- Advanced HIIT Plan - 20 exercises
INSERT INTO workout_plan_exercises (workout_plan_id, exercise_id, sets, reps, day_of_week, order_index) VALUES
-- Monday - Full Body Circuit (4 exercises)
(3, (SELECT MIN(id) FROM exercises WHERE name = 'Burpees'), 4, 15, 1, 1),
(3, (SELECT MIN(id) FROM exercises WHERE name = 'Box Jumps'), 4, 12, 1, 2),
(3, (SELECT MIN(id) FROM exercises WHERE name = 'Mountain Climbers'), 4, 20, 1, 3),
(3, (SELECT MIN(id) FROM exercises WHERE name = 'Jumping Jacks'), 4, 20, 1, 4),

-- Tuesday - Upper Body Power (4 exercises)
(3, (SELECT MIN(id) FROM exercises WHERE name = 'Muscle-ups'), 4, 5, 2, 1),
(3, (SELECT MIN(id) FROM exercises WHERE name = 'Handstand Push-ups'), 4, 20, 2, 2),
(3, (SELECT MIN(id) FROM exercises WHERE name = 'Pull-ups'), 4, 20, 2, 3),
(3, (SELECT MIN(id) FROM exercises WHERE name = 'Push-ups'), 4, 20, 2, 4),

-- Wednesday - Lower Body Explosive (4 exercises)
(3, (SELECT MIN(id) FROM exercises WHERE name = 'Box Jumps'), 4, 12, 3, 1),
(3, (SELECT MIN(id) FROM exercises WHERE name = 'Pistol Squats'), 4, 20, 3, 2),
(3, (SELECT MIN(id) FROM exercises WHERE name = 'Burpees'), 4, 15, 3, 3),
(3, (SELECT MIN(id) FROM exercises WHERE name = 'Lunges'), 4, 20, 3, 4),

-- Thursday - Cardio Blast (4 exercises)
(3, (SELECT MIN(id) FROM exercises WHERE name = 'Burpees'), 4, 15, 4, 1),
(3, (SELECT MIN(id) FROM exercises WHERE name = 'Mountain Climbers'), 4, 20, 4, 2),
(3, (SELECT MIN(id) FROM exercises WHERE name = 'Jumping Jacks'), 4, 20, 4, 3),
(3, (SELECT MIN(id) FROM exercises WHERE name = 'Box Jumps'), 4, 12, 4, 4),

-- Friday - Full Body Finisher (4 exercises)
(3, (SELECT MIN(id) FROM exercises WHERE name = 'Barbell Deadlift'), 4, 20, 5, 1),
(3, (SELECT MIN(id) FROM exercises WHERE name = 'Burpees'), 4, 15, 5, 2),
(3, (SELECT MIN(id) FROM exercises WHERE name = 'Pull-ups'), 4, 20, 5, 3),
(3, (SELECT MIN(id) FROM exercises WHERE name = 'Box Jumps'), 4, 12, 5, 4);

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