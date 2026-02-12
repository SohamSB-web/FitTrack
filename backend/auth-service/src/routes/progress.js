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

// GET /api/progress/logs - Get progress logs
router.get('/logs', async (req, res) => {
  try {
    const limit = req.query.limit || 10;
    
    const result = await pool.query(`
      SELECT * FROM progress_logs
      WHERE user_id = $1
      ORDER BY log_date DESC
      LIMIT $2
    `, [req.userId, limit]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching progress logs:', error);
    res.status(500).json({ error: 'Failed to fetch progress logs' });
  }
});

// POST /api/progress/logs - Create progress log
router.post('/logs', async (req, res) => {
  try {
    const {
      logDate, weight, bodyFatPercentage, chest, waist,
      hips, arms, thighs, notes, photoUrls
    } = req.body;
    
    const result = await pool.query(`
      INSERT INTO progress_logs
        (user_id, log_date, weight, body_fat_percentage, chest, waist,
         hips, arms, thighs, notes, photo_urls)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      ON CONFLICT (user_id, log_date) DO UPDATE SET
        weight = $3, body_fat_percentage = $4, chest = $5, waist = $6,
        hips = $7, arms = $8, thighs = $9, notes = $10, photo_urls = $11
      RETURNING *
    `, [
      req.userId, logDate || 'CURRENT_DATE', weight, bodyFatPercentage,
      chest, waist, hips, arms, thighs, notes, photoUrls
    ]);
    
    // Update user profile with latest weight if provided
    if (weight) {
      try {
        const updateResult = await pool.query(`
          UPDATE user_profiles 
          SET weight = $1, updated_at = CURRENT_TIMESTAMP
          WHERE user_id = $2
          RETURNING weight
        `, [weight, req.userId]);
        
        if (updateResult.rows.length > 0) {
          console.log(`Updated profile weight to ${weight} for user ${req.userId}`);
        } else {
          console.log(`No profile found for user ${req.userId}, creating one...`);
          // If no profile exists, create one
          await pool.query(`
            INSERT INTO user_profiles (user_id, weight, onboarding_completed)
            VALUES ($1, $2, false)
            ON CONFLICT (user_id) DO UPDATE SET
              weight = $2, updated_at = CURRENT_TIMESTAMP
          `, [req.userId, weight]);
          console.log(`Created/Updated profile with weight ${weight} for user ${req.userId}`);
        }
      } catch (profileError) {
        console.error('Failed to update profile weight:', profileError.message);
        // Don't fail the whole request if profile update fails
      }
    }
    
    // TODO: Re-implement achievement checking properly
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error creating progress log:', error);
    res.status(500).json({ error: 'Failed to create progress log' });
  }
});

// GET /api/progress/latest - Get latest progress stats
router.get('/latest', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        pl.weight as current_weight,
        pl.body_fat_percentage as current_body_fat,
        COALESCE(
          (SELECT weight FROM progress_logs WHERE user_id = $1 ORDER BY log_date ASC LIMIT 1),
          up.weight
        ) as start_weight,
        (SELECT body_fat_percentage FROM progress_logs WHERE user_id = $1 ORDER BY log_date ASC LIMIT 1) as start_body_fat,
        up.target_weight,
        up.weight as profile_weight
      FROM progress_logs pl
      LEFT JOIN user_profiles up ON pl.user_id = up.user_id
      WHERE pl.user_id = $1
      ORDER BY pl.log_date DESC
      LIMIT 1
    `, [req.userId]);
    
    if (result.rows.length === 0) {
      // Try to get profile data even if no progress logs exist
      const profileResult = await pool.query(`
        SELECT weight as current_weight, target_weight, weight as start_weight
        FROM user_profiles
        WHERE user_id = $1
      `, [req.userId]);
      
      if (profileResult.rows.length === 0) {
        return res.json(null);
      }
      
      const profileData = profileResult.rows[0];
      return res.json({
        currentWeight: parseFloat(profileData.current_weight) || 0,
        startWeight: parseFloat(profileData.start_weight) || 0,
        targetWeight: parseFloat(profileData.target_weight) || 0,
        weightChange: 0,
        bodyFat: 0,
        bodyFatChange: 0
      });
    }
    
    const data = result.rows[0];
    const weightChange = data.current_weight - data.start_weight;
    const bodyFatChange = data.current_body_fat - data.start_body_fat;
    
    res.json({
      currentWeight: parseFloat(data.current_weight),
      startWeight: parseFloat(data.start_weight),
      targetWeight: parseFloat(data.target_weight),
      weightChange: parseFloat(weightChange.toFixed(1)),
      bodyFat: parseFloat(data.current_body_fat),
      bodyFatChange: parseFloat(bodyFatChange.toFixed(1))
    });
  } catch (error) {
    console.error('Error fetching latest progress:', error);
    res.status(500).json({ error: 'Failed to fetch latest progress' });
  }
});

// GET /api/progress/measurements - Get measurement history for charts
router.get('/measurements', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        log_date, weight, body_fat_percentage,
        chest, waist, hips, arms, thighs
      FROM progress_logs
      WHERE user_id = $1
      ORDER BY log_date ASC
    `, [req.userId]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching measurements:', error);
    res.status(500).json({ error: 'Failed to fetch measurements' });
  }
});

// GET /api/progress/photos - Get progress photos
router.get('/photos', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT log_date, photo_urls
      FROM progress_logs
      WHERE user_id = $1 AND photo_urls IS NOT NULL
      ORDER BY log_date DESC
    `, [req.userId]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching progress photos:', error);
    res.status(500).json({ error: 'Failed to fetch progress photos' });
  }
});

module.exports = router;
