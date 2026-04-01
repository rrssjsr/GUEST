import clsx from 'clsx';
import type { HabitGridEntry } from '../../lib/types';

interface HabitGridProps {
  data: HabitGridEntry[];
  pillar: string;
}

const pillarActiveColor: Record<string, string> = {
  sleep: 'bg-indigo-500',
  nutrition: 'bg-green-500',
  hydration: 'bg-blue-500',
  exercise: 'bg-orange-500',
};

const pillarLightColor: Record<string, string> = {
  sleep: 'bg-indigo-100 dark:bg-indigo-900/30',
  nutrition: 'bg-green-100 dark:bg-green-900/30',
  hydration: 'bg-blue-100 dark:bg-blue-900/30',
  exercise: 'bg-orange-100 dark:bg-orange-900/30',
};

const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const HabitGrid: React.FC<HabitGridProps> = ({ data, pillar }) => {
  const weeks = 12;
  const grid: (HabitGridEntry | null)[][] = [];

  const paddedData = [...data];
  while (paddedData.length < weeks * 7) {
    paddedData.unshift({ date: '', logged: false });
  }
  const trimmedData = paddedData.slice(-weeks * 7);

  for (let w = 0; w < weeks; w++) {
    const week: (HabitGridEntry | null)[] = [];
    for (let d = 0; d < 7; d++) {
      week.push(trimmedData[w * 7 + d] || null);
    }
    grid.push(week);
  }

  return (
    <div className="rounded-xl bg-white p-6 shadow-md dark:bg-gray-800">
      <h3 className="mb-4 text-lg font-semibold capitalize text-gray-800 dark:text-white">
        {pillar} Habit Tracker
      </h3>
      <div className="flex gap-2">
        <div className="flex flex-col gap-1 pt-0">
          {dayLabels.map((label, i) => (
            <div key={i} className="flex h-4 items-center text-[10px] text-gray-400">
              {i % 2 === 0 ? label : ''}
            </div>
          ))}
        </div>
        <div className="flex gap-1">
          {grid.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {week.map((day, di) => (
                <div
                  key={di}
                  className={clsx(
                    'h-4 w-4 rounded-sm',
                    day?.logged
                      ? pillarActiveColor[pillar] || 'bg-primary'
                      : pillarLightColor[pillar] || 'bg-gray-100 dark:bg-gray-700'
                  )}
                  title={day?.date || ''}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs text-gray-400">
        <span>Less</span>
        <div className={clsx('h-3 w-3 rounded-sm', pillarLightColor[pillar])} />
        <div className={clsx('h-3 w-3 rounded-sm opacity-60', pillarActiveColor[pillar])} />
        <div className={clsx('h-3 w-3 rounded-sm', pillarActiveColor[pillar])} />
        <span>More</span>
      </div>
    </div>
  );
};

export default HabitGrid;
