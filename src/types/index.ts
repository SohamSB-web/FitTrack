export interface User {
  id: string;
  email: string;
  fullName?: string;
  age?: number;
  height?: number;
  weight?: number;
  gender?: string;
  activityLevel?: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  fitnessGoal?: 'weight_loss' | 'muscle_gain' | 'maintenance' | 'endurance';
  targetWeight?: number;
}

export interface WorkoutPlan {
  id: string;
  name: string;
  description?: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  durationWeeks: number;
  isCustom: boolean;
  userId?: string;
}

export interface Exercise {
  id: string;
  name: string;
  description?: string;
  muscleGroup: string;
  equipment: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  videoUrl?: string;
  instructions?: string[];
}

export interface UserWorkout {
  id: string;
  userId: string;
  workoutPlanId?: string;
  scheduledDate: string;
  completed: boolean;
  completedAt?: string;
  notes?: string;
}

export interface WorkoutLog {
  id: string;
  userId: string;
  exerciseId: string;
  setsCompleted: number;
  repsCompleted: number;
  weightUsed?: number;
  durationSeconds?: number;
  createdAt: string;
}

export interface MealPlan {
  id: string;
  userId: string;
  name: string;
  dailyCalories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatsGrams: number;
  isActive: boolean;
}

export interface Meal {
  id: string;
  mealPlanId: string;
  name: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatsGrams: number;
  recipe?: string;
  ingredients?: string[];
}

export interface ProgressLog {
  id: string;
  userId: string;
  logDate: string;
  weight?: number;
  bodyFatPercentage?: number;
  chest?: number;
  waist?: number;
  hips?: number;
  arms?: number;
  thighs?: number;
  notes?: string;
}

export interface Achievement {
  id: string;
  userId: string;
  achievementType: string;
  title: string;
  description?: string;
  earnedAt: string;
}

export interface Reminder {
  id: string;
  userId: string;
  reminderType: 'workout' | 'water' | 'meal';
  time: string;
  daysOfWeek: number[];
  enabled: boolean;
  message?: string;
}

export interface ChatConversation {
  id: string;
  userId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}
