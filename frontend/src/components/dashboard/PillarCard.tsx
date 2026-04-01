import { Moon, Apple, Dumbbell, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import clsx from 'clsx';
import type { PillarScore } from '../../lib/types';

interface PillarCardProps {
  data: PillarScore;
}

const pillarIcons: Record<string, React.FC<{ className?: string }>> = {
  Sleep: Moon,
  Nutrition: Apple,
  Exercise: Dumbbell,
};

const PillarCard: React.FC<PillarCardProps> = ({ data }) => {
  const Icon = pillarIcons[data.pillar] || Apple;

  const scoreColor =
    data.score > 70 ? 'text-green-500' : data.score >= 40 ? 'text-yellow-500' : 'text-red-500';

  const scoreBgColor =
    data.score > 70
      ? 'bg-green-50 dark:bg-green-900/20'
      : data.score >= 40
        ? 'bg-yellow-50 dark:bg-yellow-900/20'
        : 'bg-red-50 dark:bg-red-900/20';

  const TrendIcon =
    data.trend === 'up' ? TrendingUp : data.trend === 'down' ? TrendingDown : Minus;

  const trendColor =
    data.trend === 'up' ? 'text-green-500' : data.trend === 'down' ? 'text-red-500' : 'text-gray-400';

  return (
    <div className="rounded-xl bg-white p-6 shadow-md transition-shadow hover:shadow-lg dark:bg-gray-800">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2.5 dark:bg-primary/20">
            <Icon className="h-5 w-5 text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{data.pillar}</h3>
        </div>
        <TrendIcon className={clsx('h-5 w-5', trendColor)} />
      </div>

      <div className="mb-3 flex items-end gap-2">
        <span className={clsx('text-4xl font-bold', scoreColor)}>{data.score}</span>
        <span className="mb-1 text-sm text-gray-500 dark:text-gray-400">/100</span>
      </div>

      <div className={clsx('inline-flex items-center rounded-full px-3 py-1 text-sm font-medium', scoreBgColor, scoreColor)}>
        {data.keyMetric}: {data.keyMetricValue}
      </div>
    </div>
  );
};

export default PillarCard;
