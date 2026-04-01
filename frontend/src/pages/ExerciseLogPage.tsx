import { useState, useEffect } from 'react';
import { Dumbbell, Save, Plus, Trash2 } from 'lucide-react';
import api from '../lib/api';
import type { ExerciseLog, ExerciseSet } from '../lib/types';
import { format } from 'date-fns';

const activityTypes = [
  'Running', 'Walking', 'Cycling', 'Swimming', 'Strength', 'HIIT',
  'Yoga', 'Pilates', 'Dance', 'Sports', 'Hiking', 'Other',
];

const ExerciseLogPage = () => {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [activityType, setActivityType] = useState('Running');
  const [durationMinutes, setDurationMinutes] = useState('30');
  const [rpe, setRpe] = useState(6);
  const [caloriesBurned, setCaloriesBurned] = useState('');
  const [distanceKm, setDistanceKm] = useState('');
  const [notes, setNotes] = useState('');
  const [sets, setSets] = useState<ExerciseSet[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [recentLogs, setRecentLogs] = useState<ExerciseLog[]>([]);

  useEffect(() => {
    fetchRecentLogs();
  }, []);

  const fetchRecentLogs = async () => {
    try {
      const res = await api.get('/exercise?limit=7');
      setRecentLogs(res.data.data || []);
    } catch {
      // silently fail
    }
  };

  const addSet = () => {
    setSets([...sets, { exerciseName: '', sets: 3, reps: 10, weightKg: 0 }]);
  };

  const updateSet = (index: number, field: keyof ExerciseSet, value: string | number) => {
    const updated = [...sets];
    (updated[index] as any)[field] = value;
    setSets(updated);
  };

  const removeSet = (index: number) => {
    setSets(sets.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      await api.post('/exercise', {
        date,
        activityType,
        durationMinutes: Number(durationMinutes),
        rpe,
        caloriesBurned: caloriesBurned ? Number(caloriesBurned) : undefined,
        distanceKm: distanceKm ? Number(distanceKm) : undefined,
        sets: activityType === 'Strength' && sets.length > 0 ? sets : undefined,
        notes: notes || undefined,
      });
      setSuccess(true);
      fetchRecentLogs();
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to log exercise');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-3">
        <div className="rounded-lg bg-orange-100 p-2.5 dark:bg-orange-900/30">
          <Dumbbell className="h-6 w-6 text-orange-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Log Exercise</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Record your workout</p>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-800 sm:p-8">
        {success && (
          <div className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-600 dark:bg-green-900/20 dark:text-green-400">
            Exercise logged successfully!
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
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Activity Type</label>
              <select value={activityType} onChange={(e) => setActivityType(e.target.value)} className="input-field">
                {activityTypes.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Duration (min)</label>
              <input type="number" value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Calories Burned</label>
              <input type="number" value={caloriesBurned} onChange={(e) => setCaloriesBurned(e.target.value)} className="input-field" placeholder="Optional" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Distance (km)</label>
              <input type="number" step="0.1" value={distanceKm} onChange={(e) => setDistanceKm(e.target.value)} className="input-field" placeholder="Optional" />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              RPE (Perceived Exertion): <span className="font-semibold text-primary">{rpe}/10</span>
            </label>
            <input
              type="range"
              min={1}
              max={10}
              value={rpe}
              onChange={(e) => setRpe(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <div className="flex justify-between text-xs text-gray-400">
              <span>Easy</span><span>Maximum</span>
            </div>
          </div>

          {/* Strength Sets */}
          {activityType === 'Strength' && (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Exercises</label>
                <button type="button" onClick={addSet} className="flex items-center gap-1 text-sm font-medium text-secondary hover:text-secondary/80">
                  <Plus className="h-4 w-4" />
                  Add Exercise
                </button>
              </div>
              <div className="space-y-3">
                {sets.map((set, i) => (
                  <div key={i} className="flex items-end gap-2 rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50">
                    <div className="flex-1">
                      <label className="mb-1 block text-xs text-gray-500">Exercise</label>
                      <input
                        type="text"
                        value={set.exerciseName}
                        onChange={(e) => updateSet(i, 'exerciseName', e.target.value)}
                        className="input-field text-sm"
                        placeholder="Bench Press"
                      />
                    </div>
                    <div className="w-16">
                      <label className="mb-1 block text-xs text-gray-500">Sets</label>
                      <input type="number" value={set.sets} onChange={(e) => updateSet(i, 'sets', Number(e.target.value))} className="input-field text-sm" />
                    </div>
                    <div className="w-16">
                      <label className="mb-1 block text-xs text-gray-500">Reps</label>
                      <input type="number" value={set.reps} onChange={(e) => updateSet(i, 'reps', Number(e.target.value))} className="input-field text-sm" />
                    </div>
                    <div className="w-20">
                      <label className="mb-1 block text-xs text-gray-500">Weight (kg)</label>
                      <input type="number" step="0.5" value={set.weightKg} onChange={(e) => updateSet(i, 'weightKg', Number(e.target.value))} className="input-field text-sm" />
                    </div>
                    <button type="button" onClick={() => removeSet(i)} className="mb-0.5 p-2 text-red-400 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="input-field resize-none"
              placeholder="How did the workout feel?"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 disabled:opacity-50">
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                <Save className="h-4 w-4" />
                Log Exercise
              </>
            )}
          </button>
        </form>
      </div>

      {/* Recent Logs */}
      {recentLogs.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-4 text-xl font-semibold text-gray-800 dark:text-white">Recent Workouts</h2>
          <div className="space-y-3">
            {recentLogs.map((log) => (
              <div key={log.id} className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm dark:bg-gray-800">
                <div>
                  <p className="font-medium text-gray-800 dark:text-white">{log.activityType}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {format(new Date(log.date), 'MMM d, yyyy')} - {log.durationMinutes} min
                    {log.distanceKm ? ` - ${log.distanceKm} km` : ''}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-orange-500">RPE {log.rpe}/10</p>
                  {log.caloriesBurned && (
                    <p className="text-sm text-gray-400">{log.caloriesBurned} kcal</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ExerciseLogPage;
