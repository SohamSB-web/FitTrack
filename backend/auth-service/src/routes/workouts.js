const express = require('express');
const jwt = require('jsonwebtoken');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const router = express.Router();

// Load proto file and create gRPC client
let exerciseGrpcClient = null;

try {
  const PROTO_PATH = path.join(__dirname, '../../proto/exercise.proto');
  const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
  });

  const exerciseProto = grpc.loadPackageDefinition(packageDefinition).exercise;

  // Create gRPC client
  exerciseGrpcClient = new exerciseProto.ExerciseService(
    'localhost:50051',
    grpc.credentials.createInsecure()
  );
  
  console.log('[Workouts Route] gRPC client initialized successfully');
} catch (error) {
  console.error('[Workouts Route] Failed to initialize gRPC client:', error.message);
  console.error('[Workouts Route] Workout routes will return 503 errors');
}

// JWT Authentication Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Create Workout - API Gateway endpoint
router.post('/', authenticateToken, async (req, res) => {
  console.log('[Auth Service] Received workout creation request');
  console.log('[Auth Service] User ID from JWT:', req.user.userId);
  console.log('[Auth Service] Workout data:', req.body);

  // Check if gRPC client is available
  if (!exerciseGrpcClient) {
    console.error('[Auth Service] gRPC client not initialized');
    return res.status(503).json({ 
      error: 'Exercise service unavailable',
      details: 'gRPC client not initialized. Check if Exercise Service is running.'
    });
  }

  try {
    const { title, exercises, date } = req.body;

    if (!title || !exercises || !Array.isArray(exercises)) {
      return res.status(400).json({ error: 'Invalid workout data' });
    }

    console.log('[Auth Service] Forwarding to Exercise Service via gRPC...');

    // Make gRPC call to Exercise Service
    const grpcResponse = await new Promise((resolve, reject) => {
      exerciseGrpcClient.CreateWorkout(
        {
          userId: req.user.userId.toString(),
          title: title,
          exercises: exercises,
          date: date || new Date().toISOString()
        },
        (error, response) => {
          if (error) {
            console.error('[Auth Service] gRPC Error:', error);
            reject(error);
          } else {
            console.log('[Auth Service] gRPC Success:', response);
            resolve(response);
          }
        }
      );
    });

    res.status(201).json({
      message: 'Workout created successfully',
      workout: grpcResponse
    });
  } catch (error) {
    console.error('[Auth Service] Failed to create workout:', error);
    res.status(500).json({ error: 'Failed to create workout' });
  }
});

// Get Workouts for User
router.get('/', authenticateToken, async (req, res) => {
  console.log('[Auth Service] Received get workouts request');
  console.log('[Auth Service] User ID from JWT:', req.user.userId);

  // Check if gRPC client is available
  if (!exerciseGrpcClient) {
    console.error('[Auth Service] gRPC client not initialized');
    return res.status(503).json({ 
      error: 'Exercise service unavailable',
      details: 'gRPC client not initialized. Check if Exercise Service is running.'
    });
  }

  try {
    console.log('[Auth Service] Forwarding to Exercise Service via gRPC...');

    const grpcResponse = await new Promise((resolve, reject) => {
      exerciseGrpcClient.GetWorkouts(
        {
          userId: req.user.userId.toString()
        },
        (error, response) => {
          if (error) {
            console.error('[Auth Service] gRPC Error:', error);
            reject(error);
          } else {
            console.log('[Auth Service] gRPC Success');
            resolve(response);
          }
        }
      );
    });

    res.status(200).json({
      workouts: grpcResponse.workouts || []
    });
  } catch (error) {
    console.error('[Auth Service] Failed to get workouts:', error);
    res.status(500).json({ error: 'Failed to get workouts' });
  }
});

module.exports = router;
