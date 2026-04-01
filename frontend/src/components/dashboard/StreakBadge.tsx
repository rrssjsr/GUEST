import { Flame } from 'lucide-react';
import clsx from 'clsx';
import type { HabitStreak } from '../../lib/types';

interface StreakBadgeProps {
  streak: HabitStreak;
}

const pillarColors: Record<string, string> = {
  sleep: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300',
  nutrition: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  hydration: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  exercise: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
};

const fireColors: Record<string, string> = {
  sleep: 'text-indigo-500',
  nutrition: 'text-green-500',
  hydration: 'text-blue-500',
  exercise: 'text-orange-500',
};

const StreakBadge: React.FC<StreakBadgeProps> = ({ streak }) => {
  return (
    <div
      className={clsx(
        'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold',
        pillarColors[streak.pillar] || 'bg-gray-100 text-gray-700'
      )}
    >
      <Flame className={clsx('h-4 w-4', fireColors[streak.pillar] || 'text-orange-500')} />
      <span>{streak.currentStreak} day{streak.currentStreak !== 1 ? 's' : ''}</span>
      <span className="opacity-70 capitalize">{streak.pillar}</span>
    </div>
  );
};

export default StreakBadge;
