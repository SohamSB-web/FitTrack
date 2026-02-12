const express = require('express');
const router = express.Router();
const pool = require('../config/database').pool;

const authenticateUser = (req, res, next) => {
  const userId = req.headers['x-user-id'];
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.userId = userId;
  next();
};

router.use(authenticateUser);

// GET /api/reminders - Get all user reminders
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT * FROM reminders
      WHERE user_id = $1
      ORDER BY time
    `, [req.userId]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching reminders:', error);
    res.status(500).json({ error: 'Failed to fetch reminders' });
  }
});

// POST /api/reminders - Create new reminder
router.post('/', async (req, res) => {
  try {
    const { reminderType, time, daysOfWeek, enabled, message } = req.body;
    
    const result = await pool.query(`
      INSERT INTO reminders (user_id, reminder_type, time, days_of_week, enabled, message)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [req.userId, reminderType, time, daysOfWeek, enabled !== false, message]);
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error creating reminder:', error);
    res.status(500).json({ error: 'Failed to create reminder' });
  }
});

// PUT /api/reminders/:id - Update reminder
router.put('/:id', async (req, res) => {
  try {
    const { reminderType, time, daysOfWeek, enabled, message } = req.body;
    
    const result = await pool.query(`
      UPDATE reminders 
      SET reminder_type = COALESCE($2, reminder_type),
          time = COALESCE($3, time),
          days_of_week = COALESCE($4, days_of_week),
          enabled = COALESCE($5, enabled),
          message = COALESCE($6, message),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND user_id = $7
      RETURNING *
    `, [req.params.id, reminderType, time, daysOfWeek, enabled, message, req.userId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reminder not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating reminder:', error);
    res.status(500).json({ error: 'Failed to update reminder' });
  }
});

// DELETE /api/reminders/:id - Delete reminder
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(`
      DELETE FROM reminders
      WHERE id = $1 AND user_id = $2
      RETURNING *
    `, [req.params.id, req.userId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reminder not found' });
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting reminder:', error);
    res.status(500).json({ error: 'Failed to delete reminder' });
  }
});

// PATCH /api/reminders/:id/toggle - Toggle reminder enabled status
router.patch('/:id/toggle', async (req, res) => {
  try {
    const result = await pool.query(`
      UPDATE reminders 
      SET enabled = NOT enabled, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND user_id = $2
      RETURNING *
    `, [req.params.id, req.userId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reminder not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error toggling reminder:', error);
    res.status(500).json({ error: 'Failed to toggle reminder' });
  }
});

module.exports = router;
