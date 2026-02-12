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

// Enhanced AI response generator with specific exercise instructions
const generateAIResponse = (userMessage) => {
  const lower = userMessage.toLowerCase();
  
  // Specific exercise instructions
  if (lower.includes('bench press') || lower.includes('benchpress')) {
    return "🏋️ **Bench Press Form Guide**\n\n**Setup:**\n• Lie flat on the bench with eyes under the barbell\n• Plant feet firmly on the ground\n• Arch your back slightly and squeeze shoulder blades together\n• Grip the bar slightly wider than shoulder-width\n\n**Execution:**\n• Unrack the bar and position it over your chest\n• Lower the bar slowly to your chest (around nipple level)\n• Pause briefly, then press the bar up explosively\n• Keep your wrists straight and elbows at 45° angle\n\n**Safety Tips:**\n• Always use a spotter for heavy weights\n• Start with lighter weight to master form\n• Keep your core tight throughout the movement";
  }
  
  if (lower.includes('squat') && (lower.includes('how') || lower.includes('do') || lower.includes('form'))) {
    return "🦵 **Squat Form Guide**\n\n**Setup:**\n• Stand with feet shoulder-width apart\n• Point toes slightly outward (15-30 degrees)\n• Keep chest up and core engaged\n• Look straight ahead or slightly up\n\n**Execution:**\n• Begin by pushing hips back (like sitting in a chair)\n• Bend knees and lower until thighs are parallel to ground\n• Keep knees tracking over toes\n• Drive through heels to return to standing\n• Keep your back straight throughout\n\n**Common Mistakes:**\n• Knees caving inward\n• Leaning too far forward\n• Not going deep enough\n• Rising on toes";
  }
  
  if (lower.includes('deadlift') && (lower.includes('how') || lower.includes('do') || lower.includes('form'))) {
    return "💪 **Deadlift Form Guide**\n\n**Setup:**\n• Stand with feet hip-width apart\n• Bar should be over mid-foot (about 1 inch from shins)\n• Bend at hips and knees to grip the bar\n• Keep back straight and chest up\n\n**Execution:**\n• Engage your lats and core\n• Drive through heels and extend hips and knees simultaneously\n• Keep the bar close to your body throughout the lift\n• Stand tall with shoulders back at the top\n• Reverse the movement to lower the bar\n\n**Key Points:**\n• This is a hip-hinge movement, not a squat\n• Keep the bar path vertical\n• Don't hyperextend at the top";
  }
  
  if (lower.includes('push') && lower.includes('up') && (lower.includes('how') || lower.includes('do') || lower.includes('form'))) {
    return "💯 **Push-Up Form Guide**\n\n**Setup:**\n• Start in plank position with hands slightly wider than shoulders\n• Keep body in straight line from head to heels\n• Engage your core and glutes\n\n**Execution:**\n• Lower your chest toward the ground\n• Keep elbows at 45° angle to your body\n• Go down until chest nearly touches the floor\n• Push back up to starting position\n• Maintain straight body line throughout\n\n**Progressions:**\n• Beginner: Wall push-ups or knee push-ups\n• Intermediate: Standard push-ups\n• Advanced: Diamond push-ups, archer push-ups\n\n**Common Mistakes:**\n• Sagging hips\n• Flaring elbows too wide\n• Not going down far enough";
  }
  
  if (lower.includes('pull') && lower.includes('up') && (lower.includes('how') || lower.includes('do') || lower.includes('form'))) {
    return "🎯 **Pull-Up Form Guide**\n\n**Setup:**\n• Hang from the bar with palms facing away (overhand grip)\n• Hands slightly wider than shoulder-width\n• Start from a dead hang with arms fully extended\n• Engage your core\n\n**Execution:**\n• Pull yourself up by engaging your lats and back muscles\n• Aim to get your chin over the bar\n• Control the descent back to starting position\n• Avoid swinging or using momentum\n\n**Progressions:**\n• Beginner: Assisted pull-ups or negative pull-ups\n• Intermediate: Standard pull-ups\n• Advanced: Weighted pull-ups, muscle-ups\n\n**Grip Variations:**\n• Wide grip: Targets lats more\n• Close grip: Targets biceps more\n• Neutral grip: Easier on wrists";
  }
  
  if (lower.includes('plank') && (lower.includes('how') || lower.includes('do') || lower.includes('form'))) {
    return "🧘 **Plank Form Guide**\n\n**Setup:**\n• Start in forearm plank position\n• Elbows directly under shoulders\n• Forearms parallel to each other\n• Keep body in straight line from head to heels\n\n**Execution:**\n• Engage your core, glutes, and legs\n• Keep your head in neutral position\n• Breathe normally - don't hold your breath\n• Hold the position for the desired time\n\n**Common Mistakes:**\n• Hips sagging or piking up\n• Looking up or down (keep head neutral)\n• Holding breath\n• Placing elbows too far forward\n\n**Progressions:**\n• Beginner: Knee plank (30-60 seconds)\n• Intermediate: Standard plank (1-2 minutes)\n• Advanced: Single-arm or single-leg plank";
  }
  
  // General categories
  if (lower.includes('workout') || lower.includes('exercise') || lower.includes('routine')) {
    return "🏃 **Workout Guidance**\n\nI can help you with:\n• Exercise form and technique\n• Workout routines for different goals\n• Progression strategies\n• Exercise modifications\n\nWhat specific exercise or workout topic would you like to know about? Try asking:\n• \"How to do bench press\"\n• \"Best exercises for chest\"\n• \"Beginner workout routine\"\n• \"How to build muscle\"";
  }
  
  if (lower.includes('diet') || lower.includes('nutrition') || lower.includes('meal') || lower.includes('food')) {
    return "🥗 **Nutrition Guidance**\n\nNutrition is crucial for your fitness goals! Here's what I can help with:\n\n**For Muscle Building:**\n• Eat in a slight caloric surplus (300-500 calories)\n• Consume 1-1.2g protein per lb of bodyweight\n• Include complex carbs for energy\n• Don't forget healthy fats\n\n**For Fat Loss:**\n• Create a moderate caloric deficit (300-500 calories)\n• Maintain high protein (0.8-1g per lb)\n• Focus on whole, unprocessed foods\n• Stay hydrated (3-4 liters daily)\n\nWhat specific nutrition question do you have?";
  }
  
  if (lower.includes('protein') || lower.includes('calories') || lower.includes('macro')) {
    return "📊 **Macronutrient Guidelines**\n\n**Protein:**\n• Muscle building: 1-1.2g per lb bodyweight\n• Fat loss: 0.8-1g per lb bodyweight\n• Spread across 4-5 meals for optimal absorption\n\n**Carbohydrates:**\n• Active individuals: 2-3g per lb bodyweight\n• Focus on complex carbs (oats, rice, potatoes)\n• Time around workouts for best performance\n\n**Fats:**\n• 0.3-0.5g per lb bodyweight\n• Essential for hormone production\n• Include omega-3s from fish, nuts, seeds\n\n**Hydration:**\n• Aim for 3-4 liters of water daily\n• More if you're very active or in hot weather";
  }
  
  if (lower.includes('rest') || lower.includes('recovery') || lower.includes('sleep')) {
    return "😴 **Recovery Essentials**\n\nRecovery is where the magic happens! Here's how to optimize it:\n\n**Sleep:**\n• 7-9 hours of quality sleep nightly\n• Consistent sleep schedule\n• Cool, dark, quiet environment\n• No screens 1 hour before bed\n\n**Active Recovery:**\n• Light walking or yoga on rest days\n• Stretching and mobility work\n• 1-2 complete rest days per week\n\n**Nutrition for Recovery:**\n• Post-workout protein within 2 hours\n• Stay hydrated throughout the day\n• Anti-inflammatory foods (berries, fish, leafy greens)\n\n**Stress Management:**\n• Meditation or deep breathing\n• Manage work/life stress\n• Listen to your body's signals";
  }
  
  if (lower.includes('lose weight') || lower.includes('fat loss') || lower.includes('cutting')) {
    return "⚖️ **Fat Loss Strategy**\n\n**The Fundamentals:**\n• Create a moderate caloric deficit (300-500 calories/day)\n• Prioritize protein to preserve muscle\n• Include both cardio and strength training\n• Be patient - aim for 1-2 lbs loss per week\n\n**Exercise Approach:**\n• Strength training 3-4x per week\n• Cardio 2-3x per week (HIIT or steady-state)\n• Stay active throughout the day\n\n**Nutrition Tips:**\n• Track your food intake\n• Eat whole, minimally processed foods\n• Stay hydrated\n• Don't cut calories too drastically\n\nRemember: Consistency beats perfection!";
  }
  
  if (lower.includes('build muscle') || lower.includes('gain muscle') || lower.includes('bulking')) {
    return "💪 **Muscle Building Strategy**\n\n**Training:**\n• Progressive overload is key\n• Focus on compound movements\n• Train each muscle group 2-3x per week\n• 6-20 reps per set for hypertrophy\n• Rest 2-3 minutes between sets\n\n**Nutrition:**\n• Eat in a caloric surplus (300-500 calories)\n• 1-1.2g protein per lb bodyweight\n• Don't neglect carbs - they fuel your workouts\n• Aim for 0.3-0.5g fat per lb bodyweight\n\n**Recovery:**\n• Get adequate sleep (7-9 hours)\n• Allow 48 hours rest between training same muscle\n• Manage stress levels\n\nPatience is crucial - muscle building takes time!";
  }
  
  // Default response
  return "🤖 **Your AI Fitness Coach**\n\nI'm here to help you achieve your fitness goals! I can assist with:\n\n• **Exercise Form** - Proper technique for all major exercises\n• **Workout Plans** - Routines for different goals and experience levels\n• **Nutrition Advice** - Macro guidance and meal planning\n• **Recovery Tips** - Sleep, rest, and injury prevention\n• **Goal-Specific Advice** - Fat loss, muscle building, strength, endurance\n\nTry asking me something specific like:\n• \"How to do squats properly\"\n• \"Best exercises for building chest\"\n• \"What should I eat to build muscle\"\n• \"How much protein do I need\"\n\nWhat would you like to know about fitness?";
};

