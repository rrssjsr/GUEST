import { useEffect } from 'react';
import { Moon, Flame, Droplets, Dumbbell } from 'lucide-react';
import { useDashboardStore } from '../stores/dashboardStore';
import PillarCard from '../components/dashboard/PillarCard';
import TrendChart from '../components/dashboard/TrendChart';
import StreakBadge from '../components/dashboard/StreakBadge';
import RecommendationCard from '../components/dashboard/RecommendationCard';
import HabitGrid from '../components/dashboard/HabitGrid';
import QuickLogBar from '../components/dashboard/QuickLogBar';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import clsx from 'clsx';

const summaryCards = [
  { key: 'sleepDuration', label: 'Sleep', unit: 'hrs', icon: Moon, color: 'text-indigo-500', bgColor: 'bg-indigo-50 dark:bg-indigo-900/20' },
  { key: 'calories', label: 'Calories', unit: 'kcal', icon: Flame, color: 'text-green-500', bgColor: 'bg-green-50 dark:bg-green-900/20' },
  { key: 'hydrationPercent', label: 'Hydration', unit: '%', icon: Droplets, color: 'text-blue-500', bgColor: 'bg-blue-50 dark:bg-blue-900/20' },
  { key: 'exerciseMinutes', label: 'Exercise', unit: 'min', icon: Dumbbell, color: 'text-orange-500', bgColor: 'bg-orange-50 dark:bg-orange-900/20' },
];

const DashboardPage = () => {
  const { todayData, weeklyData, loading, fetchToday, fetchWeekly } = useDashboardStore();

  useEffect(() => {
    fetchToday();
    fetchWeekly();
  }, [fetchToday, fetchWeekly]);

  if (loading && !todayData) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <LoadingSkeleton variant="card" count={4} />
        <div className="mt-6">
          <LoadingSkeleton variant="chart" />
        </div>
      </div>
    );
  }

  const hydrationPercent =
    todayData?.hydrationGoalMl && todayData.hydrationGoalMl > 0
      ? Math.round(((todayData.hydrationMl || 0) / todayData.hydrationGoalMl) * 100)
      : 0;

  const summaryValues: Record<string, number> = {
    sleepDuration: todayData?.sleepDuration ? Math.round((todayData.sleepDuration / 60) * 10) / 10 : 0,
    calories: todayData?.calories || 0,
    hydrationPercent,
    exerciseMinutes: todayData?.exerciseMinutes || 0,
  };

  const longestStreak = todayData?.streaks?.reduce(
    (best, s) => (s.currentStreak > best.currentStreak ? s : best),
    { pillar: 'sleep' as const, currentStreak: 0, longestStreak: 0, lastLoggedDate: '' }
  );

  const demoHabitData = Array.from({ length: 84 }, (_, i) => ({
    date: new Date(Date.now() - (83 - i) * 86400000).toISOString().split('T')[0],
    logged: Math.random() > 0.35,
  }));

  const weeklyChartData = weeklyData?.sleep?.length
    ? weeklyData.sleep
    : Array.from({ length: 7 }, (_, i) => ({
        date: new Date(Date.now() - (6 - i) * 86400000).toISOString().split('T')[0],
        value: 0,
      }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Dashboard</h1>
        <p className="mt-1 text-gray-500 dark:text-gray-400">
          Here's your wellness overview for today
        </p>
      </div>

      {/* Summary Cards */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <div
            key={card.key}
            className="rounded-xl bg-white p-5 shadow-md dark:bg-gray-800"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{card.label}</span>
              <div className={clsx('rounded-lg p-2', card.bgColor)}>
                <card.icon className={clsx('h-4 w-4', card.color)} />
              </div>
            </div>
            <div className="flex items-end gap-1">
              <span className="text-2xl font-bold text-gray-800 dark:text-white">
                {summaryValues[card.key]}
              </span>
              <span className="mb-0.5 text-sm text-gray-400">{card.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Pillar Cards */}
        <div className="space-y-6 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-3">
            {(todayData?.pillarScores || []).map((ps) => (
              <PillarCard key={ps.pillar} data={ps} />
            ))}
          </div>

          {/* Streaks */}
          {todayData?.streaks && todayData.streaks.length > 0 && (
            <div className="rounded-xl bg-white p-6 shadow-md dark:bg-gray-800">
              <h3 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white">Your Streaks</h3>
              <div className="flex flex-wrap gap-3">
                {todayData.streaks.map((streak) => (
                  <StreakBadge key={streak.pillar} streak={streak} />
                ))}
              </div>
            </div>
          )}

          {/* Habit Grid */}
          <HabitGrid
            data={demoHabitData}
            pillar={longestStreak?.pillar || 'sleep'}
          />
        </div>

        {/* Recommendations Sidebar */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Recommendations</h3>
          {todayData?.recommendations && todayData.recommendations.length > 0 ? (
            todayData.recommendations.slice(0, 3).map((rec) => (
              <RecommendationCard
                key={rec.id}
                recommendation={rec}
                onStatusChange={() => fetchToday()}
              />
            ))
          ) : (
            <div className="rounded-xl bg-white p-6 text-center shadow-md dark:bg-gray-800">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No recommendations yet. Start logging your wellness data to receive personalized tips.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Weekly Trend Chart */}
      <div className="mt-8">
        <TrendChart
          data={weeklyChartData}
          label="Weekly Sleep Trend"
          color="#6366f1"
        />
      </div>

      <QuickLogBar />
    </div>
  );
};

export default DashboardPage;
