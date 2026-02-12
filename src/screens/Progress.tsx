import React, { useState, useEffect } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { TrendingUp, TrendingDown, Calendar, Camera, Award, Target } from 'lucide-react';
import { api } from '../api/axios';
import { useUser } from '../context/UserContext';

export const Progress: React.FC = () => {
  const { user, refreshUser } = useUser();
  const [isAddLogModalOpen, setIsAddLogModalOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'stats' | 'photos' | 'achievements'>('stats');
  const [loading, setLoading] = useState(true);
  const [latestStats, setLatestStats] = useState<any>(null);
  const [progressLogs, setProgressLogs] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [achievementStats, setAchievementStats] = useState<any>(null);
  const [photos, setPhotos] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form state for adding progress log
  const [progressForm, setProgressForm] = useState({
    logDate: new Date().toISOString().split('T')[0],
    weight: '',
    bodyFatPercentage: '',
    chest: '',
    waist: '',
    hips: '',
    arms: '',
    thighs: '',
    notes: ''
  });

  useEffect(() => {
    const fetchProgressData = async () => {
      try {
        setLoading(true);
        const [latestRes, logsRes, achievementsRes, achievementStatsRes] = await Promise.all([
          api.get('/progress/latest').catch(() => ({ data: null })),
          api.get('/progress/logs?limit=10'),
          api.get('/achievements'),
          api.get('/achievements/stats')
        ]);
        
        setLatestStats(latestRes.data);
        setProgressLogs(logsRes.data);
        setAchievements(achievementsRes.data);
        setAchievementStats(achievementStatsRes.data);
      } catch (error) {
        console.error('Failed to fetch progress data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProgressData();
  }, []);

  const handleAddProgressLog = async () => {
    try {
      setIsSubmitting(true);
      const payload: any = {
        logDate: progressForm.logDate
      };
      
      if (progressForm.weight) payload.weight = parseFloat(progressForm.weight);
      if (progressForm.bodyFatPercentage) payload.bodyFatPercentage = parseFloat(progressForm.bodyFatPercentage);
      if (progressForm.chest) payload.chest = parseFloat(progressForm.chest);
      if (progressForm.waist) payload.waist = parseFloat(progressForm.waist);
      if (progressForm.hips) payload.hips = parseFloat(progressForm.hips);
      if (progressForm.arms) payload.arms = parseFloat(progressForm.arms);
      if (progressForm.thighs) payload.thighs = parseFloat(progressForm.thighs);
      if (progressForm.notes) payload.notes = progressForm.notes;
      
      await api.post('/progress/logs', payload);
      
      // Refresh data
      const [latestRes, logsRes] = await Promise.all([
        api.get('/progress/latest'),
        api.get('/progress/logs?limit=10')
      ]);
      
      setLatestStats(latestRes.data);
      setProgressLogs(logsRes.data);
      
      // Refresh user context to update profile data across the app
      try {
        await refreshUser();
      } catch (refreshError) {
        console.error('Failed to refresh user data:', refreshError);
      }
      
      // Reset form and close modal
      setProgressForm({
        logDate: new Date().toISOString().split('T')[0],
        weight: '',
        bodyFatPercentage: '',
        chest: '',
        waist: '',
        hips: '',
        arms: '',
        thighs: '',
        notes: ''
      });
      setIsAddLogModalOpen(false);
    } catch (error) {
      console.error('Failed to add progress log:', error);
      alert('Failed to add progress log. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-96">Loading...</div>;
  }

  const stats = {
    currentWeight: latestStats?.weight || user?.weight || 0,
    startWeight: user?.weight || 0,
    targetWeight: user?.target_weight || 0,
    weightChange: latestStats?.weight_change || 0,
    bodyFat: latestStats?.body_fat_percentage || 0,
    bodyFatChange: latestStats?.body_fat_change || 0
  };

  const getProgressPercentage = () => {
    const totalToLose = stats.startWeight - stats.targetWeight;
    const lostSoFar = stats.startWeight - stats.currentWeight;
    return Math.min((lostSoFar / totalToLose) * 100, 100);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Progress Tracking</h1>
          <p className="text-gray-600 mt-1">Monitor your fitness journey and celebrate achievements</p>
        </div>
        <Button onClick={() => setIsAddLogModalOpen(true)}>
          <div className="flex items-center whitespace-nowrap">
            <Calendar size={18} className="mr-2" />
            Add Progress Log
          </div>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card padding="md">
          <div className="text-sm text-gray-600 mb-2">Current Weight</div>
          <div className="text-3xl font-bold text-gray-900 mb-1">{stats.currentWeight} kg</div>
          <div className="flex items-center text-sm">
            {stats.weightChange < 0 ? (
              <>
                <TrendingDown className="text-green-600 mr-1" size={16} />
                <span className="text-green-600 font-medium">{Math.abs(stats.weightChange)} kg lost</span>
              </>
            ) : (
              <>
                <TrendingUp className="text-red-600 mr-1" size={16} />
                <span className="text-red-600 font-medium">{stats.weightChange} kg gained</span>
              </>
            )}
          </div>
        </Card>

        <Card padding="md">
          <div className="text-sm text-gray-600 mb-2">Body Fat %</div>
          <div className="text-3xl font-bold text-gray-900 mb-1">{stats.bodyFat}%</div>
          <div className="flex items-center text-sm">
            <TrendingDown className="text-green-600 mr-1" size={16} />
            <span className="text-green-600 font-medium">{Math.abs(stats.bodyFatChange)}% reduced</span>
          </div>
        </Card>

        <Card padding="md">
          <div className="text-sm text-gray-600 mb-2">Goal Progress</div>
          <div className="text-3xl font-bold text-gray-900 mb-1">{getProgressPercentage().toFixed(0)}%</div>
          <div className="text-sm text-gray-600">
            {(stats.currentWeight - stats.targetWeight).toFixed(1)} kg to goal
          </div>
        </Card>
      </div>

      <div className="flex space-x-4 border-b border-gray-200">
        <button
          onClick={() => setSelectedTab('stats')}
          className={`pb-3 px-2 font-medium transition-colors ${
            selectedTab === 'stats'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Stats & Measurements
        </button>
        <button
          onClick={() => setSelectedTab('photos')}
          className={`pb-3 px-2 font-medium transition-colors ${
            selectedTab === 'photos'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Progress Photos
        </button>
        <button
          onClick={() => setSelectedTab('achievements')}
          className={`pb-3 px-2 font-medium transition-colors ${
            selectedTab === 'achievements'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Achievements
        </button>
      </div>

      {selectedTab === 'stats' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Progress History</h3>
            <div className="space-y-3">
              {progressLogs.length > 0 ? (
                progressLogs.map((log, index) => (
                  <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium text-gray-900">
                        {new Date(log.log_date).toLocaleDateString()}
                      </div>
                      <div className="text-sm text-gray-600">
                        {log.body_fat_percentage && `Body Fat: ${log.body_fat_percentage}%`}
                        {log.notes && ` • ${log.notes}`}
                      </div>
                    </div>
                    <div className="text-right">
                      {log.weight && (
                        <div className="text-xl font-bold text-gray-900">{log.weight} kg</div>
                      )}
                      {index < progressLogs.length - 1 && progressLogs[index + 1].weight && log.weight && (
                        <div className="text-sm text-green-600">
                          {((log.weight - progressLogs[index + 1].weight) > 0 ? '+' : '')}
                          {(log.weight - progressLogs[index + 1].weight).toFixed(1)} kg
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">No progress logs yet. Add your first entry!</p>
              )}
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Latest Measurements</h3>
            <div className="space-y-4">
              {latestStats ? (
                Object.entries({
                  Chest: latestStats.chest,
                  Waist: latestStats.waist,
                  Hips: latestStats.hips,
                  Arms: latestStats.arms,
                  Thighs: latestStats.thighs
                }).filter(([_, value]) => value).map(([label, value]) => (
                  <div key={label}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">{label}</span>
                      <div className="text-right">
                        <span className="font-bold text-gray-900">{value} cm</span>
                      </div>
                    </div>
                    <div className="bg-gray-200 rounded-full h-2">
                      <div
                        className="h-2 rounded-full bg-blue-600"
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">No measurements recorded yet.</p>
              )}
            </div>
          </Card>
        </div>
      )}

      {selectedTab === 'photos' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <p className="text-gray-600">Track your visual progress over time</p>
            <Button variant="outline">
              <div className="flex items-center whitespace-nowrap">
                <Camera size={18} className="mr-2" />
                Upload Photo
              </div>
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {photos.length > 0 ? (
              photos.map((photo, index) => (
                <Card key={index} padding="none" hover>
                  <img
                    src={photo.url}
                    alt={`Progress ${photo.type}`}
                    className="w-full h-64 object-cover rounded-t-xl"
                  />
                  <div className="p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-semibold text-gray-900">{photo.type} View</div>
                        <div className="text-sm text-gray-600">{photo.date}</div>
                      </div>
                      <Button size="sm" variant="outline">Compare</Button>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <Card className="col-span-full">
                <div className="text-center py-12">
                  <Camera className="mx-auto text-gray-400 mb-4" size={64} />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No Progress Photos Yet</h3>
                  <p className="text-gray-600 mb-6">
                    Start tracking your visual progress by uploading your first photo.
                    Visual progress can be more motivating than just numbers on a scale!
                  </p>
                  <Button>
                    <div className="flex items-center">
                      <Camera size={18} className="mr-2" />
                      Upload Your First Photo
                    </div>
                  </Button>
                </div>
              </Card>
            )}
          </div>
        </div>
      )}

      {selectedTab === 'achievements' && (
        <div className="space-y-6">
          {/* Achievement Stats Summary */}
          {achievementStats && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card padding="md" gradient>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-1">
                    {achievementStats.totalAchievements}
                  </div>
                  <div className="text-sm text-gray-600">Total Achievements</div>
                </div>
              </Card>
              <Card padding="md" gradient>
                <div className="text-center">
                  <div className="text-3xl font-bold text-amber-600 mb-1">
                    {achievementStats.totalPoints}
                  </div>
                  <div className="text-sm text-gray-600">Total Points</div>
                </div>
              </Card>
              <Card padding="md" gradient>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 mb-1">
                    {achievementStats.currentStreak}
                  </div>
                  <div className="text-sm text-gray-600">Day Streak</div>
                </div>
              </Card>
              <Card padding="md" gradient>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600 mb-1">
                    {achievementStats.totalWorkouts}
                  </div>
                  <div className="text-sm text-gray-600">Workouts Done</div>
                </div>
              </Card>
            </div>
          )}
          
          {/* Recent Achievements */}
          {achievementStats?.recentAchievements && achievementStats.recentAchievements.length > 0 && (
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-2 rounded-lg mr-3">
                  <Award className="text-white" size={20} />
                </div>
                Recent Achievements (Last 7 Days)
              </h3>
              <div className="space-y-3">
                {achievementStats.recentAchievements.map((achievement: any) => (
                  <div key={achievement.id} className="flex items-center justify-between p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg border border-amber-200">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{achievement.icon || '🏆'}</span>
                      <div>
                        <h4 className="font-semibold text-gray-900">{achievement.title}</h4>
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
            </Card>
          )}
          
          {/* All Achievements */}
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">All Achievements</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {achievements.length > 0 ? (
                achievements.map((achievement) => (
                  <div key={achievement.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{achievement.icon || '🏆'}</span>
                      <div>
                        <h4 className="font-semibold text-gray-900">{achievement.title}</h4>
                        <p className="text-sm text-gray-600">{achievement.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm font-semibold">
                        +{achievement.points} pts
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(achievement.earned_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-2 text-center py-12">
                  <div className="text-6xl mb-4">🎯</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No achievements yet!</h3>
                  <p className="text-gray-600">
                    Complete workouts, log meals, and track your progress to earn your first achievements.
                  </p>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      <Modal
        isOpen={isAddLogModalOpen}
        onClose={() => setIsAddLogModalOpen(false)}
        title="Add Progress Log"
        size="md"
      >
        <div className="space-y-4">
          <Input 
            label="Date" 
            type="date" 
            value={progressForm.logDate}
            onChange={(e) => setProgressForm({ ...progressForm, logDate: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Weight (kg)" 
              type="number" 
              step="0.1" 
              placeholder="72.0"
              value={progressForm.weight}
              onChange={(e) => setProgressForm({ ...progressForm, weight: e.target.value })}
            />
            <Input 
              label="Body Fat %" 
              type="number" 
              step="0.1" 
              placeholder="18.5"
              value={progressForm.bodyFatPercentage}
              onChange={(e) => setProgressForm({ ...progressForm, bodyFatPercentage: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Chest (cm)" 
              type="number" 
              placeholder="98"
              value={progressForm.chest}
              onChange={(e) => setProgressForm({ ...progressForm, chest: e.target.value })}
            />
            <Input 
              label="Waist (cm)" 
              type="number" 
              placeholder="82"
              value={progressForm.waist}
              onChange={(e) => setProgressForm({ ...progressForm, waist: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Hips (cm)" 
              type="number" 
              placeholder="95"
              value={progressForm.hips}
              onChange={(e) => setProgressForm({ ...progressForm, hips: e.target.value })}
            />
            <Input 
              label="Arms (cm)" 
              type="number" 
              placeholder="35"
              value={progressForm.arms}
              onChange={(e) => setProgressForm({ ...progressForm, arms: e.target.value })}
            />
          </div>
          <Input 
            label="Thighs (cm)" 
            type="number" 
            placeholder="58"
            value={progressForm.thighs}
            onChange={(e) => setProgressForm({ ...progressForm, thighs: e.target.value })}
          />
          <Input 
            label="Notes" 
            placeholder="How are you feeling today?"
            value={progressForm.notes}
            onChange={(e) => setProgressForm({ ...progressForm, notes: e.target.value })}
          />
          <div className="pt-4 flex justify-end space-x-3">
            <Button variant="outline" onClick={() => setIsAddLogModalOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleAddProgressLog}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : 'Save Log'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};