// GET /api/chat/conversations - Get all user conversations
router.get('/conversations', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        c.*,
        COUNT(m.id) as message_count,
        MAX(m.created_at) as last_message_at
      FROM chat_conversations c
      LEFT JOIN chat_messages m ON c.id = m.conversation_id
      WHERE c.user_id = $1
      GROUP BY c.id
      ORDER BY last_message_at DESC NULLS LAST, c.created_at DESC
    `, [req.userId]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
});

// POST /api/chat/conversations - Create new conversation
router.post('/conversations', async (req, res) => {
  try {
    const { title } = req.body;
    
    const result = await pool.query(`
      INSERT INTO chat_conversations (user_id, title)
      VALUES ($1, $2)
      RETURNING *
    `, [req.userId, title || 'New Conversation']);
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error creating conversation:', error);
    res.status(500).json({ error: 'Failed to create conversation' });
  }
});

// GET /api/chat/conversations/:id/messages - Get messages for a conversation
router.get('/conversations/:id/messages', async (req, res) => {
  try {
    // Verify conversation belongs to user
    const convCheck = await pool.query(`
      SELECT id FROM chat_conversations
      WHERE id = $1 AND user_id = $2
    `, [req.params.id, req.userId]);
    
    if (convCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    
    const result = await pool.query(`
      SELECT * FROM chat_messages
      WHERE conversation_id = $1
      ORDER BY created_at ASC
    `, [req.params.id]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// POST /api/chat/conversations/:id/messages - Send message
router.post('/conversations/:id/messages', async (req, res) => {
  try {
    const { role, content } = req.body;
    
    // Verify conversation belongs to user
    const convCheck = await pool.query(`
      SELECT id FROM chat_conversations
      WHERE id = $1 AND user_id = $2
    `, [req.params.id, req.userId]);
    
    if (convCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    
    // Insert user message
    const userMsgResult = await pool.query(`
      INSERT INTO chat_messages (conversation_id, role, content)
      VALUES ($1, $2, $3)
      RETURNING *
    `, [req.params.id, 'user', content]);
    
    // Update conversation timestamp
    await pool.query(`
      UPDATE chat_conversations 
      SET updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
    `, [req.params.id]);
    
    // Generate and insert AI response
    const aiResponse = generateAIResponse(content);
    const aiMsgResult = await pool.query(`
      INSERT INTO chat_messages (conversation_id, role, content)
      VALUES ($1, 'assistant', $2)
      RETURNING *
    `, [req.params.id, aiResponse]);
    
    // TODO: Re-implement achievement checking properly
    res.json({
      userMessage: userMsgResult.rows[0],
      aiMessage: aiMsgResult.rows[0]
    });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// PUT /api/chat/conversations/:id - Update conversation title
router.put('/conversations/:id', async (req, res) => {
  try {
    const { title } = req.body;
    
    const result = await pool.query(`
      UPDATE chat_conversations 
      SET title = $2, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND user_id = $3
      RETURNING *
    `, [req.params.id, title, req.userId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating conversation:', error);
    res.status(500).json({ error: 'Failed to update conversation' });
  }
});

// DELETE /api/chat/conversations/:id - Delete conversation
router.delete('/conversations/:id', async (req, res) => {
  try {
    const result = await pool.query(`
      DELETE FROM chat_conversations
      WHERE id = $1 AND user_id = $2
      RETURNING *
    `, [req.params.id, req.userId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting conversation:', error);
    res.status(500).json({ error: 'Failed to delete conversation' });
  }
});

module.exports = router;
