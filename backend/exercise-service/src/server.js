require('dotenv').config();
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const mongoose = require('mongoose');
const path = require('path');

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/fittrack';
mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

mongoose.connection.on('connected', () => {
  console.log('[Exercise Service] Connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('[Exercise Service] MongoDB connection error:', err);
});

// Mongoose Schema
const exerciseSchema = new mongoose.Schema({
  name: String,
  sets: Number,
  reps: Number
});

const workoutSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  title: { type: String, required: true },
  exercises: [exerciseSchema],
  date: { type: Date, default: Date.now }
});

const Workout = mongoose.model('Workout', workoutSchema);

// Load Proto File
const PROTO_PATH = path.join(__dirname, '../proto/exercise.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
});

const exerciseProto = grpc.loadPackageDefinition(packageDefinition).exercise;

// gRPC Service Implementation
const createWorkout = async (call, callback) => {
  console.log('[Exercise Service] Received CreateWorkout gRPC call');
  console.log('[Exercise Service] User ID:', call.request.userId);
  console.log('[Exercise Service] Workout data:', call.request);

  try {
    const workout = new Workout({
      userId: call.request.userId,
      title: call.request.title,
      exercises: call.request.exercises,
      date: call.request.date || new Date()
    });

    await workout.save();
    console.log('[Exercise Service] Workout saved to MongoDB:', workout._id);

    callback(null, {
      workoutId: workout._id.toString(),
      message: 'Workout created successfully'
    });
  } catch (error) {
    console.error('[Exercise Service] Error creating workout:', error);
    callback({
      code: grpc.status.INTERNAL,
      message: 'Failed to create workout'
    });
  }
};

const getWorkouts = async (call, callback) => {
  console.log('[Exercise Service] Received GetWorkouts gRPC call');
  console.log('[Exercise Service] User ID:', call.request.userId);

  try {
    const workouts = await Workout.find({ userId: call.request.userId }).sort({ date: -1 });
    
    const formattedWorkouts = workouts.map(workout => ({
      workoutId: workout._id.toString(),
      userId: workout.userId,
      title: workout.title,
      exercises: workout.exercises,
      date: workout.date.toISOString()
    }));

    console.log('[Exercise Service] Found', formattedWorkouts.length, 'workouts');

    callback(null, {
      workouts: formattedWorkouts
    });
  } catch (error) {
    console.error('[Exercise Service] Error getting workouts:', error);
    callback({
      code: grpc.status.INTERNAL,
      message: 'Failed to get workouts'
    });
  }
};

const deleteWorkout = async (call, callback) => {
  console.log('[Exercise Service] Received DeleteWorkout gRPC call');
  console.log('[Exercise Service] Workout ID:', call.request.workoutId);

  try {
    await Workout.findByIdAndDelete(call.request.workoutId);
    console.log('[Exercise Service] Workout deleted');

    callback(null, {
      message: 'Workout deleted successfully'
    });
  } catch (error) {
    console.error('[Exercise Service] Error deleting workout:', error);
    callback({
      code: grpc.status.INTERNAL,
      message: 'Failed to delete workout'
    });
  }
};

// Create gRPC Server
const server = new grpc.Server();

server.addService(exerciseProto.ExerciseService.service, {
  CreateWorkout: createWorkout,
  GetWorkouts: getWorkouts,
  DeleteWorkout: deleteWorkout
});

// Start Server
const PORT = process.env.GRPC_PORT || '50051';
server.bindAsync(
  `0.0.0.0:${PORT}`,
  grpc.ServerCredentials.createInsecure(),
  (error, port) => {
    if (error) {
      console.error('[Exercise Service] Failed to start server:', error);
      return;
    }
    console.log(`[Exercise Service] gRPC server running on port ${port}`);
  }
);
