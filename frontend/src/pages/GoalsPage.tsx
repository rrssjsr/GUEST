import { useState, useEffect } from 'react';
import { Target, Plus, Pencil, Trash2, X } from 'lucide-react';
import api from '../lib/api';
import type { Goal } from '../lib/types';
import clsx from 'clsx';

const pillarOptions = ['sleep', 'nutrition', 'hydration', 'exercise'] as const;

const pillarColors: Record<string, string> = {
  sleep: 'bg-indigo-500',
  nutrition: 'bg-green-500',
  hydration: 'bg-blue-500',
  exercise: 'bg-orange-500',
};

const pillarBgColors: Record<string, string> = {
  sleep: 'bg-indigo-50 dark:bg-indigo-900/20',
  nutrition: 'bg-green-50 dark:bg-green-900/20',
  hydration: 'bg-blue-50 dark:bg-blue-900/20',
  exercise: 'bg-orange-50 dark:bg-orange-900/20',
};

const GoalsPage = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [pillar, setPillar] = useState<string>('sleep');
  const [metric, setMetric] = useState('');
  const [targetValue, setTargetValue] = useState('');
  const [frequency, setFrequency] = useState<string>('daily');
  const [deadline, setDeadline] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const res = await api.get('/goals');
      setGoals(res.data.data || []);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setPillar('sleep');
    setMetric('');
    setTargetValue('');
    setFrequency('daily');
    setDeadline('');
    setEditingId(null);
    setFormError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!metric.trim()) { setFormError('Metric is required'); return; }
    if (!targetValue || Number(targetValue) <= 0) { setFormError('Target value must be positive'); return; }
    setFormError('');

    try {
      const payload = {
        pillar,
        metric,
        targetValue: Number(targetValue),
        frequency,
        deadline: deadline || undefined,
      };

      if (editingId) {
        await api.put(`/goals/${editingId}`, payload);
      } else {
        await api.post('/goals', payload);
      }
      fetchGoals();
      setShowForm(false);
      resetForm();
    } catch (err: any) {
      setFormError(err.response?.data?.error || 'Failed to save goal');
    }
  };

  const handleEdit = (goal: Goal) => {
    setPillar(goal.pillar);
    setMetric(goal.metric);
    setTargetValue(String(goal.targetValue));
    setFrequency(goal.frequency);
    setDeadline(goal.deadline || '');
    setEditingId(goal.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/goals/${id}`);
      fetchGoals();
    } catch {
      // silently fail
    }
  };

  const groupedGoals = pillarOptions.reduce((acc, p) => {
    acc[p] = goals.filter((g) => g.pillar === p);
    return acc;
  }, {} as Record<string, Goal[]>);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2.5 dark:bg-primary/20">
            <Target className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Goals</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Set and track your wellness targets</p>
          </div>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(!showForm); }}
          className="btn-primary flex items-center gap-1"
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? 'Cancel' : 'New Goal'}
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="mb-8 rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-800 sm:p-8">
          <h3 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white">
            {editingId ? 'Edit Goal' : 'New Goal'}
          </h3>
          {formError && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
              {formError}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Pillar</label>
                <select value={pillar} onChange={(e) => setPillar(e.target.value)} className="input-field capitalize">
                  {pillarOptions.map((p) => (
                    <option key={p} value={p} className="capitalize">{p}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Metric</label>
                <input
                  type="text"
                  value={metric}
                  onChange={(e) => setMetric(e.target.value)}
                  className="input-field"
                  placeholder="e.g., Sleep 8 hours, Walk 10000 steps"
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Target Value</label>
                <input type="number" value={targetValue} onChange={(e) => setTargetValue(e.target.value)} className="input-field" placeholder="0" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Frequency</label>
                <select value={frequency} onChange={(e) => setFrequency(e.target.value)} className="input-field">
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Deadline (optional)</label>
                <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="input-field" />
              </div>
            </div>
            <button type="submit" className="btn-primary">
              {editingId ? 'Update Goal' : 'Create Goal'}
            </button>
          </form>
        </div>
      )}

      {/* Goals List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse rounded-xl bg-white p-6 shadow-md dark:bg-gray-800">
              <div className="h-4 w-1/4 rounded bg-gray-200 dark:bg-gray-700" />
              <div className="mt-3 h-3 w-1/2 rounded bg-gray-200 dark:bg-gray-700" />
            </div>
          ))}
        </div>
      ) : goals.length === 0 ? (
        <div className="rounded-2xl bg-white p-12 text-center shadow-md dark:bg-gray-800">
          <Target className="mx-auto mb-4 h-12 w-12 text-gray-300 dark:text-gray-600" />
          <h3 className="mb-2 text-lg font-semibold text-gray-600 dark:text-gray-300">No goals yet</h3>
          <p className="text-sm text-gray-400">Create your first wellness goal to start tracking progress.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {pillarOptions.map((p) => {
            const pillarGoals = groupedGoals[p];
            if (!pillarGoals || pillarGoals.length === 0) return null;
            return (
              <div key={p}>
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 capitalize">
                  {p}
                </h3>
                <div className="space-y-3">
                  {pillarGoals.map((goal) => {
                    const progress = goal.targetValue > 0
                      ? Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100))
                      : 0;
                    return (
                      <div key={goal.id} className={clsx('rounded-xl bg-white p-5 shadow-sm dark:bg-gray-800', pillarBgColors[p])}>
                        <div className="mb-3 flex items-start justify-between">
                          <div>
                            <p className="font-medium text-gray-800 dark:text-white">{goal.metric}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              Target: {goal.targetValue} | {goal.frequency}
                              {goal.deadline ? ` | Due: ${goal.deadline}` : ''}
                            </p>
                          </div>
                          <div className="flex gap-1">
                            <button onClick={() => handleEdit(goal)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-200 hover:text-gray-600 dark:hover:bg-gray-700">
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button onClick={() => handleDelete(goal.id)} className="rounded-lg p-1.5 text-gray-400 hover:bg-red-100 hover:text-red-500 dark:hover:bg-red-900/20">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-600">
                            <div
                              className={clsx('h-full rounded-full transition-all', pillarColors[p])}
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">{progress}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default GoalsPage;
