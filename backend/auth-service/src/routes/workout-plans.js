const express = require('express');
const router = express.Router();
const pool = require('../config/database').pool;

// Middleware to verify user from JWT token
const authenticateUser = (req, res, next) => {
  const userId = req.headers['x-user-id'];
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.userId = userId;
  next();
};

router.use(authenticateUser);

// GET /api/workout-plans - Get all workout plans with exercise count
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        wp.*,
        COUNT(DISTINCT wpe.id) as exercise_count,
        CASE WHEN uap.is_active = true THEN true ELSE false END as is_user_active
      FROM workout_plans wp
      LEFT JOIN workout_plan_exercises wpe ON wp.id = wpe.workout_plan_id
      LEFT JOIN user_active_plans uap ON wp.id = uap.workout_plan_id 
        AND uap.user_id = $1 AND uap.is_active = true
      WHERE wp.user_id IS NULL OR wp.user_id = $1
      GROUP BY wp.id, uap.is_active
      ORDER BY 
        CASE wp.difficulty 
          WHEN 'beginner' THEN 1 
          WHEN 'intermediate' THEN 2 
          WHEN 'advanced' THEN 3 
        END,
        wp.name
    `, [req.userId]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching workout plans:', error);
    res.status(500).json({ error: 'Failed to fetch workout plans' });
  }
});

// GET /api/workout-plans/active - Get user's active plan
router.get('/active', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT wp.*, uap.started_at,
        COUNT(DISTINCT wpe.id) as exercise_count
      FROM user_active_plans uap
      JOIN workout_plans wp ON uap.workout_plan_id = wp.id
      LEFT JOIN workout_plan_exercises wpe ON wp.id = wpe.workout_plan_id
      WHERE uap.user_id = $1 AND uap.is_active = true
      GROUP BY wp.id, uap.started_at
    `, [req.userId]);
    
    res.json(result.rows[0] || null);
  } catch (error) {
    console.error('Error fetching active plan:', error);
    res.status(500).json({ error: 'Failed to fetch active plan' });
  }
});

// POST /api/workout-plans/:id/activate - Activate a workout plan
router.post('/:id/activate', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // First, deactivate ALL active plans for this user
    await client.query(`
      UPDATE user_active_plans 
      SET is_active = false 
      WHERE user_id = $1 AND is_active = true
    `, [req.userId]);
    
    // Now check if this specific workout plan already exists for this user
    const existingPlan = await client.query(`
      SELECT id FROM user_active_plans 
      WHERE user_id = $1 AND workout_plan_id = $2
    `, [req.userId, req.params.id]);
    
    let result;
    if (existingPlan.rows.length > 0) {
      // Update the existing record to be active
      result = await client.query(`
        UPDATE user_active_plans 
        SET is_active = true, started_at = CURRENT_TIMESTAMP
        WHERE user_id = $1 AND workout_plan_id = $2
        RETURNING *
      `, [req.userId, req.params.id]);
    } else {
      // Insert a new record for this workout plan
      result = await client.query(`
        INSERT INTO user_active_plans (user_id, workout_plan_id, is_active, started_at)
        VALUES ($1, $2, true, CURRENT_TIMESTAMP)
        RETURNING *
      `, [req.userId, req.params.id]);
    }
    
    await client.query('COMMIT');
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error activating plan:', error.message);
    console.error('Full error:', error);
    res.status(500).json({ error: 'Failed to activate plan', details: error.message });
  } finally {
    client.release();
  }
});

// GET /api/workout-plans/:id/exercises - Get exercises for a plan with schedule
router.get('/:id/exercises', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        wpe.day_of_week,
        wpe.order_index,
        wpe.sets,
        wpe.reps,
        e.id, e.name, e.description, e.muscle_group, 
        e.equipment, e.difficulty, e.instructions
      FROM workout_plan_exercises wpe
      JOIN exercises e ON wpe.exercise_id = e.id
      WHERE wpe.workout_plan_id = $1
      ORDER BY wpe.day_of_week, wpe.order_index
    `, [req.params.id]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching plan exercises:', error);
    res.status(500).json({ error: 'Failed to fetch plan exercises' });
  }
});

module.exports = router;
