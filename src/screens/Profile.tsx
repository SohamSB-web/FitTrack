import React, { useState, useEffect } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { Modal } from '../components/Modal';
import { User, Settings, Bell, Target, LogOut, Plus, Trash2 } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { api } from '../api/axios';

export const Profile: React.FC = () => {
  const { user, logout, refreshUser } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [reminders, setReminders] = useState<any[]>([]);
  const [profileStats, setProfileStats] = useState<any>(null);
  const [isAddReminderModalOpen, setIsAddReminderModalOpen] = useState(false);
  const [newReminder, setNewReminder] = useState({
    reminderType: 'drink_water',
    time: '09:00',
    daysOfWeek: [1, 2, 3, 4, 5, 6, 0],
    message: 'Time to drink water! Stay hydrated 💧'
  });
  
  // Form state
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    age: '',
    height: '',
    weight: '',
    gender: '',
    activityLevel: '',
    fitnessGoal: '',
    targetWeight: ''
  });

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setLoading(true);
        const [statsRes, remindersRes] = await Promise.all([
          api.get('/profile/stats'),
          api.get('/reminders')
        ]);
        
        setProfileStats(statsRes.data);
        const remindersData = remindersRes.data;
        
        // Add default reminders if none exist
        if (remindersData.length === 0) {
          await addDefaultReminders();
        } else {
          setReminders(remindersData);
        }
      } catch (error) {
        console.error('Failed to fetch profile data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, []);

  useEffect(() => {
    if (user) {
      setProfileForm({
        fullName: user.full_name || user.name || '',
        age: user.age?.toString() || '',
        height: user.height?.toString() || '',
        weight: user.weight?.toString() || '',
        gender: user.gender || '',
        activityLevel: user.activity_level || '',
        fitnessGoal: user.fitness_goal || '',
        targetWeight: user.target_weight?.toString() || ''
      });
    }
  }, [user]);

  const handleSaveProfile = async () => {
    try {
      setIsSaving(true);
      const payload: any = {};
      
      if (profileForm.fullName) payload.fullName = profileForm.fullName;
      if (profileForm.age) payload.age = parseInt(profileForm.age);
      if (profileForm.height) payload.height = parseInt(profileForm.height);
      if (profileForm.weight) payload.weight = parseFloat(profileForm.weight);
      if (profileForm.gender) payload.gender = profileForm.gender;
      if (profileForm.activityLevel) payload.activityLevel = profileForm.activityLevel;
      if (profileForm.fitnessGoal) payload.fitnessGoal = profileForm.fitnessGoal;
      if (profileForm.targetWeight) payload.targetWeight = parseFloat(profileForm.targetWeight);
      
      await api.put('/profile', payload);
      await refreshUser();
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to save profile:', error);
      alert('Failed to save profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const addDefaultReminders = async () => {
    const defaultReminders = [
      {
        reminderType: 'wake_up',
        time: '07:00',
        daysOfWeek: [1, 2, 3, 4, 5, 6, 0],
        message: 'Good morning! Time to start your day with energy! 🌅'
      },
      {
        reminderType: 'drink_water',
        time: '09:00',
        daysOfWeek: [1, 2, 3, 4, 5, 6, 0],
        message: 'Time to drink water! Stay hydrated 💧'
      },
      {
        reminderType: 'drink_water',
        time: '12:00',
        daysOfWeek: [1, 2, 3, 4, 5, 6, 0],
        message: 'Lunch time hydration! 💧'
      },
      {
        reminderType: 'drink_water',
        time: '15:00',
        daysOfWeek: [1, 2, 3, 4, 5, 6, 0],
        message: 'Afternoon hydration break! 💧'
      },
      {
        reminderType: 'workout',
        time: '18:00',
        daysOfWeek: [1, 2, 3, 4, 5, 6],
        message: 'Time for your workout! Let\'s get stronger! 💪'
      },
      {
        reminderType: 'meal_prep',
        time: '20:00',
        daysOfWeek: [0, 3],
        message: 'Time to prep healthy meals for the week! 🥗'
      }
    ];

    try {
      const createdReminders = [];
      for (const reminder of defaultReminders) {
        const response = await api.post('/reminders', reminder);
        createdReminders.push(response.data);
      }
      setReminders(createdReminders);
    } catch (error) {
      console.error('Failed to create default reminders:', error);
    }
  };

  const handleAddReminder = async () => {
    try {
      const response = await api.post('/reminders', newReminder);
      setReminders(prev => [...prev, response.data]);
      setIsAddReminderModalOpen(false);
      setNewReminder({
        reminderType: 'drink_water',
        time: '09:00',
        daysOfWeek: [1, 2, 3, 4, 5, 6, 0],
        message: 'Time to drink water! Stay hydrated 💧'
      });
    } catch (error) {
      console.error('Failed to add reminder:', error);
      alert('Failed to add reminder. Please try again.');
    }
  };

  const handleDeleteReminder = async (id: number) => {
    try {
      await api.delete(`/reminders/${id}`);
      setReminders(prev => prev.filter(r => r.id !== id));
    } catch (error) {
      console.error('Failed to delete reminder:', error);
      alert('Failed to delete reminder. Please try again.');
    }
  };

  const handleToggleReminder = async (id: number) => {
    try {
      const response = await api.patch(`/reminders/${id}/toggle`);
      setReminders(prev => prev.map(r => r.id === id ? response.data : r));
    } catch (error) {
      console.error('Failed to toggle reminder:', error);
      alert('Failed to toggle reminder. Please try again.');
    }
  };

  const formatReminderType = (type: string) => {
    const types: Record<string, string> = {
      wake_up: 'Wake Up',
      drink_water: 'Drink Water',
      workout: 'Workout Time',
      meal_prep: 'Meal Prep',
      sleep: 'Bedtime',
      medication: 'Medication',
      stretch: 'Stretch Break'
    };
    return types[type] || type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  if (loading || !user) {
    return <div className="flex items-center justify-center h-96">Loading...</div>;
  }

  const getDayNames = (days: number[]) => {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    if (days.length === 7) return 'Every day';
    if (days.length === 5 && days.every(d => [1, 2, 3, 4, 5].includes(d))) return 'Weekdays';
    if (days.length === 2 && days.every(d => [0, 6].includes(d))) return 'Weekends';
    return days.map(d => dayNames[d]).join(', ');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
        <p className="text-gray-600 mt-1">Manage your account and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                <User className="mr-2 text-blue-600" size={24} />
                Personal Information
              </h2>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? 'Cancel' : 'Edit Profile'}
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                value={profileForm.fullName}
                onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                disabled={!isEditing}
              />
              <Input
                label="Email"
                type="email"
                value={user.email}
                disabled={true}
              />
              <Input
                label="Age"
                type="number"
                value={profileForm.age}
                onChange={(e) => setProfileForm({ ...profileForm, age: e.target.value })}
                disabled={!isEditing}
              />
              <Select
                label="Gender"
                value={profileForm.gender}
                onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value })}
                disabled={!isEditing}
                options={[
                  { value: 'male', label: 'Male' },
                  { value: 'female', label: 'Female' },
                  { value: 'other', label: 'Other' }
                ]}
              />
              <Input
                label="Height (cm)"
                type="number"
                value={profileForm.height}
                onChange={(e) => setProfileForm({ ...profileForm, height: e.target.value })}
                disabled={!isEditing}
              />
              <Input
                label="Current Weight (kg)"
                type="number"
                step="0.1"
                value={profileForm.weight}
                onChange={(e) => setProfileForm({ ...profileForm, weight: e.target.value })}
                disabled={!isEditing}
              />
            </div>
            {isEditing && (
              <div className="mt-6 flex justify-end">
                <Button onClick={handleSaveProfile} disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <Target className="mr-2 text-blue-600" size={24} />
              Fitness Goals
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select
                label="Activity Level"
                value={profileForm.activityLevel}
                onChange={(e) => setProfileForm({ ...profileForm, activityLevel: e.target.value })}
                disabled={!isEditing}
                options={[
                  { value: 'sedentary', label: 'Sedentary' },
                  { value: 'light', label: 'Lightly Active' },
                  { value: 'moderate', label: 'Moderately Active' },
                  { value: 'active', label: 'Very Active' },
                  { value: 'very_active', label: 'Extremely Active' }
                ]}
              />
              <Select
                label="Fitness Goal"
                value={profileForm.fitnessGoal}
                onChange={(e) => setProfileForm({ ...profileForm, fitnessGoal: e.target.value })}
                disabled={!isEditing}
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
                value={profileForm.targetWeight}
                onChange={(e) => setProfileForm({ ...profileForm, targetWeight: e.target.value })}
                disabled={!isEditing}
              />
            </div>
          </Card>

          <Card>
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <Bell className="mr-2 text-blue-600" size={24} />
              Reminders & Notifications
            </h2>
            <div className="space-y-4">
              {reminders.length > 0 ? reminders.map((reminder) => (
                <div
                  key={reminder.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg group"
                >
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">
                      {formatReminderType(reminder.reminder_type)}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      {reminder.time} • {getDayNames(reminder.days_of_week || [])}
                    </div>
                    {reminder.message && (
                      <div className="text-xs text-gray-500 mt-1">{reminder.message}</div>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleDeleteReminder(reminder.id)}
                      className="p-1 opacity-0 group-hover:opacity-100 hover:bg-red-100 rounded transition-all"
                    >
                      <Trash2 size={16} className="text-red-600" />
                    </button>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={reminder.enabled}
                        onChange={() => handleToggleReminder(reminder.id)}
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>
              )) : (
                <p className="text-gray-500 text-center py-8">No reminders set. Add one below!</p>
              )}
            </div>
            <div className="mt-4">
              <Button 
                variant="outline" 
                fullWidth 
                onClick={() => setIsAddReminderModalOpen(true)}
              >
                <div className="flex items-center justify-center whitespace-nowrap">
                  <Plus size={18} className="mr-2" />
                  Add New Reminder
                </div>
              </Button>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <div className="flex flex-col items-center text-center">
              <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <User className="text-blue-600" size={48} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">{user.full_name || user.name}</h3>
              <p className="text-gray-600 mt-1">{user.email}</p>
              <Button variant="outline" className="mt-4" fullWidth>
                Change Photo
              </Button>
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Settings className="mr-2 text-blue-600" size={20} />
              Quick Stats
            </h3>
            <div className="space-y-3">
              {profileStats ? (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Member Since</span>
                    <span className="font-medium text-gray-900">
                      {new Date(profileStats.member_since).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Workouts</span>
                    <span className="font-medium text-gray-900">{profileStats.total_workouts || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Current Streak</span>
                    <span className="font-medium text-gray-900">{profileStats.current_streak || 0} days</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Achievements</span>
                    <span className="font-medium text-gray-900">{profileStats.total_achievements || 0}</span>
                  </div>
                </>
              ) : (
                <p className="text-gray-500 text-center py-4">Loading stats...</p>
              )}
            </div>
          </Card>

          <Card padding="md">
            <Button variant="danger" fullWidth onClick={logout}>
              <div className="flex items-center justify-center whitespace-nowrap">
                <LogOut size={18} className="mr-2" />
                Sign Out
              </div>
            </Button>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={isAddReminderModalOpen}
        onClose={() => setIsAddReminderModalOpen(false)}
        title="Add New Reminder"
        size="md"
      >
        <div className="space-y-4">
          <Select
            label="Reminder Type"
            value={newReminder.reminderType}
            onChange={(e) => {
              const type = e.target.value;
              const messages: Record<string, string> = {
                wake_up: 'Good morning! Time to start your day with energy! 🌅',
                drink_water: 'Time to drink water! Stay hydrated 💧',
                workout: 'Time for your workout! Let\'s get stronger! 💪',
                meal_prep: 'Time to prep healthy meals! 🥗',
                sleep: 'Time to wind down and get some rest 😴',
                medication: 'Time to take your medication 💊',
                stretch: 'Take a break and stretch! 🤸‍♀️'
              };
              setNewReminder({
                ...newReminder,
                reminderType: type,
                message: messages[type] || 'Reminder message'
              });
            }}
            options={[
              { value: 'wake_up', label: 'Wake Up' },
              { value: 'drink_water', label: 'Drink Water' },
              { value: 'workout', label: 'Workout Time' },
              { value: 'meal_prep', label: 'Meal Prep' },
              { value: 'sleep', label: 'Bedtime' },
              { value: 'medication', label: 'Medication' },
              { value: 'stretch', label: 'Stretch Break' }
            ]}
          />
          <Input
            label="Time"
            type="time"
            value={newReminder.time}
            onChange={(e) => setNewReminder({ ...newReminder, time: e.target.value })}
          />
          <Input
            label="Message"
            value={newReminder.message}
            onChange={(e) => setNewReminder({ ...newReminder, message: e.target.value })}
            placeholder="Enter reminder message"
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Days</label>
            <div className="grid grid-cols-4 gap-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => (
                <label key={day} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newReminder.daysOfWeek.includes(index)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setNewReminder({
                          ...newReminder,
                          daysOfWeek: [...newReminder.daysOfWeek, index]
                        });
                      } else {
                        setNewReminder({
                          ...newReminder,
                          daysOfWeek: newReminder.daysOfWeek.filter(d => d !== index)
                        });
                      }
                    }}
                    className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{day}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="pt-4 flex justify-end space-x-3">
            <Button 
              variant="outline" 
              onClick={() => setIsAddReminderModalOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleAddReminder}>
              Add Reminder
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};