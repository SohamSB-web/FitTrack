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

// GET /api/nutrition/today - Get today's meals and calculate totals
router.get('/today', async (req, res) => {
  try {
    // Get today's logged meals
    const mealsResult = await pool.query(`
      SELECT * FROM user_meal_logs
      WHERE user_id = $1 AND logged_date = CURRENT_DATE
      ORDER BY logged_time
    `, [req.userId]);
    
    // Get active meal plan goals
    const goalsResult = await pool.query(`
      SELECT 
        daily_calories, protein_grams, carbs_grams, fats_grams
      FROM meal_plans
      WHERE user_id = $1 AND is_active = true
    `, [req.userId]);
    
    // Calculate totals from logged meals
    const totals = mealsResult.rows.reduce((acc, meal) => ({
      calories: acc.calories + parseInt(meal.calories),
      protein: acc.protein + parseFloat(meal.protein_grams),
      carbs: acc.carbs + parseFloat(meal.carbs_grams),
      fats: acc.fats + parseFloat(meal.fats_grams)
    }), { calories: 0, protein: 0, carbs: 0, fats: 0 });
    
    const goals = goalsResult.rows[0] || {
      daily_calories: 2000,
      protein_grams: 150,
      carbs_grams: 200,
      fats_grams: 65
    };
    
    res.json({
      meals: mealsResult.rows,
      totals,
      goals: {
        calories: parseInt(goals.daily_calories),
        protein: parseInt(goals.protein_grams),
        carbs: parseInt(goals.carbs_grams),
        fats: parseInt(goals.fats_grams)
      }
    });
  } catch (error) {
    console.error('Error fetching nutrition data:', error);
    res.status(500).json({ error: 'Failed to fetch nutrition data' });
  }
});

// POST /api/nutrition/log-meal - Log a meal
router.post('/log-meal', async (req, res) => {
  try {
    const { 
      mealName, mealType, calories, proteinGrams, 
      carbsGrams, fatsGrams, loggedTime 
    } = req.body;
    
    const result = await pool.query(`
      INSERT INTO user_meal_logs 
        (user_id, meal_name, meal_type, logged_date, logged_time,
         calories, protein_grams, carbs_grams, fats_grams)
      VALUES ($1, $2, $3, CURRENT_DATE, COALESCE($4, CURRENT_TIME), $5, $6, $7, $8)
      RETURNING *
    `, [
      req.userId, mealName, mealType, loggedTime,
      calories, proteinGrams, carbsGrams, fatsGrams
    ]);
    
    // TODO: Re-implement achievement checking properly
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error logging meal:', error);
    res.status(500).json({ error: 'Failed to log meal' });
  }
});

// GET /api/nutrition/meal-plans - Get user's meal plans
router.get('/meal-plans', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT * FROM meal_plans
      WHERE user_id = $1
      ORDER BY is_active DESC, created_at DESC
    `, [req.userId]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching meal plans:', error);
    res.status(500).json({ error: 'Failed to fetch meal plans' });
  }
});

// GET /api/nutrition/meal-plans/active - Get active meal plan
router.get('/meal-plans/active', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT * FROM meal_plans
      WHERE user_id = $1 AND is_active = true
    `, [req.userId]);
    
    res.json(result.rows[0] || null);
  } catch (error) {
    console.error('Error fetching active meal plan:', error);
    res.status(500).json({ error: 'Failed to fetch active meal plan' });
  }
});

