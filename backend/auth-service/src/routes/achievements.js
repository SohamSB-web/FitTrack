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

// Achievement definitions
const ACHIEVEMENTS = {
  // Welcome achievements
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
  
  // Workout achievements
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
  
  // Streak achievements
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
  STREAK_14: {
    id: 'streak_14',
    title: 'Two Week Champion',
    description: 'Worked out 14 days in a row',
    icon: '🎯',
    points: 140
  },
  STREAK_30: {
    id: 'streak_30',
    title: 'Monthly Master',
    description: 'Worked out 30 days in a row - Incredible!',
    icon: '🏆',
    points: 300
  },
  
  // Progress achievements
  FIRST_PROGRESS_LOG: {
    id: 'first_progress_log',
    title: 'Progress Tracker',
    description: 'Logged your first progress entry',
    icon: '📊',
    points: 15
  },
  WEIGHT_GOAL_25: {
    id: 'weight_goal_25',
    title: 'Quarter Way There',
    description: 'Reached 25% of your weight goal',
    icon: '🎯',
    points: 50
  },
  WEIGHT_GOAL_50: {
    id: 'weight_goal_50',
    title: 'Halfway Hero',
    description: 'Reached 50% of your weight goal',
    icon: '⭐',
    points: 100
  },
  WEIGHT_GOAL_75: {
    id: 'weight_goal_75',
    title: 'Almost There',
    description: 'Reached 75% of your weight goal',
    icon: '🌟',
    points: 150
  },
  WEIGHT_GOAL_100: {
    id: 'weight_goal_100',
    title: 'Goal Crusher',
    description: 'Achieved your weight goal - Amazing!',
    icon: '🏅',
    points: 250
  },
  
  // Engagement achievements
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
  },
  EARLY_BIRD: {
    id: 'early_bird',
    title: 'Early Bird',
    description: 'Completed a workout before 8 AM',
    icon: '🌅',
    points: 20
  },
  NIGHT_OWL: {
    id: 'night_owl',
    title: 'Night Owl',
    description: 'Completed a workout after 8 PM',
    icon: '🌙',
    points: 20
  }
};

// Function to award achievement
const awardAchievement = async (userId, achievementKey) => {
  const achievement = ACHIEVEMENTS[achievementKey];
  if (!achievement) return null;
  
  try {
    // Check if user already has this achievement
    const existing = await pool.query(`
      SELECT id FROM achievements 
      WHERE user_id = $1 AND achievement_id = $2
    `, [userId, achievement.id]);
    
    if (existing.rows.length > 0) {
      return null; // Already has this achievement
    }
    
    // Award the achievement
    const result = await pool.query(`
      INSERT INTO achievements (user_id, achievement_id, title, description, icon, points, earned_at)
      VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
      RETURNING *
    `, [userId, achievement.id, achievement.title, achievement.description, achievement.icon, achievement.points]);
    
    return result.rows[0];
  } catch (error) {
    console.error('Error awarding achievement:', error);
    return null;
  }
};

// Function to calculate workout streak
const calculateWorkoutStreak = async (userId) => {
  try {
    // Get workout dates in descending order
    const result = await pool.query(`
      SELECT DISTINCT DATE(completed_at) as workout_date
      FROM user_workouts 
      WHERE user_id = $1 AND completed = true
      ORDER BY workout_date DESC
    `, [userId]);
    
    if (result.rows.length === 0) return 0;
    
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < result.rows.length; i++) {
      const workoutDate = new Date(result.rows[i].workout_date);
      const expectedDate = new Date(today);
      expectedDate.setDate(today.getDate() - i);
      
      if (workoutDate.getTime() === expectedDate.getTime()) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  } catch (error) {
    console.error('Error calculating workout streak:', error);
    return 0;
  }
};

