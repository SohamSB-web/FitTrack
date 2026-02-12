import React, { useState } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { api } from '../api/axios';
import { useUser } from '../context/UserContext';
import { Dumbbell, User, Target, Activity } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    age: '',
    height: '',
    weight: '',
    gender: 'male',
    activityLevel: 'moderate',
    fitnessGoal: 'maintenance',
    targetWeight: ''
  });
  const [loading, setLoading] = useState(false);
  const { refreshUser } = useUser();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await api.post('/profile/onboarding', formData);
      await refreshUser();
      onComplete();
    } catch (error) {
      console.error('Onboarding failed:', error);
      alert('Failed to complete onboarding. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-cyan-50 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-full blur-3xl animate-pulse-slow" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-teal-400/20 to-emerald-400/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />
      
      <Card className="max-w-2xl w-full relative z-10">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center bg-gradient-to-br from-blue-600 to-cyan-500 p-4 rounded-2xl shadow-lg mb-4">
            <Dumbbell className="text-white" size={40} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to FitTrack!</h1>
          <p className="text-gray-600">Let's set up your profile to personalize your fitness journey</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center mb-3">
              <User className="text-blue-600 mr-2" size={20} />
              <h3 className="font-semibold text-gray-900">Personal Information</h3>
            </div>
            
            <div className="space-y-4">
              <Input
                label="Full Name"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="John Doe"
                required
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Age"
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  placeholder="28"
                  required
                />
                <Select
                  label="Gender"
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  options={[
                    { value: 'male', label: 'Male' },
                    { value: 'female', label: 'Female' },
                    { value: 'other', label: 'Other' }
                  ]}
                />
              </div>
            </div>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center mb-3">
              <Activity className="text-green-600 mr-2" size={20} />
              <h3 className="font-semibold text-gray-900">Physical Stats</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Height (cm)"
                type="number"
                value={formData.height}
                onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                placeholder="180"
                required
              />
              <Input
                label="Current Weight (kg)"
                type="number"
                step="0.1"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                placeholder="75.0"
                required
              />
            </div>
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center mb-3">
              <Target className="text-purple-600 mr-2" size={20} />
              <h3 className="font-semibold text-gray-900">Fitness Goals</h3>
            </div>
            
            <div className="space-y-4">
              <Select
                label="Activity Level"
                value={formData.activityLevel}
                onChange={(e) => setFormData({ ...formData, activityLevel: e.target.value })}
                options={[
                  { value: 'sedentary', label: 'Sedentary (Little or no exercise)' },
                  { value: 'light', label: 'Lightly Active (1-3 days/week)' },
                  { value: 'moderate', label: 'Moderately Active (3-5 days/week)' },
                  { value: 'active', label: 'Very Active (6-7 days/week)' },
                  { value: 'very_active', label: 'Extremely Active (Physical job + exercise)' }
                ]}
              />

              <Select
                label="Fitness Goal"
                value={formData.fitnessGoal}
                onChange={(e) => setFormData({ ...formData, fitnessGoal: e.target.value })}
                options={[
                  { value: 'weight_loss', label: 'Weight Loss' },
                  { value: 'muscle_gain', label: 'Muscle Gain' },
                  { value: 'maintenance', label: 'Maintenance' },
                  { value: 'endurance', label: 'Endurance' }
                ]}
              />

              <Input
                label="Target Weight (kg)"
                type="number"
                step="0.1"
                value={formData.targetWeight}
                onChange={(e) => setFormData({ ...formData, targetWeight: e.target.value })}
                placeholder="70.0"
              />
            </div>
          </div>

          <Button type="submit" fullWidth disabled={loading} size="lg">
            {loading ? 'Setting up your profile...' : 'Complete Setup & Start Your Journey'}
          </Button>
        </form>
      </Card>
    </div>
  );
};
