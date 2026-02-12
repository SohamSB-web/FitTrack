import React, { useState, useEffect } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Dumbbell, UtensilsCrossed, TrendingUp, Flame, Droplet, Calendar, Award, Sparkles } from 'lucide-react';
import { api } from '../api/axios';
import { useUser } from '../context/UserContext';

export const Dashboard: React.FC = () => {
  const { user } = useUser();
  const [isCreatingWorkout, setIsCreatingWorkout] = useState(false);
  const [loading, setLoading] = useState(true);
  const [todayWorkouts, setTodayWorkouts] = useState<any[]>([]);
  const [nutritionData, setNutritionData] = useState<any>(null);
  const [activeMealPlan, setActiveMealPlan] = useState<any>(null);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [achievementStats, setAchievementStats] = useState<any>(null);
  const [profileStats, setProfileStats] = useState<any>(null);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [workoutsRes, nutritionRes, mealPlanRes, achievementsRes, achievementStatsRes, statsRes] = await Promise.all([
          api.get('/user-workouts/today'),
          api.get('/nutrition/today'),
          api.get('/nutrition/meal-plans/active').catch(() => ({ data: null })),
          api.get('/achievements'),
          api.get('/achievements/stats'),
          api.get('/profile/stats')
        ]);
        
// All APIs are now working correctly
        
        setTodayWorkouts(workoutsRes.data);
        setNutritionData(nutritionRes.data);
        setActiveMealPlan(mealPlanRes.data);
        setAchievements(achievementsRes.data);
        setAchievementStats(achievementStatsRes.data);
        setProfileStats(statsRes.data);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleCompleteWorkout = async (workoutId: number) => {
    try {
      setIsCreatingWorkout(true);
      const response = await api.post(`/user-workouts/${workoutId}/complete`);
      
      // TODO: Re-implement achievement checking when backend is fixed
      // For now, always refresh achievements after workout completion
      try {
        const [achievementsRes, achievementStatsRes] = await Promise.all([
          api.get('/achievements'),
          api.get('/achievements/stats')
        ]);
        setAchievements(achievementsRes.data);
        setAchievementStats(achievementStatsRes.data);
      } catch (achievementError) {
        console.error('Failed to refresh achievements:', achievementError);
      }
      
      // Refresh workouts
      const workoutsResponse = await api.get('/user-workouts/today');
      setTodayWorkouts(workoutsResponse.data);
    } catch (error: any) {
      console.error('Failed to complete workout:', error);
      alert('Failed to complete workout. Please try again.');
    } finally {
      setIsCreatingWorkout(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-96">Loading...</div>;
  }

  const calorieTarget = activeMealPlan?.daily_calories || nutritionData?.goals?.calories || 2000;
  const calorieIntake = nutritionData?.totals?.calories || 0;
  const calorieDisplay = `${calorieIntake}/${calorieTarget}`;
  
  const stats = [
    { label: 'Daily Calories', value: calorieDisplay, gradient: 'from-orange-500 to-red-500', icon: Flame },
    { label: 'Current Streak', value: achievementStats?.currentStreak || '0', unit: 'days', gradient: 'from-blue-500 to-cyan-500', icon: Flame },
    { label: 'Workouts Completed', value: achievementStats?.totalWorkouts || profileStats?.total_workouts || '0', gradient: 'from-emerald-500 to-teal-500', icon: Dumbbell },
    { label: 'Achievement Points', value: achievementStats?.totalPoints || '0', unit: 'pts', gradient: 'from-violet-500 to-purple-500', icon: Award }
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="relative overflow-hidden rounded-2xl p-8 bg-gradient-to-br from-blue-600 via-cyan-500 to-teal-500 text-white shadow-2xl animate-gradient">
        <div className="relative z-10">
          <div className="flex items-center space-x-2 mb-2">
            <Sparkles size={24} className="animate-pulse" />
            <h1 className="text-4xl font-bold">Welcome Back!</h1>
          </div>
          <p className="text-blue-100 text-lg">{today}</p>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 animate-pulse-slow" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-24 -mb-24 animate-pulse-slow" style={{ animationDelay: '1s' }} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} padding="md" hover gradient className="animate-slide-up">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-2">{stat.label}</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {stat.value} {stat.unit && <span className="text-base text-gray-500 font-normal">{stat.unit}</span>}
                  </p>
                </div>
                <div className={`bg-gradient-to-br ${stat.gradient} p-4 rounded-2xl shadow-lg transform transition-transform hover:scale-110`}>
                  <Icon className="text-white" size={28} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card gradient hover>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-2 rounded-xl mr-3 shadow-lg">
                <Calendar className="text-white" size={24} />
              </div>
              Today's Exercise Plan
            </h2>
          </div>
          <div className="space-y-4">
            {todayWorkouts.map((workout) => (
              <div key={workout.id || 'auto-generated'} className="space-y-4">
                <div
                  className={`group p-5 rounded-xl border-2 transition-all duration-300 ${
                    workout.completed
                      ? 'bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200 hover:shadow-lg'
                      : 'bg-gradient-to-r from-gray-50 to-blue-50/30 border-gray-200 hover:shadow-lg hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 text-lg mb-1">{workout.workout_name}</h3>
                      <p className="text-sm text-gray-600 flex items-center">
                        <Calendar size={14} className="mr-1" />
                        {new Date(workout.scheduled_date).toLocaleDateString()}
                        <span className="ml-3 px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                          {workout.difficulty}
                        </span>
                      </p>
                    </div>
                    {workout.completed ? (
                      <div className="flex items-center space-x-2">
                        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-2 rounded-lg font-semibold shadow-md">
                          Completed ✓
                        </div>
                      </div>
                    ) : (
                      <Button size="sm" onClick={() => handleCompleteWorkout(workout.id)} disabled={isCreatingWorkout || !workout.id}>
                        {isCreatingWorkout ? 'Completing...' : 'Complete Workout'}
                      </Button>
                    )}
                  </div>
                  
                  {/* Today's Exercises List */}
                  {workout.exercises && workout.exercises.length > 0 && workout.exercises[0].id ? (
                    <div className="mt-4">
                      <h4 className="font-semibold text-gray-800 mb-3 flex items-center">
                        <Dumbbell size={16} className="mr-2" />
                        Today's Exercises:
                      </h4>
                      <div className="grid gap-3">
                        {workout.exercises.map((exercise: any, index: number) => (
                          <div
                            key={`${exercise.id}-${index}`}
                            className="flex items-center justify-between p-3 bg-white/60 rounded-lg border border-gray-100"
                          >
                            <div className="flex-1">
                              <h5 className="font-medium text-gray-900">{exercise.name}</h5>
                              <div className="flex items-center space-x-3 mt-1">
                                <span className="text-sm text-gray-600">
                                  {exercise.sets} sets × {exercise.reps} reps
                                </span>
                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                  {exercise.muscle_group}
                                </span>
                                {exercise.equipment && (
                                  <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                                    {exercise.equipment}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">🛌</span>
                        <div>
                          <h4 className="font-semibold text-gray-800 mb-1">Rest Day</h4>
                          <p className="text-sm text-gray-600">
                            No exercises scheduled for today. Your body needs time to recover and grow stronger!
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {todayWorkouts.length === 0 && (
              <p className="text-gray-500 text-center py-8">No workouts scheduled for today</p>
            )}
          </div>
        </Card>

        <Card gradient hover>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <div className="bg-gradient-to-br from-orange-500 to-red-500 p-2 rounded-xl mr-3 shadow-lg">
                <UtensilsCrossed className="text-white" size={24} />
              </div>
              Today's Meals
            </h2>
          </div>
          <div className="space-y-4">
            {nutritionData?.meals && nutritionData.meals.length > 0 ? (
              nutritionData.meals.map((meal: any) => (
                <div
                  key={meal.id}
                  className="group p-5 rounded-xl border-2 transition-all duration-300 bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200 hover:shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 text-lg mb-1">{meal.meal_name}</h3>
                      <div className="flex items-center space-x-3 text-sm text-gray-600">
                        <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-lg font-medium">
                          {meal.meal_type}
                        </span>
                        <span className="flex items-center">
                          <Flame size={14} className="mr-1" />
                          {meal.calories} cal
                        </span>
                      </div>
                    </div>
                    <div className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-2 rounded-lg font-semibold shadow-md">
                      Logged ✓
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">No meals logged today</p>
            )}
          </div>
        </Card>
      </div>

      <Card gradient hover>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <div className="bg-gradient-to-br from-amber-500 to-orange-500 p-2 rounded-xl mr-3 shadow-lg">
              <Award className="text-white" size={24} />
            </div>
            Recent Achievements
          </h2>
          {achievementStats && (
            <div className="flex items-center space-x-4 text-sm">
              <div className="bg-gradient-to-r from-purple-100 to-pink-100 px-4 py-2 rounded-lg">
                <span className="text-purple-700 font-semibold">
                  {achievementStats.totalAchievements} Total Achievements
                </span>
              </div>
              <div className="bg-gradient-to-r from-amber-100 to-yellow-100 px-4 py-2 rounded-lg">
                <span className="text-amber-700 font-semibold">
                  {achievementStats.totalPoints} Points
                </span>
              </div>
            </div>
          )}
        </div>
        <div className="space-y-4">
          {achievements.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {achievements.slice(0, 6).map((achievement) => (
                <div
                  key={achievement.id}
                  className="group flex items-center justify-between bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 p-4 rounded-2xl border-2 border-amber-200 hover:border-amber-300 transition-all duration-300 hover-lift"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{achievement.icon || '🏆'}</span>
                    <div>
                      <h3 className="font-bold text-gray-900">{achievement.title}</h3>
                      <p className="text-sm text-gray-600">{achievement.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-3 py-1 rounded-lg text-sm font-semibold">
                      +{achievement.points} pts
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(achievement.earned_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">🎯</div>
              <p className="text-gray-500 text-lg">No achievements earned yet.</p>
              <p className="text-gray-400">Complete workouts, log meals, and track progress to earn your first achievement!</p>
            </div>
          )}
          {achievements.length > 6 && (
            <div className="text-center">
              <p className="text-gray-500">And {achievements.length - 6} more achievements...</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