// Function to check time-based achievements
const checkTimeBasedAchievements = async (userId, workoutTime) => {
  const newAchievements = [];
  
  if (workoutTime) {
    const hour = new Date(workoutTime).getHours();
    
    // Early bird achievement (before 8 AM)
    if (hour < 8) {
      const achievement = await awardAchievement(userId, 'EARLY_BIRD');
      if (achievement) newAchievements.push(achievement);
    }
    
    // Night owl achievement (after 8 PM)
    if (hour >= 20) {
      const achievement = await awardAchievement(userId, 'NIGHT_OWL');
      if (achievement) newAchievements.push(achievement);
    }
  }
  
  return newAchievements;
};

// Function to check and award achievements based on user stats
const checkAchievements = async (userId, options = {}) => {
  try {
    const newAchievements = [];
    
    // Check workout count achievements
    const workoutCount = await pool.query(`
      SELECT COUNT(*) as count FROM user_workouts 
      WHERE user_id = $1 AND completed = true
    `, [userId]);
    
    const count = parseInt(workoutCount.rows[0].count);
    
    // Award workout count achievements
    if (count === 1) {
      const achievement = await awardAchievement(userId, 'FIRST_WORKOUT');
      if (achievement) newAchievements.push(achievement);
    }
    if (count === 5) {
      const achievement = await awardAchievement(userId, 'WORKOUTS_5');
      if (achievement) newAchievements.push(achievement);
    }
    if (count === 10) {
      const achievement = await awardAchievement(userId, 'WORKOUTS_10');
      if (achievement) newAchievements.push(achievement);
    }
    if (count === 25) {
      const achievement = await awardAchievement(userId, 'WORKOUTS_25');
      if (achievement) newAchievements.push(achievement);
    }
    if (count === 50) {
      const achievement = await awardAchievement(userId, 'WORKOUTS_50');
      if (achievement) newAchievements.push(achievement);
    }
    if (count === 100) {
      const achievement = await awardAchievement(userId, 'WORKOUTS_100');
      if (achievement) newAchievements.push(achievement);
    }
    
    // Check workout streak achievements
    const streak = await calculateWorkoutStreak(userId);
    
    if (streak === 3) {
      const achievement = await awardAchievement(userId, 'STREAK_3');
      if (achievement) newAchievements.push(achievement);
    }
    if (streak === 7) {
      const achievement = await awardAchievement(userId, 'STREAK_7');
      if (achievement) newAchievements.push(achievement);
    }
    if (streak === 14) {
      const achievement = await awardAchievement(userId, 'STREAK_14');
      if (achievement) newAchievements.push(achievement);
    }
    if (streak === 30) {
      const achievement = await awardAchievement(userId, 'STREAK_30');
      if (achievement) newAchievements.push(achievement);
    }
    
    // Check time-based achievements if workout time is provided
    if (options.workoutTime) {
      const timeAchievements = await checkTimeBasedAchievements(userId, options.workoutTime);
      newAchievements.push(...timeAchievements);
    }
    
    // Check progress log achievements
    const progressCount = await pool.query(`
      SELECT COUNT(*) as count FROM progress_logs 
      WHERE user_id = $1
    `, [userId]);
    
    if (parseInt(progressCount.rows[0].count) === 1) {
      const achievement = await awardAchievement(userId, 'FIRST_PROGRESS_LOG');
      if (achievement) newAchievements.push(achievement);
    }
    
    // Check chat achievements
    const chatCount = await pool.query(`
      SELECT COUNT(DISTINCT conversation_id) as count FROM chat_messages 
      WHERE conversation_id IN (
        SELECT id FROM chat_conversations WHERE user_id = $1
      )
    `, [userId]);
    
    if (parseInt(chatCount.rows[0].count) === 1) {
      const achievement = await awardAchievement(userId, 'CHAT_FIRST');
      if (achievement) newAchievements.push(achievement);
    }
    
    // Check weight goal achievements
    const weightGoalProgress = await pool.query(`
      SELECT 
        p.current_weight,
        p.goal_weight,
        p.starting_weight
      FROM profiles p
      WHERE p.user_id = $1 AND p.goal_weight IS NOT NULL
    `, [userId]);
    
    if (weightGoalProgress.rows.length > 0) {
      const { current_weight, goal_weight, starting_weight } = weightGoalProgress.rows[0];
      
      if (current_weight && goal_weight && starting_weight) {
        const totalWeightChange = Math.abs(goal_weight - starting_weight);
        const currentWeightChange = Math.abs(current_weight - starting_weight);
        const progressPercentage = (currentWeightChange / totalWeightChange) * 100;
        
        if (progressPercentage >= 25 && progressPercentage < 50) {
          const achievement = await awardAchievement(userId, 'WEIGHT_GOAL_25');
          if (achievement) newAchievements.push(achievement);
        }
        if (progressPercentage >= 50 && progressPercentage < 75) {
          const achievement = await awardAchievement(userId, 'WEIGHT_GOAL_50');
          if (achievement) newAchievements.push(achievement);
        }
        if (progressPercentage >= 75 && progressPercentage < 100) {
          const achievement = await awardAchievement(userId, 'WEIGHT_GOAL_75');
          if (achievement) newAchievements.push(achievement);
        }
        if (progressPercentage >= 100) {
          const achievement = await awardAchievement(userId, 'WEIGHT_GOAL_100');
          if (achievement) newAchievements.push(achievement);
        }
      }
    }
    
    return newAchievements;
  } catch (error) {
    console.error('Error checking achievements:', error);
    return [];
  }
};

