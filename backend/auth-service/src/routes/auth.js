const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

// Import achievement awarding function
const awardWelcomeAchievements = async (userId) => {
  try {
    const achievements = [
      { id: 'welcome', title: 'Welcome to FitTrack!', description: 'Started your fitness journey with us', icon: '🎉', points: 10 },
      { id: 'first_login', title: 'First Steps', description: 'Completed your first login', icon: '👋', points: 5 }
    ];
    
    for (const achievement of achievements) {
      try {
        const existing = await pool.query(`
          SELECT id FROM achievements 
          WHERE user_id = $1 AND achievement_id = $2
        `, [userId, achievement.id]);
        
        if (existing.rows.length === 0) {
          await pool.query(`
            INSERT INTO achievements (user_id, achievement_id, title, description, icon, points, earned_at)
            VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
          `, [userId, achievement.id, achievement.title, achievement.description, achievement.icon, achievement.points]);
          console.log(`[Auth Service] Awarded achievement: ${achievement.title}`);
        }
      } catch (err) {
        console.log(`[Auth Service] Failed to award achievement ${achievement.id}:`, err.message);
      }
    }
  } catch (error) {
    console.log('[Auth Service] Failed to award welcome achievements:', error.message);
  }
};

const router = express.Router();

// Register endpoint
router.post('/register', async (req, res) => {
  console.log('[Auth Service] POST /api/auth/register');
  
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' });
    }

    // Check if user already exists
    const existingUser = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({ error: 'User already exists' });
    }

    // Hash password
    console.log('[Auth Service] Hashing password with bcrypt');
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    console.log('[Auth Service] Creating new user');
    const result = await pool.query(
      'INSERT INTO users (email, name, password, created_at) VALUES ($1, $2, $3, NOW()) RETURNING id, email, name',
      [email, name, hashedPassword]
    );

    console.log('[Auth Service] User created successfully:', result.rows[0].id);

    // Award welcome achievements for new user registration
    await awardWelcomeAchievements(result.rows[0].id);

    res.status(201).json({
      message: 'User created successfully',
      userId: result.rows[0].id
    });
  } catch (error) {
    console.error('[Auth Service] Registration error:');
    console.error('  Message:', error.message);
    console.error('  Code:', error.code);
    console.error('  Stack:', error.stack);
    res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  }
});

// Login endpoint
router.post('/login', async (req, res) => {
  console.log('[Auth Service] POST /api/auth/login');

  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT
    console.log('[Auth Service] Generating JWT token');
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    console.log('[Auth Service] Login successful for user:', user.id);

    res.status(200).json({
      token,
      userId: user.id,
      email: user.email,
      name: user.name
    });
  } catch (error) {
    console.error('[Auth Service] Login error:');
    console.error('  Message:', error.message);
    console.error('  Code:', error.code);
    console.error('  Stack:', error.stack);
    res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  }
});

module.exports = router;
