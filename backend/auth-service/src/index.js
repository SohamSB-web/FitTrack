require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { testConnection } = require('./config/database');
const authRoutes = require('./routes/auth');
const workoutsRoutes = require('./routes/workouts');
const profileRoutes = require('./routes/profile');
const workoutPlansRoutes = require('./routes/workout-plans');
const userWorkoutsRoutes = require('./routes/user-workouts');
const nutritionRoutes = require('./routes/nutrition');
const progressRoutes = require('./routes/progress');
const achievementsRoutes = require('./routes/achievements');
const remindersRoutes = require('./routes/reminders');
const chatRoutes = require('./routes/chat');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'Auth Service' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/workouts', workoutsRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/workout-plans', workoutPlansRoutes);
app.use('/api/user-workouts', userWorkoutsRoutes);
app.use('/api/nutrition', nutritionRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/achievements', achievementsRoutes);
app.use('/api/reminders', remindersRoutes);
app.use('/api/chat', chatRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('[Auth Service] Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, async () => {
  console.log(`[Auth Service] Server running on port ${PORT}`);
  console.log(`[Auth Service] gRPC client configured to connect to Exercise Service on localhost:50051`);
  
  // Test database connection
  await testConnection();
});

module.exports = app;
