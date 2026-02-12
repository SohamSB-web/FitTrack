-- FitTrack Seed Data
-- Default exercises and workout plans

-- ============================================
-- Seed Exercises
-- ============================================

INSERT INTO exercises (name, description, muscle_group, equipment, difficulty, instructions) VALUES
-- Beginner Exercises
('Push-ups', 'Classic bodyweight chest exercise', 'Chest', 'Bodyweight', 'beginner', ARRAY['Start in plank position', 'Lower body until chest nearly touches floor', 'Push back up', 'Repeat']),
('Bodyweight Squats', 'Basic lower body exercise', 'Legs', 'Bodyweight', 'beginner', ARRAY['Stand with feet shoulder-width apart', 'Lower hips back and down', 'Keep chest up', 'Return to standing']),
('Plank', 'Core stability exercise', 'Core', 'Bodyweight', 'beginner', ARRAY['Start in forearm plank position', 'Keep body straight', 'Hold position', 'Breathe steadily']),
('Lunges', 'Single-leg lower body exercise', 'Legs', 'Bodyweight', 'beginner', ARRAY['Step forward with one leg', 'Lower back knee toward ground', 'Push back to start', 'Alternate legs']),
('Jumping Jacks', 'Full body cardio exercise', 'Full Body', 'Bodyweight', 'beginner', ARRAY['Start standing with feet together', 'Jump feet apart while raising arms', 'Jump back to start', 'Repeat continuously']),
('Mountain Climbers', 'Dynamic core and cardio exercise', 'Core', 'Bodyweight', 'beginner', ARRAY['Start in plank position', 'Drive one knee toward chest', 'Quickly switch legs', 'Continue alternating']),

-- Intermediate Exercises
('Dumbbell Bench Press', 'Chest building exercise', 'Chest', 'Dumbbells', 'intermediate', ARRAY['Lie on bench with dumbbells', 'Press weights up until arms extended', 'Lower with control', 'Repeat']),
('Barbell Squat', 'Compound lower body exercise', 'Legs', 'Barbell', 'intermediate', ARRAY['Position bar on upper back', 'Descend by bending knees and hips', 'Keep torso upright', 'Drive through heels to stand']),
('Pull-ups', 'Upper body pulling exercise', 'Back', 'Pull-up Bar', 'intermediate', ARRAY['Hang from bar with overhand grip', 'Pull body up until chin over bar', 'Lower with control', 'Repeat']),
('Dumbbell Rows', 'Back strengthening exercise', 'Back', 'Dumbbells', 'intermediate', ARRAY['Bend at hips with dumbbell in one hand', 'Pull weight to side of torso', 'Lower with control', 'Complete reps then switch sides']),
('Romanian Deadlift', 'Hamstring and glute exercise', 'Legs', 'Barbell/Dumbbells', 'intermediate', ARRAY['Hold weight at thighs', 'Hinge at hips pushing hips back', 'Lower weight along legs', 'Return to standing']),
('Overhead Press', 'Shoulder building exercise', 'Shoulders', 'Barbell/Dumbbells', 'intermediate', ARRAY['Hold weights at shoulder height', 'Press overhead until arms extended', 'Lower back to shoulders', 'Repeat']),
('Dumbbell Curl', 'Bicep isolation exercise', 'Arms', 'Dumbbells', 'intermediate', ARRAY['Hold dumbbells at sides', 'Curl weights up to shoulders', 'Keep elbows stationary', 'Lower with control']),
('Tricep Dips', 'Tricep and chest exercise', 'Arms', 'Parallel Bars', 'intermediate', ARRAY['Grip bars and lift body', 'Lower body by bending elbows', 'Press back up to start', 'Keep core engaged']),

-- Advanced Exercises
('Barbell Deadlift', 'Full body compound lift', 'Full Body', 'Barbell', 'advanced', ARRAY['Stand with feet under bar', 'Grip bar outside legs', 'Lift by extending hips and knees', 'Lower bar to ground with control']),
('Muscle-ups', 'Advanced gymnastics movement', 'Upper Body', 'Pull-up Bar', 'advanced', ARRAY['Pull up explosively', 'Transition elbows over bar', 'Press to top position', 'Lower with control']),
('Box Jumps', 'Explosive lower body exercise', 'Legs', 'Plyo Box', 'advanced', ARRAY['Stand facing box', 'Jump explosively onto box', 'Land softly in squat position', 'Step down and repeat']),
('Burpees', 'High intensity full body exercise', 'Full Body', 'Bodyweight', 'advanced', ARRAY['Start standing', 'Drop to push-up position', 'Perform push-up', 'Jump feet forward', 'Jump up with arms overhead']),
('Handstand Push-ups', 'Advanced shoulder exercise', 'Shoulders', 'Bodyweight/Wall', 'advanced', ARRAY['Kick up into handstand against wall', 'Lower head toward ground', 'Press back up', 'Repeat']),
('Pistol Squats', 'Single-leg squat variation', 'Legs', 'Bodyweight', 'advanced', ARRAY['Stand on one leg', 'Extend other leg forward', 'Squat down on standing leg', 'Return to standing'])
ON CONFLICT DO NOTHING;

-- ============================================
-- Seed Workout Plans
-- ============================================

-- Beginner Full Body Plan
INSERT INTO workout_plans (name, description, difficulty, duration_weeks, is_custom) VALUES
('Beginner Full Body', 'Perfect for those just starting their fitness journey. Build foundational strength and endurance.', 'beginner', 4, false)
ON CONFLICT DO NOTHING;

-- Intermediate Strength Plan  
INSERT INTO workout_plans (name, description, difficulty, duration_weeks, is_custom) VALUES
('Intermediate Strength', 'Build strength and muscle mass with proven compound movements.', 'intermediate', 6, false)
ON CONFLICT DO NOTHING;

-- Advanced HIIT Plan
INSERT INTO workout_plans (name, description, difficulty, duration_weeks, is_custom) VALUES
('Advanced HIIT', 'High intensity interval training for maximum results and fat loss.', 'advanced', 8, false)
ON CONFLICT DO NOTHING;

-- ============================================
-- Assign Exercises to Workout Plans
-- ============================================

-- Beginner Full Body Plan (3 days per week: Mon/Wed/Fri = 1/3/5)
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
WHERE e.id = v.id
ON CONFLICT DO NOTHING;

-- Intermediate Strength Plan (4 days per week: Mon/Tue/Thu/Fri = 1/2/4/5) - 16 exercises total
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
WHERE e.id = v.id
ON CONFLICT DO NOTHING;

-- Advanced HIIT Plan (5 days per week: Mon-Fri = 1-5)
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
WHERE e.id = v.id
ON CONFLICT DO NOTHING;

-- ============================================
-- Verification
-- ============================================
-- SELECT wp.name, COUNT(wpe.id) as exercise_count
-- FROM workout_plans wp
-- LEFT JOIN workout_plan_exercises wpe ON wp.id = wpe.workout_plan_id
-- GROUP BY wp.id, wp.name;