// GET /api/achievements - Get all user achievements
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT * FROM achievements
      WHERE user_id = $1
      ORDER BY earned_at DESC
    `, [req.userId]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching achievements:', error);
    res.status(500).json({ error: 'Failed to fetch achievements' });
  }
});

// POST /api/achievements/check - Check and award new achievements
router.post('/check', async (req, res) => {
  try {
    const options = req.body || {};
    const newAchievements = await checkAchievements(req.userId, options);
    res.json({ newAchievements });
  } catch (error) {
    console.error('Error checking achievements:', error);
    res.status(500).json({ error: 'Failed to check achievements' });
  }
});

// POST /api/achievements/first-login - Award first login achievement
router.post('/first-login', async (req, res) => {
  try {
    const welcomeAchievement = await awardAchievement(req.userId, 'WELCOME');
    const loginAchievement = await awardAchievement(req.userId, 'FIRST_LOGIN');
    
    const achievements = [welcomeAchievement, loginAchievement].filter(a => a !== null);
    res.json({ achievements });
  } catch (error) {
    console.error('Error awarding first login achievements:', error);
    res.status(500).json({ error: 'Failed to award achievements' });
  }
});

// GET /api/achievements/stats - Get user achievement stats
router.get('/stats', async (req, res) => {
  try {
    // Get total achievements
    const totalResult = await pool.query(`
      SELECT COUNT(*) as total, SUM(points) as total_points
      FROM achievements WHERE user_id = $1
    `, [req.userId]);
    
    // Get current workout streak
    const workoutStreak = await calculateWorkoutStreak(req.userId);
    
    // Get total workouts
    const workoutCount = await pool.query(`
      SELECT COUNT(*) as count FROM user_workouts 
      WHERE user_id = $1 AND completed = true
    `, [req.userId]);
    
    // Get recent achievements (last 7 days)
    const recentAchievements = await pool.query(`
      SELECT * FROM achievements
      WHERE user_id = $1 AND earned_at >= CURRENT_DATE - INTERVAL '7 days'
      ORDER BY earned_at DESC
    `, [req.userId]);
    
    res.json({
      totalAchievements: parseInt(totalResult.rows[0].total) || 0,
      totalPoints: parseInt(totalResult.rows[0].total_points) || 0,
      currentStreak: workoutStreak,
      totalWorkouts: parseInt(workoutCount.rows[0].count) || 0,
      recentAchievements: recentAchievements.rows
    });
  } catch (error) {
    console.error('Error fetching achievement stats:', error);
    res.status(500).json({ error: 'Failed to fetch achievement stats' });
  }
});

module.exports = router;