// POST /api/nutrition/meal-plans - Create meal plan
router.post('/meal-plans', async (req, res) => {
  const client = await pool.connect();
  try {
    const {
      name, dailyCalories, proteinGrams, carbsGrams, fatsGrams, setAsActive
    } = req.body;
    
    await client.query('BEGIN');
    
    if (setAsActive) {
      await client.query(`
        UPDATE meal_plans SET is_active = false
        WHERE user_id = $1 AND is_active = true
      `, [req.userId]);
    }
    
    const result = await client.query(`
      INSERT INTO meal_plans 
        (user_id, name, daily_calories, protein_grams, carbs_grams, fats_grams, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [req.userId, name, dailyCalories, proteinGrams, carbsGrams, fatsGrams, setAsActive || false]);
    
    await client.query('COMMIT');
    res.json(result.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating meal plan:', error);
    res.status(500).json({ error: 'Failed to create meal plan' });
  } finally {
    client.release();
  }
});

// PUT /api/nutrition/meal-plans/:id/activate - Activate meal plan
router.put('/meal-plans/:id/activate', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    await client.query(`
      UPDATE meal_plans SET is_active = false
      WHERE user_id = $1 AND is_active = true
    `, [req.userId]);
    
    const result = await client.query(`
      UPDATE meal_plans 
      SET is_active = true
      WHERE id = $1 AND user_id = $2
      RETURNING *
    `, [req.params.id, req.userId]);
    
    await client.query('COMMIT');
    res.json(result.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error activating meal plan:', error);
    res.status(500).json({ error: 'Failed to activate meal plan' });
  } finally {
    client.release();
  }
});

// Function to calculate calories based on user profile and goal
const calculateCalories = (weight, height, age, gender, activityLevel, goal) => {
  // Harris-Benedict Formula (BMR calculation)
  let bmr;
  if (gender === 'male') {
    bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
  } else {
    bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
  }

  // Activity level multipliers
  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9
  };

  const tdee = bmr * (activityMultipliers[activityLevel] || 1.2);

  // Goal adjustments
  let calories;
  switch (goal) {
    case 'weight_loss':
      calories = Math.round(tdee - 500); // 500 calorie deficit
      break;
    case 'weight_gain':
      calories = Math.round(tdee + 500); // 500 calorie surplus
      break;
    case 'maintenance':
    default:
      calories = Math.round(tdee);
  }

  // Calculate macros (protein: 25%, carbs: 45%, fats: 30%)
  const protein = Math.round((calories * 0.25) / 4); // 4 cal per gram
  const carbs = Math.round((calories * 0.45) / 4); // 4 cal per gram
  const fats = Math.round((calories * 0.30) / 9); // 9 cal per gram

  return { calories, protein, carbs, fats };
};

// POST /api/nutrition/meal-plans/generate - Generate meal plan based on goal
router.post('/meal-plans/generate', async (req, res) => {
  const client = await pool.connect();
  try {
    const { goal } = req.body; // 'weight_loss', 'weight_gain', 'maintenance'
    
    // Get user profile data
    const profileResult = await client.query(`
      SELECT weight, height, age, gender, activity_level, fitness_goal
      FROM user_profiles
      WHERE user_id = $1
    `, [req.userId]);
    
    if (profileResult.rows.length === 0) {
      return res.status(400).json({ error: 'Please complete your profile first' });
    }
    
    const profile = profileResult.rows[0];
    const calculations = calculateCalories(
      profile.weight,
      profile.height, 
      profile.age,
      profile.gender,
      profile.activity_level,
      goal
    );
    
    // Plan names and descriptions
    const planDetails = {
      weight_loss: {
        name: 'Weight Loss Plan',
        description: 'Designed to help you lose weight safely with a moderate calorie deficit'
      },
      weight_gain: {
        name: 'Weight Gain Plan',
        description: 'Designed to help you gain weight with a controlled calorie surplus'
      },
      maintenance: {
        name: 'Maintenance Plan',
        description: 'Designed to maintain your current weight while staying healthy'
      }
    };
    
    await client.query('BEGIN');
    
    // Deactivate current plans
    await client.query(`
      UPDATE meal_plans SET is_active = false
      WHERE user_id = $1 AND is_active = true
    `, [req.userId]);
    
    // Create new meal plan
    const result = await client.query(`
      INSERT INTO meal_plans 
        (user_id, name, daily_calories, protein_grams, carbs_grams, fats_grams, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, true)
      RETURNING *
    `, [
      req.userId,
      planDetails[goal].name,
      calculations.calories,
      calculations.protein,
      calculations.carbs,
      calculations.fats
    ]);
    
    await client.query('COMMIT');
    
    res.json({
      plan: result.rows[0],
      calculations,
      description: planDetails[goal].description
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error generating meal plan:', error);
    res.status(500).json({ error: 'Failed to generate meal plan' });
  } finally {
    client.release();
  }
});

// GET /api/nutrition/recommendations - Get calorie recommendations
router.get('/recommendations', async (req, res) => {
  try {
    const profileResult = await pool.query(`
      SELECT weight, height, age, gender, activity_level, fitness_goal
      FROM user_profiles
      WHERE user_id = $1
    `, [req.userId]);
    
    if (profileResult.rows.length === 0) {
      return res.status(400).json({ error: 'Please complete your profile first' });
    }
    
    const profile = profileResult.rows[0];
    
    const recommendations = {
      weight_loss: calculateCalories(profile.weight, profile.height, profile.age, profile.gender, profile.activity_level, 'weight_loss'),
      maintenance: calculateCalories(profile.weight, profile.height, profile.age, profile.gender, profile.activity_level, 'maintenance'),
      weight_gain: calculateCalories(profile.weight, profile.height, profile.age, profile.gender, profile.activity_level, 'weight_gain')
    };
    
    res.json(recommendations);
  } catch (error) {
    console.error('Error getting recommendations:', error);
    res.status(500).json({ error: 'Failed to get recommendations' });
  }
});

module.exports = router;
