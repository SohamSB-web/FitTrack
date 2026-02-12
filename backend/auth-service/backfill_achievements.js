require('dotenv').config();
const { pool } = require('./src/config/database');

// Achievement definitions (same as in achievements.js)
const ACHIEVEMENTS = {
  WELCOME: {
    id: 'welcome',
    title: 'Welcome to FitTrack!',
    description: 'Started your fitness journey with us',
    icon: '🎉',
    points: 10
  },
  FIRST_LOGIN: {
    id: 'first_login',
    title: 'First Steps',
    description: 'Completed your first login',
    icon: '👋',
    points: 5
  },
  FIRST_WORKOUT: {
    id: 'first_workout',
    title: 'Getting Started',
    description: 'Completed your very first workout',
    icon: '💪',
    points: 20
  },
  WORKOUTS_5: {
    id: 'workouts_5',
    title: 'Momentum Builder',
    description: 'Completed 5 workouts',
    icon: '🏃',
    points: 50
  },
  WORKOUTS_10: {
    id: 'workouts_10',
    title: 'Dedicated Athlete',
    description: 'Completed 10 workouts',
    icon: '🏋️',
    points: 100
  },
  WORKOUTS_25: {
    id: 'workouts_25',
    title: 'Fitness Enthusiast',
    description: 'Completed 25 workouts',
    icon: '🔥',
    points: 200
  },
  WORKOUTS_50: {
    id: 'workouts_50',
    title: 'Training Beast',
    description: 'Completed 50 workouts',
    icon: '🦾',
    points: 300
  },
  WORKOUTS_100: {
    id: 'workouts_100',
    title: 'Century Club',
    description: 'Completed 100 workouts - Elite status!',
    icon: '👑',
    points: 500
  },
  STREAK_3: {
    id: 'streak_3',
    title: 'Consistency Starter',
    description: 'Worked out 3 days in a row',
    icon: '🔥',
    points: 30
  },
  STREAK_7: {
    id: 'streak_7',
    title: 'Week Warrior',
    description: 'Worked out 7 days in a row',
    icon: '⚡',
    points: 70
  },
  FIRST_PROGRESS_LOG: {
    id: 'first_progress_log',
    title: 'Progress Tracker',
    description: 'Logged your first progress entry',
    icon: '📊',
    points: 15
  },
  CHAT_FIRST: {
    id: 'chat_first',
    title: 'AI Assistant User',
    description: 'Had your first chat with the AI coach',
    icon: '🤖',
    points: 10
  },
  PROFILE_COMPLETE: {
    id: 'profile_complete',
    title: 'Profile Pro',
    description: 'Completed your profile with all details',
    icon: '📝',
    points: 25
  }
};

// Function to award achievement
const awardAchievement = async (userId, achievementKey, earnedAt = new Date()) => {
  const achievement = ACHIEVEMENTS[achievementKey];
  if (!achievement) return null;
  
  try {
    // Check if user already has this achievement
    const existing = await pool.query(`
      SELECT id FROM achievements 
      WHERE user_id = $1 AND achievement_id = $2
    `, [userId, achievement.id]);
    
    if (existing.rows.length > 0) {
      console.log(`User ${userId} already has achievement: ${achievement.title}`);
      return null; // Already has this achievement
    }
    
    // Award the achievement
    const result = await pool.query(`
      INSERT INTO achievements (user_id, achievement_id, title, description, icon, points, earned_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [userId, achievement.id, achievement.title, achievement.description, achievement.icon, achievement.points, earnedAt]);
    
    console.log(`✅ Awarded to User ${userId}: ${achievement.title}`);
    return result.rows[0];
  } catch (error) {
    console.error(`❌ Error awarding achievement ${achievementKey} to user ${userId}:`, error.message);
    return null;
  }
};

// Main backfill function
const backfillAchievements = async () => {
  console.log('🚀 Starting achievement backfill for users 1, 2, 3, 4...\n');
  
  const userIds = [1, 2, 3, 4];
  
  try {
    // First, get user data overview
    console.log('📊 User Data Overview:');
    const userOverview = await pool.query(`
      SELECT u.id, u.name, u.email, u.created_at,
             COUNT(DISTINCT uw.id) as total_workouts,
             COUNT(DISTINCT pl.id) as progress_logs,
             COUNT(DISTINCT cc.id) as chat_conversations,
             COUNT(DISTINCT up.id) as has_profile
      FROM users u
      LEFT JOIN user_workouts uw ON u.id = uw.user_id AND uw.completed = true
      LEFT JOIN progress_logs pl ON u.id = pl.user_id
      LEFT JOIN chat_conversations cc ON u.id = cc.user_id
      LEFT JOIN user_profiles up ON u.id = up.user_id AND up.onboarding_completed = true
      WHERE u.id IN (1, 2, 3, 4)
      GROUP BY u.id, u.name, u.email, u.created_at
      ORDER BY u.id
    `);
    
    console.table(userOverview.rows);
    console.log('\n');
    
    // Award achievements for each user
    for (const user of userOverview.rows) {
      console.log(`🎯 Processing achievements for User ${user.id} (${user.name}):`);
      
      // Award basic achievements
      await awardAchievement(user.id, 'WELCOME', new Date(user.created_at));
      await awardAchievement(user.id, 'FIRST_LOGIN', new Date(user.created_at.getTime() + 60000));
      
      // Award workout achievements based on count
      if (user.total_workouts >= 1) {
        await awardAchievement(user.id, 'FIRST_WORKOUT');
      }
      if (user.total_workouts >= 5) {
        await awardAchievement(user.id, 'WORKOUTS_5');
      }
      if (user.total_workouts >= 10) {
        await awardAchievement(user.id, 'WORKOUTS_10');
      }
      if (user.total_workouts >= 25) {
        await awardAchievement(user.id, 'WORKOUTS_25');
      }
      if (user.total_workouts >= 50) {
        await awardAchievement(user.id, 'WORKOUTS_50');
      }
      if (user.total_workouts >= 100) {
        await awardAchievement(user.id, 'WORKOUTS_100');
      }
      
      // Award streak achievements (simplified - if they have 3+ workouts)
      if (user.total_workouts >= 3) {
        await awardAchievement(user.id, 'STREAK_3');
      }
      if (user.total_workouts >= 7) {
        await awardAchievement(user.id, 'STREAK_7');
      }
      
      // Award progress log achievements
      if (user.progress_logs >= 1) {
        await awardAchievement(user.id, 'FIRST_PROGRESS_LOG');
      }
      
      // Award chat achievements
      if (user.chat_conversations >= 1) {
        await awardAchievement(user.id, 'CHAT_FIRST');
      }
      
      // Award profile completion achievement
      if (user.has_profile >= 1) {
        await awardAchievement(user.id, 'PROFILE_COMPLETE');
      }
      
      console.log('');
    }
    
    // Show final summary
    console.log('🏆 Final Achievement Summary:');
    const summary = await pool.query(`
      SELECT 
        u.id,
        u.name,
        COUNT(a.id) as total_achievements,
        COALESCE(SUM(a.points), 0) as total_points
      FROM users u
      LEFT JOIN achievements a ON u.id = a.user_id
      WHERE u.id IN (1, 2, 3, 4)
      GROUP BY u.id, u.name
      ORDER BY u.id
    `);
    
    console.table(summary.rows);
    
    console.log('\n✅ Achievement backfill completed successfully!');
    
  } catch (error) {
    console.error('❌ Error during backfill:', error);
  } finally {
    await pool.end();
  }
};

// Run the backfill
if (require.main === module) {
  backfillAchievements();
}

module.exports = { backfillAchievements, awardAchievement };