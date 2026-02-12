import React, { useState, useEffect } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { UtensilsCrossed, Plus, Flame, Beef, Wheat, Droplets, Calendar } from 'lucide-react';
import { api } from '../api/axios';

export const Nutrition: React.FC = () => {
  const [isAddMealModalOpen, setIsAddMealModalOpen] = useState(false);
  const [isCreatePlanModalOpen, setIsCreatePlanModalOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'today' | 'plans' | 'recipes'>('today');
  const [loading, setLoading] = useState(true);
  const [nutritionData, setNutritionData] = useState<any>(null);
  const [activeMealPlan, setActiveMealPlan] = useState<any>(null);
  const [recommendations, setRecommendations] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCreatingPlan, setIsCreatingPlan] = useState(false);
  
  // Form state for logging meals
  const [mealForm, setMealForm] = useState({
    mealName: '',
    mealType: 'breakfast',
    calories: '',
    proteinGrams: '',
    carbsGrams: '',
    fatsGrams: ''
  });

  useEffect(() => {
    const fetchNutritionData = async () => {
      try {
        setLoading(true);
        const [todayRes, activePlanRes, recommendationsRes] = await Promise.all([
          api.get('/nutrition/today'),
          api.get('/nutrition/meal-plans/active').catch(() => ({ data: null })),
          api.get('/nutrition/recommendations').catch(() => ({ data: null }))
        ]);
        
        setNutritionData(todayRes.data);
        setActiveMealPlan(activePlanRes.data);
        setRecommendations(recommendationsRes.data);
      } catch (error) {
        console.error('Failed to fetch nutrition data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNutritionData();
  }, []);

  const handleLogMeal = async () => {
    try {
      setIsSubmitting(true);
      await api.post('/nutrition/log-meal', {
        mealName: mealForm.mealName,
        mealType: mealForm.mealType,
        calories: parseInt(mealForm.calories),
        proteinGrams: parseInt(mealForm.proteinGrams),
        carbsGrams: parseInt(mealForm.carbsGrams),
        fatsGrams: parseInt(mealForm.fatsGrams)
      });
      
      // Refresh nutrition data
      const response = await api.get('/nutrition/today');
      setNutritionData(response.data);
      
      // Reset form and close modal
      setMealForm({
        mealName: '',
        mealType: 'breakfast',
        calories: '',
        proteinGrams: '',
        carbsGrams: '',
        fatsGrams: ''
      });
      setIsAddMealModalOpen(false);
    } catch (error) {
      console.error('Failed to log meal:', error);
      alert('Failed to log meal. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateMealPlan = async (goal: 'weight_loss' | 'weight_gain' | 'maintenance') => {
    try {
      setIsCreatingPlan(true);
      const response = await api.post('/nutrition/meal-plans/generate', { goal });
      
      // Refresh data
      const activePlanRes = await api.get('/nutrition/meal-plans/active');
      setActiveMealPlan(activePlanRes.data);
      setIsCreatePlanModalOpen(false);
      
      alert(`${response.data.plan.name} activated successfully! Daily target: ${response.data.calculations.calories} calories`);
    } catch (error) {
      console.error('Failed to create meal plan:', error);
      alert('Failed to create meal plan. Please make sure your profile is complete.');
    } finally {
      setIsCreatingPlan(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-96">Loading...</div>;
  }

  const dailyGoals = {
    calories: { 
      current: nutritionData?.totals?.calories || 0, 
      target: activeMealPlan?.daily_calories || 2000 
    },
    protein: { 
      current: nutritionData?.totals?.protein || 0, 
      target: activeMealPlan?.daily_protein || 150 
    },
    carbs: { 
      current: nutritionData?.totals?.carbs || 0, 
      target: activeMealPlan?.daily_carbs || 200 
    },
    fats: { 
      current: nutritionData?.totals?.fats || 0, 
      target: activeMealPlan?.daily_fats || 65 
    }
  };

  const recipes = [
    {
      name: 'High Protein Overnight Oats',
      calories: 380,
      protein: 28,
      carbs: 45,
      fats: 10,
      prepTime: '5 min'
    },
    {
      name: 'Chicken Breast with Quinoa',
      calories: 520,
      protein: 50,
      carbs: 48,
      fats: 12,
      prepTime: '25 min'
    },
    {
      name: 'Greek Yogurt Parfait',
      calories: 250,
      protein: 20,
      carbs: 30,
      fats: 6,
      prepTime: '5 min'
    }
  ];

  const getMacroPercentage = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Nutrition</h1>
          <p className="text-gray-600 mt-1">Track your meals and manage your diet plans</p>
        </div>
        <Button onClick={() => setIsAddMealModalOpen(true)}>
          <div className="flex items-center whitespace-nowrap">
            <Plus size={18} className="mr-2" />
            Log Meal
          </div>
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="md">
          <div className="flex items-center justify-between mb-2">
            <Flame className="text-orange-600" size={20} />
            <span className="text-sm font-medium text-gray-600">Calories</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {dailyGoals.calories.current}
            <span className="text-sm text-gray-500 font-normal">/{dailyGoals.calories.target}</span>
          </div>
          <div className="mt-2 bg-gray-200 rounded-full h-2">
            <div
              className="bg-orange-600 h-2 rounded-full transition-all"
              style={{ width: `${getMacroPercentage(dailyGoals.calories.current, dailyGoals.calories.target)}%` }}
            />
          </div>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between mb-2">
            <Beef className="text-red-600" size={20} />
            <span className="text-sm font-medium text-gray-600">Protein</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {dailyGoals.protein.current}g
            <span className="text-sm text-gray-500 font-normal">/{dailyGoals.protein.target}g</span>
          </div>
          <div className="mt-2 bg-gray-200 rounded-full h-2">
            <div
              className="bg-red-600 h-2 rounded-full transition-all"
              style={{ width: `${getMacroPercentage(dailyGoals.protein.current, dailyGoals.protein.target)}%` }}
            />
          </div>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between mb-2">
            <Wheat className="text-yellow-600" size={20} />
            <span className="text-sm font-medium text-gray-600">Carbs</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {dailyGoals.carbs.current}g
            <span className="text-sm text-gray-500 font-normal">/{dailyGoals.carbs.target}g</span>
          </div>
          <div className="mt-2 bg-gray-200 rounded-full h-2">
            <div
              className="bg-yellow-600 h-2 rounded-full transition-all"
              style={{ width: `${getMacroPercentage(dailyGoals.carbs.current, dailyGoals.carbs.target)}%` }}
            />
          </div>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between mb-2">
            <Droplets className="text-blue-600" size={20} />
            <span className="text-sm font-medium text-gray-600">Fats</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {dailyGoals.fats.current}g
            <span className="text-sm text-gray-500 font-normal">/{dailyGoals.fats.target}g</span>
          </div>
          <div className="mt-2 bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${getMacroPercentage(dailyGoals.fats.current, dailyGoals.fats.target)}%` }}
            />
          </div>
        </Card>
      </div>

      <div className="flex space-x-4 border-b border-gray-200">
        <button
          onClick={() => setSelectedTab('today')}
          className={`pb-3 px-2 font-medium transition-colors ${
            selectedTab === 'today'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Today's Meals
        </button>
        <button
          onClick={() => setSelectedTab('plans')}
          className={`pb-3 px-2 font-medium transition-colors ${
            selectedTab === 'plans'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Meal Plans
        </button>
        <button
          onClick={() => setSelectedTab('recipes')}
          className={`pb-3 px-2 font-medium transition-colors ${
            selectedTab === 'recipes'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Recipes
        </button>
      </div>

      {selectedTab === 'today' && (
        <div className="space-y-4">
          {nutritionData?.meals && nutritionData.meals.length > 0 ? (
            nutritionData.meals.map((meal: any) => (
              <Card key={meal.id} hover>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-start space-x-4">
                    <div className="p-3 rounded-lg bg-green-100">
                      <UtensilsCrossed className="text-green-600" size={24} />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="text-lg font-semibold text-gray-900">{meal.meal_name}</h3>
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                          {meal.meal_type}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                        <div className="flex items-center">
                          <Calendar size={16} className="mr-1" />
                          {new Date(meal.logged_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div>{meal.calories} cal</div>
                        <div>P: {meal.protein_grams}g</div>
                        <div>C: {meal.carbs_grams}g</div>
                        <div>F: {meal.fats_grams}g</div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                      Logged
                    </span>
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <p className="text-gray-500 text-center py-8">No meals logged today. Start tracking your nutrition!</p>
          )}
        </div>
      )}

      {selectedTab === 'plans' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold text-gray-900">Meal Plans</h3>
            <Button onClick={() => setIsCreatePlanModalOpen(true)}>
              <Plus size={18} className="mr-2" />
              Create Plan
            </Button>
          </div>
          
          {/* Active Plan */}
          {activeMealPlan && (
            <Card hover>
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900">{activeMealPlan.name || 'Current Meal Plan'}</h3>
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                  Active
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600">Calories</div>
                  <div className="text-xl font-bold text-gray-900">{activeMealPlan.daily_calories}</div>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600">Protein</div>
                  <div className="text-xl font-bold text-gray-900">{activeMealPlan.protein_grams}g</div>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600">Carbs</div>
                  <div className="text-xl font-bold text-gray-900">{activeMealPlan.carbs_grams}g</div>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600">Fats</div>
                  <div className="text-xl font-bold text-gray-900">{activeMealPlan.fats_grams}g</div>
                </div>
              </div>
            </Card>
          )}
          
          {/* Recommendations */}
          {recommendations && (
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Recommended Plans Based on Your Profile</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card hover className="border-2 border-red-200 hover:border-red-300">
                  <div className="text-center">
                    <div className="text-2xl mb-2">🔥</div>
                    <h5 className="font-semibold text-gray-900 mb-2">Weight Loss</h5>
                    <div className="space-y-1 text-sm text-gray-600 mb-4">
                      <div>{recommendations.weight_loss.calories} calories/day</div>
                      <div>{recommendations.weight_loss.protein}g protein</div>
                      <div>{recommendations.weight_loss.carbs}g carbs</div>
                      <div>{recommendations.weight_loss.fats}g fats</div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      fullWidth
                      onClick={() => handleCreateMealPlan('weight_loss')}
                      disabled={isCreatingPlan}
                    >
                      {isCreatingPlan ? 'Activating...' : 'Activate Plan'}
                    </Button>
                  </div>
                </Card>
                
                <Card hover className="border-2 border-blue-200 hover:border-blue-300">
                  <div className="text-center">
                    <div className="text-2xl mb-2">⚖️</div>
                    <h5 className="font-semibold text-gray-900 mb-2">Maintain Weight</h5>
                    <div className="space-y-1 text-sm text-gray-600 mb-4">
                      <div>{recommendations.maintenance.calories} calories/day</div>
                      <div>{recommendations.maintenance.protein}g protein</div>
                      <div>{recommendations.maintenance.carbs}g carbs</div>
                      <div>{recommendations.maintenance.fats}g fats</div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      fullWidth
                      onClick={() => handleCreateMealPlan('maintenance')}
                      disabled={isCreatingPlan}
                    >
                      {isCreatingPlan ? 'Activating...' : 'Activate Plan'}
                    </Button>
                  </div>
                </Card>
                
                <Card hover className="border-2 border-green-200 hover:border-green-300">
                  <div className="text-center">
                    <div className="text-2xl mb-2">💪</div>
                    <h5 className="font-semibold text-gray-900 mb-2">Weight Gain</h5>
                    <div className="space-y-1 text-sm text-gray-600 mb-4">
                      <div>{recommendations.weight_gain.calories} calories/day</div>
                      <div>{recommendations.weight_gain.protein}g protein</div>
                      <div>{recommendations.weight_gain.carbs}g carbs</div>
                      <div>{recommendations.weight_gain.fats}g fats</div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      fullWidth
                      onClick={() => handleCreateMealPlan('weight_gain')}
                      disabled={isCreatingPlan}
                    >
                      {isCreatingPlan ? 'Activating...' : 'Activate Plan'}
                    </Button>
                  </div>
                </Card>
              </div>
            </div>
          )}
          
          {!activeMealPlan && !recommendations && (
            <p className="text-gray-500 text-center py-8">Complete your profile to see personalized meal plan recommendations.</p>
          )}
        </div>
      )}

      {selectedTab === 'recipes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes.map((recipe, index) => (
            <Card key={index} hover>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">{recipe.name}</h3>
              <div className="space-y-2 text-sm text-gray-600 mb-4">
                <div className="flex justify-between">
                  <span>Calories</span>
                  <span className="font-medium text-gray-900">{recipe.calories}</span>
                </div>
                <div className="flex justify-between">
                  <span>Protein</span>
                  <span className="font-medium text-gray-900">{recipe.protein}g</span>
                </div>
                <div className="flex justify-between">
                  <span>Carbs</span>
                  <span className="font-medium text-gray-900">{recipe.carbs}g</span>
                </div>
                <div className="flex justify-between">
                  <span>Fats</span>
                  <span className="font-medium text-gray-900">{recipe.fats}g</span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span>Prep Time</span>
                  <span className="font-medium text-gray-900">{recipe.prepTime}</span>
                </div>
              </div>
              <Button fullWidth variant="outline">View Recipe</Button>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={isAddMealModalOpen}
        onClose={() => setIsAddMealModalOpen(false)}
        title="Log Meal"
        size="md"
      >
        <div className="space-y-4">
          <Input 
            label="Meal Name" 
            placeholder="e.g., Grilled Chicken Salad"
            value={mealForm.mealName}
            onChange={(e) => setMealForm({ ...mealForm, mealName: e.target.value })}
          />
          <Select
            label="Meal Type"
            value={mealForm.mealType}
            onChange={(e) => setMealForm({ ...mealForm, mealType: e.target.value })}
            options={[
              { value: 'breakfast', label: 'Breakfast' },
              { value: 'lunch', label: 'Lunch' },
              { value: 'dinner', label: 'Dinner' },
              { value: 'snack', label: 'Snack' }
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Calories" 
              type="number" 
              placeholder="450"
              value={mealForm.calories}
              onChange={(e) => setMealForm({ ...mealForm, calories: e.target.value })}
            />
            <Input 
              label="Protein (g)" 
              type="number" 
              placeholder="30"
              value={mealForm.proteinGrams}
              onChange={(e) => setMealForm({ ...mealForm, proteinGrams: e.target.value })}
            />
            <Input 
              label="Carbs (g)" 
              type="number" 
              placeholder="40"
              value={mealForm.carbsGrams}
              onChange={(e) => setMealForm({ ...mealForm, carbsGrams: e.target.value })}
            />
            <Input 
              label="Fats (g)" 
              type="number" 
              placeholder="15"
              value={mealForm.fatsGrams}
              onChange={(e) => setMealForm({ ...mealForm, fatsGrams: e.target.value })}
            />
          </div>
          <div className="pt-4 flex justify-end space-x-3">
            <Button variant="outline" onClick={() => setIsAddMealModalOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleLogMeal}
              disabled={isSubmitting || !mealForm.mealName || !mealForm.calories}
            >
              {isSubmitting ? 'Logging...' : 'Log Meal'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};