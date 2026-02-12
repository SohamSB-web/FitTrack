require('dotenv').config();
const { pool } = require('./src/config/database');

async function deleteProgressLogs() {
  try {
    console.log('🗑️ Deleting progress logs for User 5...');
    
    const deleteResult = await pool.query('DELETE FROM progress_logs WHERE user_id = 5');
    console.log(`✅ Deleted ${deleteResult.rowCount} progress log(s) for User 5`);
    
    const countResult = await pool.query('SELECT COUNT(*) as remaining_logs FROM progress_logs WHERE user_id = 5');
    console.log(`📊 Remaining logs for User 5: ${countResult.rows[0].remaining_logs}`);
    
    const profileResult = await pool.query('SELECT id, full_name, weight, target_weight FROM user_profiles WHERE user_id = 5');
    if (profileResult.rows.length > 0) {
      console.log('👤 User 5 profile:', profileResult.rows[0]);
    } else {
      console.log('❌ No profile found for User 5');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
}

deleteProgressLogs();