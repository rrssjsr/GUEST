import { useState, useEffect } from 'react';
import { BarChart3 } from 'lucide-react';
import api from '../lib/api';
import TrendChart from '../components/dashboard/TrendChart';
import MacroDonut from '../components/dashboard/MacroDonut';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import clsx from 'clsx';

type Pillar = 'sleep' | 'nutrition' | 'hydration' | 'exercise';
type Range = '7d' | '30d' | '90d';

const pillars: { key: Pillar; label: string; color: string }[] = [
  { key: 'sleep', label: 'Sleep', color: 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-300' },
  { key: 'nutrition', label: 'Nutrition', color: 'border-green-500 bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-300' },
  { key: 'hydration', label: 'Hydration', color: 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300' },
  { key: 'exercise', label: 'Exercise', color: 'border-orange-500 bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-300' },
];

const chartColors: Record<Pillar, string> = {
  sleep: '#6366f1',
  nutrition: '#10b981',
  hydration: '#3b82f6',
  exercise: '#f97316',
};

const AnalyticsPage = () => {
  const [activePillar, setActivePillar] = useState<Pillar>('sleep');
  const [range, setRange] = useState<Range>('30d');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetchAnalytics();
  }, [activePillar, range]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/${activePillar}/stats?range=${range}`);
      setData(res.data.data);
    } catch {
      // Generate empty data for display
      const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
      const emptyData = Array.from({ length: days }, (_, i) => ({
        date: new Date(Date.now() - (days - 1 - i) * 86400000).toISOString().split('T')[0],
        value: 0,
      }));
      setData({ trend: emptyData, macros: { proteinG: 0, carbsG: 0, fatG: 0 } });
    } finally {
      setLoading(false);
    }
  };

  const trendData = data?.trend || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-3">
        <div className="rounded-lg bg-primary/10 p-2.5 dark:bg-primary/20">
          <BarChart3 className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Analytics</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Dive deep into your wellness data</p>
        </div>
      </div>

      {/* Pillar Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {pillars.map((p) => (
          <button
            key={p.key}
            onClick={() => setActivePillar(p.key)}
            className={clsx(
              'rounded-lg border-2 px-4 py-2 text-sm font-medium transition-all',
              activePillar === p.key
                ? p.color
                : 'border-gray-200 text-gray-500 hover:border-gray-300 dark:border-gray-600 dark:text-gray-400'
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Range Picker */}
      <div className="mb-8 flex gap-1 rounded-lg bg-gray-100 p-1 dark:bg-gray-700 w-fit">
        {(['7d', '30d', '90d'] as Range[]).map((r) => (
          <button
            key={r}
            onClick={() => setRange(r)}
            className={clsx(
              'rounded-md px-4 py-1.5 text-sm font-medium transition-colors',
              range === r
                ? 'bg-white text-primary shadow-sm dark:bg-gray-600 dark:text-white'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
            )}
          >
            {r}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSkeleton variant="chart" />
      ) : (
        <div className="space-y-6">
          {/* Sleep Analytics */}
          {activePillar === 'sleep' && (
            <>
              <TrendChart data={trendData} label="Sleep Duration (hours)" color={chartColors.sleep} />
              <div className="grid gap-6 sm:grid-cols-2">
                <TrendChart
                  data={data?.qualityTrend || trendData.map((d: any) => ({ ...d, value: Math.min(10, Math.max(0, d.value)) }))}
                  label="Sleep Quality Score"
                  color="#818cf8"
                />
                <div className="rounded-xl bg-white p-6 shadow-md dark:bg-gray-800">
                  <h3 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white">Sleep Consistency</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="mb-1 flex justify-between text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Avg Bedtime</span>
                        <span className="font-medium text-gray-800 dark:text-white">{data?.avgBedtime || '--:--'}</span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-700">
                        <div className="h-full w-3/4 rounded-full bg-indigo-500" />
                      </div>
                    </div>
                    <div>
                      <div className="mb-1 flex justify-between text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Avg Wake Time</span>
                        <span className="font-medium text-gray-800 dark:text-white">{data?.avgWakeTime || '--:--'}</span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-700">
                        <div className="h-full w-4/5 rounded-full bg-indigo-400" />
                      </div>
                    </div>
                    <div>
                      <div className="mb-1 flex justify-between text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Avg Duration</span>
                        <span className="font-medium text-gray-800 dark:text-white">{data?.avgDuration || '0'}h</span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-700">
                        <div className="h-full w-2/3 rounded-full bg-indigo-300" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Nutrition Analytics */}
          {activePillar === 'nutrition' && (
            <>
              <TrendChart data={trendData} label="Daily Calories" color={chartColors.nutrition} />
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="rounded-xl bg-white p-6 shadow-md dark:bg-gray-800">
                  <h3 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white">Average Macros</h3>
                  <MacroDonut
                    proteinG={data?.macros?.proteinG || 0}
                    carbsG={data?.macros?.carbsG || 0}
                    fatG={data?.macros?.fatG || 0}
                  />
                </div>
                <div className="rounded-xl bg-white p-6 shadow-md dark:bg-gray-800">
                  <h3 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white">Meal Timing</h3>
                  <div className="space-y-3">
                    {['Breakfast', 'Lunch', 'Dinner', 'Snack'].map((meal) => {
                      const pct = data?.mealDistribution?.[meal.toLowerCase()] || 25;
                      return (
                        <div key={meal}>
                          <div className="mb-1 flex justify-between text-sm">
                            <span className="text-gray-500 dark:text-gray-400">{meal}</span>
                            <span className="font-medium text-gray-800 dark:text-white">{pct}%</span>
                          </div>
                          <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-700">
                            <div className="h-full rounded-full bg-green-500" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Hydration Analytics */}
          {activePillar === 'hydration' && (
            <>
              <TrendChart data={trendData} label="Daily Intake (ml)" color={chartColors.hydration} />
              <div className="rounded-xl bg-white p-6 shadow-md dark:bg-gray-800">
                <h3 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white">Goal Achievement</h3>
                <div className="grid grid-cols-3 gap-6 text-center">
                  <div>
                    <p className="text-3xl font-bold text-blue-500">{data?.daysOnTarget || 0}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Days on Target</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-gray-800 dark:text-white">{data?.avgIntake || 0}ml</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Avg Daily Intake</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-accent">{data?.achievementRate || 0}%</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Achievement Rate</p>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Exercise Analytics */}
          {activePillar === 'exercise' && (
            <>
              <TrendChart data={trendData} label="Active Minutes" color={chartColors.exercise} />
              <div className="grid gap-6 sm:grid-cols-3">
                <div className="rounded-xl bg-white p-6 shadow-md dark:bg-gray-800">
                  <h3 className="mb-2 text-sm font-medium text-gray-500 dark:text-gray-400">Weekly Frequency</h3>
                  <p className="text-3xl font-bold text-orange-500">{data?.weeklyFrequency || 0}</p>
                  <p className="text-sm text-gray-400">sessions/week</p>
                </div>
                <div className="rounded-xl bg-white p-6 shadow-md dark:bg-gray-800">
                  <h3 className="mb-2 text-sm font-medium text-gray-500 dark:text-gray-400">Avg Duration</h3>
                  <p className="text-3xl font-bold text-gray-800 dark:text-white">{data?.avgDuration || 0}</p>
                  <p className="text-sm text-gray-400">minutes</p>
                </div>
                <div className="rounded-xl bg-white p-6 shadow-md dark:bg-gray-800">
                  <h3 className="mb-2 text-sm font-medium text-gray-500 dark:text-gray-400">Total Volume</h3>
                  <p className="text-3xl font-bold text-accent">{data?.totalVolume || 0}</p>
                  <p className="text-sm text-gray-400">kg lifted</p>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default AnalyticsPage;
