import { useState, useEffect } from 'react';
import { Moon, Save } from 'lucide-react';
import api from '../lib/api';
import type { SleepLog } from '../lib/types';
import { format } from 'date-fns';

const SleepLogPage = () => {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [bedtime, setBedtime] = useState('22:30');
  const [wakeTime, setWakeTime] = useState('06:30');
  const [qualityScore, setQualityScore] = useState(7);
  const [morningEnergy, setMorningEnergy] = useState(7);
  const [interruptions, setInterruptions] = useState(0);
  const [screenBeforeBed, setScreenBeforeBed] = useState(false);
  const [caffeineAfter2pm, setCaffeineAfter2pm] = useState(false);
  const [alcoholConsumed, setAlcoholConsumed] = useState(false);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [recentLogs, setRecentLogs] = useState<SleepLog[]>([]);

  useEffect(() => {
    fetchRecentLogs();
  }, []);

  const fetchRecentLogs = async () => {
    try {
      const res = await api.get('/sleep?limit=7');
      setRecentLogs(res.data.data || []);
    } catch {
      // silently fail
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      await api.post('/sleep', {
        date,
        bedtime,
        wakeTime,
        qualityScore,
        morningEnergy,
        interruptions,
        screenBeforeBed,
        caffeineAfter2pm,
        alcoholConsumed,
        notes: notes || undefined,
      });
      setSuccess(true);
      fetchRecentLogs();
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to log sleep');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-3">
        <div className="rounded-lg bg-indigo-100 p-2.5 dark:bg-indigo-900/30">
          <Moon className="h-6 w-6 text-indigo-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Log Sleep</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Record your sleep data</p>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-800 sm:p-8">
        {success && (
          <div className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-600 dark:bg-green-900/20 dark:text-green-400">
            Sleep logged successfully!
          </div>
        )}
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Bedtime</label>
              <input type="time" value={bedtime} onChange={(e) => setBedtime(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Wake Time</label>
              <input type="time" value={wakeTime} onChange={(e) => setWakeTime(e.target.value)} className="input-field" />
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Sleep Quality: <span className="text-primary font-semibold">{qualityScore}/10</span>
              </label>
              <input
                type="range"
                min={1}
                max={10}
                value={qualityScore}
                onChange={(e) => setQualityScore(Number(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-gray-400">
                <span>Poor</span><span>Excellent</span>
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Morning Energy: <span className="text-primary font-semibold">{morningEnergy}/10</span>
              </label>
              <input
                type="range"
                min={1}
                max={10}
                value={morningEnergy}
                onChange={(e) => setMorningEnergy(Number(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-gray-400">
                <span>Exhausted</span><span>Energized</span>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Interruptions</label>
            <input
              type="number"
              min={0}
              value={interruptions}
              onChange={(e) => setInterruptions(Number(e.target.value))}
              className="input-field w-32"
            />
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Factors</label>
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                <input type="checkbox" checked={screenBeforeBed} onChange={(e) => setScreenBeforeBed(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-primary accent-primary" />
                Screen use before bed
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                <input type="checkbox" checked={caffeineAfter2pm} onChange={(e) => setCaffeineAfter2pm(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-primary accent-primary" />
                Caffeine after 2pm
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                <input type="checkbox" checked={alcoholConsumed} onChange={(e) => setAlcoholConsumed(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-primary accent-primary" />
                Alcohol consumed
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="input-field resize-none"
              placeholder="Any notes about your sleep..."
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 disabled:opacity-50">
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                <Save className="h-4 w-4" />
                Log Sleep
              </>
            )}
          </button>
        </form>
      </div>

      {/* Recent Logs */}
      {recentLogs.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-4 text-xl font-semibold text-gray-800 dark:text-white">Recent Sleep Logs</h2>
          <div className="space-y-3">
            {recentLogs.map((log) => (
              <div key={log.id} className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm dark:bg-gray-800">
                <div>
                  <p className="font-medium text-gray-800 dark:text-white">{format(new Date(log.date), 'MMM d, yyyy')}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {log.bedtime} - {log.wakeTime} ({Math.round(log.durationMinutes / 60 * 10) / 10}h)
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-indigo-500">Q: {log.qualityScore}/10</p>
                  <p className="text-sm text-gray-400">Energy: {log.morningEnergy}/10</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SleepLogPage;
