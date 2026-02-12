const express = require('express');
const router = express.Router();
const pool = require('../config/database').pool;

// Temporary: Achievement checking disabled for now to avoid startup issues
// TODO: Implement proper achievement checking without HTTP calls

const authenticateUser = (req, res, next) => {
  const userId = req.headers['x-user-id'];
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.userId = userId;
  next();
};

router.use(authenticateUser);

// GET /api/user-workouts/today - Get today's workouts based on active plan
router.get('/today', async (req, res) => {
  try {
    const dayOfWeek = new Date().getDay(); // 0 = Sunday, 1 = Monday, etc.
    
    const result = await pool.query(`
      SELECT 
        uw.id,
        uw.scheduled_date,
        uw.completed,
        uw.completed_at,
        wp.name as workout_name,
        wp.difficulty,
        json_agg(
          json_build_object(
            'id', e.id,
            'name', e.name,
            'sets', wpe.sets,
            'reps', wpe.reps,
            'muscle_group', e.muscle_group,
            'equipment', e.equipment
          ) ORDER BY wpe.order_index
        ) as exercises
      FROM user_workouts uw
      JOIN workout_plans wp ON uw.workout_plan_id = wp.id
      LEFT JOIN workout_plan_exercises wpe ON wp.id = wpe.workout_plan_id 
        AND wpe.day_of_week = $2
      LEFT JOIN exercises e ON wpe.exercise_id = e.id
      WHERE uw.user_id = $1 
        AND uw.scheduled_date = CURRENT_DATE
      GROUP BY uw.id, wp.name, wp.difficulty
      
      UNION ALL
      
      SELECT 
        NULL as id,
        CURRENT_DATE as scheduled_date,
        false as completed,
        NULL as completed_at,
        wp.name as workout_name,
        wp.difficulty,
        CASE 
          WHEN COUNT(e.id) = 0 THEN json_build_array()
          ELSE json_agg(
            json_build_object(
              'id', e.id,
              'name', e.name,
              'sets', wpe.sets,
              'reps', wpe.reps,
              'muscle_group', e.muscle_group,
              'equipment', e.equipment
            ) ORDER BY wpe.order_index
          )
        END as exercises
      FROM user_active_plans uap
      JOIN workout_plans wp ON uap.workout_plan_id = wp.id
      LEFT JOIN workout_plan_exercises wpe ON wp.id = wpe.workout_plan_id 
        AND wpe.day_of_week = $2
      LEFT JOIN exercises e ON wpe.exercise_id = e.id
      WHERE uap.user_id = $1 
        AND uap.is_active = true
        AND NOT EXISTS (
          SELECT 1 FROM user_workouts 
          WHERE user_id = $1 AND scheduled_date = CURRENT_DATE
        )
      GROUP BY wp.id, wp.name, wp.difficulty
    `, [req.userId, dayOfWeek]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching today workouts:', error);
    res.status(500).json({ error: 'Failed to fetch today\'s workouts' });
  }
});

// GET /api/user-workouts/history - Get workout history
router.get('/history', async (req, res) => {
  try {
    const limit = req.query.limit || 10;
    
    const result = await pool.query(`
      SELECT 
        uw.id,
        uw.scheduled_date,
        uw.completed_at,
        wp.name as workout_name,
        wp.difficulty,
        COUNT(wl.id) as exercises_logged,
        SUM(wl.sets_completed * wl.reps_completed) as total_reps
      FROM user_workouts uw
      JOIN workout_plans wp ON uw.workout_plan_id = wp.id
      LEFT JOIN workout_logs wl ON uw.id = wl.user_workout_id
      WHERE uw.user_id = $1 AND uw.completed = true
      GROUP BY uw.id, wp.name, wp.difficulty
      ORDER BY uw.completed_at DESC
      LIMIT $2
    `, [req.userId, limit]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching workout history:', error);
    res.status(500).json({ error: 'Failed to fetch workout history' });
  }
});

// POST /api/user-workouts/:id/complete - Mark workout as completed
router.post('/:id/complete', async (req, res) => {
  try {
    const result = await pool.query(`
      UPDATE user_workouts 
      SET completed = true, completed_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND user_id = $2
      RETURNING *
    `, [req.params.id, req.userId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Workout not found' });
    }
    
    // TODO: Re-implement achievement checking properly
    // For now, just return the workout completion without achievement checking
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error completing workout:', error);
    res.status(500).json({ error: 'Failed to complete workout' });
  }
});

// POST /api/user-workouts - Create/schedule a workout
router.post('/', async (req, res) => {
  try {
    const { workoutPlanId, scheduledDate, exercises } = req.body;
    
    const result = await pool.query(`
      INSERT INTO user_workouts (user_id, workout_plan_id, scheduled_date)
      VALUES ($1, $2, $3)
      ON CONFLICT (user_id, scheduled_date, workout_plan_id) DO UPDATE
      SET workout_plan_id = $2
      RETURNING *
    `, [req.userId, workoutPlanId, scheduledDate || 'CURRENT_DATE']);
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error creating workout:', error);
    res.status(500).json({ error: 'Failed to create workout' });
  }
});

module.exports = router;
