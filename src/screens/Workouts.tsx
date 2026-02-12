import React, { useState, useEffect } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { Dumbbell, Plus, Play, Calendar, Clock, TrendingUp, Check } from 'lucide-react';
import { api } from '../api/axios';

export const Workouts: React.FC = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'plans' | 'history'>('plans');
  const [loading, setLoading] = useState(true);
  const [workoutPlans, setWorkoutPlans] = useState<any[]>([]);
  const [activePlanId, setActivePlanId] = useState<number | null>(null);
  const [workoutHistory, setWorkoutHistory] = useState<any[]>([]);
  const [isActivating, setIsActivating] = useState(false);

  useEffect(() => {
    const fetchWorkoutData = async () => {
      try {
        setLoading(true);
        const [plansRes, activePlanRes] = await Promise.all([
          api.get('/workout-plans'),
          api.get('/workout-plans/active').catch(() => ({ data: null }))
        ]);
        
        setWorkoutPlans(plansRes.data);
        setActivePlanId(activePlanRes.data?.id || null);
      } catch (error) {
        console.error('Failed to fetch workout plans:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchWorkoutData();
  }, []);

  useEffect(() => {
    const fetchHistory = async () => {
      if (selectedTab === 'history') {
        try {
          const response = await api.get('/user-workouts/history?limit=10');
          setWorkoutHistory(response.data);
        } catch (error) {
          console.error('Failed to fetch workout history:', error);
        }
      }
    };

    fetchHistory();
  }, [selectedTab]);

  const handleActivatePlan = async (planId: number) => {
    try {
      setIsActivating(true);
      await api.post(`/workout-plans/${planId}/activate`);
      setActivePlanId(planId);
    } catch (error) {
      console.error('Failed to activate plan:', error);
      alert('Failed to activate plan. Please try again.');
    } finally {
      setIsActivating(false);
    }
  };

  const difficultyColors: Record<string, string> = {
    beginner: 'bg-green-100 text-green-800',
    intermediate: 'bg-yellow-100 text-yellow-800',
    advanced: 'bg-red-100 text-red-800'
  };

  if (loading) {
    return <div className="flex items-center justify-center h-96">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Workouts</h1>
          <p className="text-gray-600 mt-1">Choose a plan or create your own custom workout</p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <div className="flex items-center whitespace-nowrap">
            <Plus size={18} className="mr-2" />
            Create Custom Workout
          </div>
        </Button>
      </div>

      <div className="flex space-x-4 border-b border-gray-200">
        <button
          onClick={() => setSelectedTab('plans')}
          className={`pb-3 px-2 font-medium transition-colors ${
            selectedTab === 'plans'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Workout Plans
        </button>
        <button
          onClick={() => setSelectedTab('history')}
          className={`pb-3 px-2 font-medium transition-colors ${
            selectedTab === 'history'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          History
        </button>
      </div>

      {selectedTab === 'plans' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workoutPlans.map((plan) => {
            const isActive = plan.id === activePlanId || plan.is_user_active;
            return (
              <Card key={plan.id} hover>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center">
                    <div className="bg-blue-100 p-2 rounded-lg">
                      <Dumbbell className="text-blue-600" size={24} />
                    </div>
                    <span className={`ml-3 px-3 py-1 rounded-full text-xs font-medium ${difficultyColors[plan.difficulty]}`}>
                      {plan.difficulty.charAt(0).toUpperCase() + plan.difficulty.slice(1)}
                    </span>
                  </div>
                  {isActive && (
                    <span className="flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                      <Check size={14} className="mr-1" />
                      Active
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{plan.name}</h3>
                <p className="text-gray-600 text-sm mb-4">{plan.description}</p>
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <div className="flex items-center">
                    <Clock size={16} className="mr-1" />
                    {plan.duration_weeks} weeks
                  </div>
                  <div className="flex items-center">
                    <Dumbbell size={16} className="mr-1" />
                    {plan.exercise_count} exercises
                  </div>
                </div>
                <Button 
                  fullWidth 
                  onClick={() => handleActivatePlan(plan.id)}
                  disabled={isActive || isActivating}
                  variant={isActive ? 'outline' : 'primary'}
                >
                  <div className="flex items-center justify-center whitespace-nowrap">
                    {isActive ? (
                      <>
                        <Check size={18} className="mr-2" />
                        Active Plan
                      </>
                    ) : (
                      <>
                        <Play size={18} className="mr-2" />
                        {isActivating ? 'Activating...' : 'Activate Plan'}
                      </>
                    )}
                  </div>
                </Button>
              </Card>
            );
          })}
        </div>
      )}

      {selectedTab === 'history' && (
        <div className="space-y-4">
          {workoutHistory.length > 0 ? (
            workoutHistory.map((workout) => (
              <Card key={workout.id} hover>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-start space-x-4">
                    <div className="bg-green-100 p-3 rounded-lg">
                      <TrendingUp className="text-green-600" size={24} />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{workout.name}</h3>
                      <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                        <div className="flex items-center">
                          <Calendar size={16} className="mr-1" />
                          {new Date(workout.scheduled_date || workout.completed_date).toLocaleDateString()}
                        </div>
                        {workout.duration && (
                          <div className="flex items-center">
                            <Clock size={16} className="mr-1" />
                            {workout.duration} min
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                      Completed
                    </span>
                    <Button size="sm" variant="outline">View Details</Button>
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <p className="text-gray-500 text-center py-8">No workout history yet. Complete your first workout!</p>
          )}
        </div>
      )}

      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create Custom Workout"
        size="lg"
      >
        <div className="space-y-4">
          <Input label="Workout Name" placeholder="e.g., Morning Strength Training" />
          <Select
            label="Difficulty Level"
            options={[
              { value: 'beginner', label: 'Beginner' },
              { value: 'intermediate', label: 'Intermediate' },
              { value: 'advanced', label: 'Advanced' }
            ]}
          />
          <Input label="Duration (weeks)" type="number" placeholder="4" />
          <div className="pt-4 flex justify-end space-x-3">
            <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setIsCreateModalOpen(false)}>
              Create Workout
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};