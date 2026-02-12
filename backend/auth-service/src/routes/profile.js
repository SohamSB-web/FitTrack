const express = require('express');
const router = express.Router();
const pool = require('../config/database').pool;

// Middleware to verify user from JWT token
const authenticateUser = (req, res, next) => {
  const userId = req.headers['x-user-id']; // From JWT token decoded by middleware
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.userId = userId;
  next();
};

router.use(authenticateUser);

// GET /api/profile - Get user profile
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        u.id, u.email, u.name, u.created_at,
        up.full_name, up.age, up.height, up.weight, up.gender,
        up.activity_level, up.fitness_goal, up.target_weight,
        up.onboarding_completed, up.created_at as profile_created_at
      FROM users u
      LEFT JOIN user_profiles up ON u.id = up.user_id
      WHERE u.id = $1
    `, [req.userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// POST /api/profile/onboarding - Complete onboarding
router.post('/onboarding', async (req, res) => {
  try {
    const {
      fullName, age, height, weight, gender,
      activityLevel, fitnessGoal, targetWeight
    } = req.body;

    const result = await pool.query(`
      INSERT INTO user_profiles 
        (user_id, full_name, age, height, weight, gender, 
         activity_level, fitness_goal, target_weight, onboarding_completed)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, true)
      ON CONFLICT (user_id) DO UPDATE SET
        full_name = $2, age = $3, height = $4, weight = $5, gender = $6,
        activity_level = $7, fitness_goal = $8, target_weight = $9,
        onboarding_completed = true, updated_at = CURRENT_TIMESTAMP
      RETURNING *
    `, [req.userId, fullName, age, height, weight, gender, 
        activityLevel, fitnessGoal, targetWeight]);

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error completing onboarding:', error);
    res.status(500).json({ error: 'Failed to complete onboarding' });
  }
});

// PUT /api/profile - Update user profile
router.put('/', async (req, res) => {
  try {
    const {
      fullName, age, height, weight, gender,
      activityLevel, fitnessGoal, targetWeight
    } = req.body;

    const result = await pool.query(`
      UPDATE user_profiles SET
        full_name = COALESCE($2, full_name),
        age = COALESCE($3, age),
        height = COALESCE($4, height),
        weight = COALESCE($5, weight),
        gender = COALESCE($6, gender),
        activity_level = COALESCE($7, activity_level),
        fitness_goal = COALESCE($8, fitness_goal),
        target_weight = COALESCE($9, target_weight),
        updated_at = CURRENT_TIMESTAMP
      WHERE user_id = $1
      RETURNING *
    `, [req.userId, fullName, age, height, weight, gender,
        activityLevel, fitnessGoal, targetWeight]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// GET /api/profile/stats - Get user quick stats
router.get('/stats', async (req, res) => {
  try {
    const stats = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM user_workouts WHERE user_id = $1 AND completed = true) as total_workouts,
        (SELECT COUNT(*) FROM achievements WHERE user_id = $1) as total_achievements,
        (SELECT COUNT(DISTINCT DATE(completed_at)) 
         FROM user_workouts 
         WHERE user_id = $1 AND completed = true 
         AND completed_at >= CURRENT_DATE - INTERVAL '30 days') as workout_streak,
        (SELECT TO_CHAR(created_at, 'Mon YYYY') FROM users WHERE id = $1) as member_since
    `, [req.userId]);

    res.json(stats.rows[0]);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

module.exports = router;
