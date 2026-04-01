import { useState, useEffect } from 'react';
import { Apple, Save, Plus } from 'lucide-react';
import api from '../lib/api';
import type { NutritionLog } from '../lib/types';
import MacroDonut from '../components/dashboard/MacroDonut';
import { format } from 'date-fns';

const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'] as const;

const NutritionLogPage = () => {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [mealType, setMealType] = useState<string>('lunch');
  const [foodName, setFoodName] = useState('');
  const [calories, setCalories] = useState('');
  const [proteinG, setProteinG] = useState('');
  const [carbsG, setCarbsG] = useState('');
  const [fatG, setFatG] = useState('');
  const [fiberG, setFiberG] = useState('');
  const [portionSize, setPortionSize] = useState('');
  const [portionUnit, setPortionUnit] = useState('g');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [todayLogs, setTodayLogs] = useState<NutritionLog[]>([]);

  useEffect(() => {
    fetchTodayLogs();
  }, [date]);

  const fetchTodayLogs = async () => {
    try {
      const res = await api.get(`/nutrition?date=${date}`);
      setTodayLogs(res.data.data || []);
    } catch {
      // silently fail
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodName.trim()) { setError('Food name is required'); return; }
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      await api.post('/nutrition', {
        date,
        mealType,
        foodName,
        calories: Number(calories) || 0,
        proteinG: Number(proteinG) || 0,
        carbsG: Number(carbsG) || 0,
        fatG: Number(fatG) || 0,
        fiberG: Number(fiberG) || 0,
        portionSize: portionSize ? Number(portionSize) : undefined,
        portionUnit: portionSize ? portionUnit : undefined,
      });
      setSuccess(true);
      setFoodName('');
      setCalories('');
      setProteinG('');
      setCarbsG('');
      setFatG('');
      setFiberG('');
      setPortionSize('');
      fetchTodayLogs();
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to log nutrition');
    } finally {
      setLoading(false);
    }
  };

  const totalCalories = todayLogs.reduce((sum, l) => sum + l.calories, 0);
  const totalProtein = todayLogs.reduce((sum, l) => sum + l.proteinG, 0);
  const totalCarbs = todayLogs.reduce((sum, l) => sum + l.carbsG, 0);
  const totalFat = todayLogs.reduce((sum, l) => sum + l.fatG, 0);

  const groupedMeals = mealTypes.reduce((acc, type) => {
    acc[type] = todayLogs.filter((l) => l.mealType === type);
    return acc;
  }, {} as Record<string, NutritionLog[]>);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-3">
        <div className="rounded-lg bg-green-100 p-2.5 dark:bg-green-900/30">
          <Apple className="h-6 w-6 text-green-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Log Nutrition</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Track your meals and macros</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Form */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-800 sm:p-8">
            {success && (
              <div className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-600 dark:bg-green-900/20 dark:text-green-400">
                Meal logged successfully!
              </div>
            )}
            {error && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Date</label>
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Meal Type</label>
                  <select value={mealType} onChange={(e) => setMealType(e.target.value)} className="input-field">
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snack">Snack</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Food Name</label>
                <input
                  type="text"
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                  className="input-field"
                  placeholder="e.g., Grilled chicken breast"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Calories</label>
                  <input type="number" value={calories} onChange={(e) => setCalories(e.target.value)} className="input-field" placeholder="0" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Protein (g)</label>
                  <input type="number" value={proteinG} onChange={(e) => setProteinG(e.target.value)} className="input-field" placeholder="0" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Carbs (g)</label>
                  <input type="number" value={carbsG} onChange={(e) => setCarbsG(e.target.value)} className="input-field" placeholder="0" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Fat (g)</label>
                  <input type="number" value={fatG} onChange={(e) => setFatG(e.target.value)} className="input-field" placeholder="0" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Fiber (g)</label>
                  <input type="number" value={fiberG} onChange={(e) => setFiberG(e.target.value)} className="input-field" placeholder="0" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Portion Size</label>
                  <input type="number" value={portionSize} onChange={(e) => setPortionSize(e.target.value)} className="input-field" placeholder="Optional" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Unit</label>
                  <select value={portionUnit} onChange={(e) => setPortionUnit(e.target.value)} className="input-field">
                    <option value="g">grams</option>
                    <option value="oz">ounces</option>
                    <option value="cup">cups</option>
                    <option value="piece">pieces</option>
                    <option value="serving">servings</option>
                  </select>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 disabled:opacity-50">
                {loading ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Add Meal
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Macro Donut */}
        <div className="rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-800">
          <h3 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white">Today's Macros</h3>
          <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">{totalCalories} kcal total</p>
          <MacroDonut proteinG={totalProtein} carbsG={totalCarbs} fatG={totalFat} />
        </div>
      </div>

      {/* Today's Meals */}
      {todayLogs.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-4 text-xl font-semibold text-gray-800 dark:text-white">Today's Meals</h2>
          <div className="space-y-6">
            {mealTypes.map((type) => {
              const meals = groupedMeals[type];
              if (!meals || meals.length === 0) return null;
              const mealCals = meals.reduce((s, m) => s + m.calories, 0);
              return (
                <div key={type}>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 capitalize">
                      {type}
                    </h3>
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-300">{mealCals} kcal</span>
                  </div>
                  <div className="space-y-2">
                    {meals.map((meal) => (
                      <div key={meal.id} className="flex items-center justify-between rounded-lg bg-white p-3 shadow-sm dark:bg-gray-800">
                        <div>
                          <p className="font-medium text-gray-800 dark:text-white">{meal.foodName}</p>
                          <p className="text-xs text-gray-400">
                            P: {meal.proteinG}g | C: {meal.carbsG}g | F: {meal.fatG}g
                          </p>
                        </div>
                        <span className="text-sm font-semibold text-green-500">{meal.calories} kcal</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default NutritionLogPage;
