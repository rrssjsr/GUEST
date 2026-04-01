import { Check, X, Clock } from 'lucide-react';
import clsx from 'clsx';
import api from '../../lib/api';
import type { Recommendation } from '../../lib/types';
import { useState } from 'react';

interface RecommendationCardProps {
  recommendation: Recommendation;
  onStatusChange?: () => void;
}

const pillarStripeColors: Record<string, string> = {
  sleep: 'bg-indigo-500',
  nutrition: 'bg-green-500',
  hydration: 'bg-blue-500',
  exercise: 'bg-orange-500',
};

const RecommendationCard: React.FC<RecommendationCardProps> = ({
  recommendation,
  onStatusChange,
}) => {
  const [updating, setUpdating] = useState(false);

  const updateStatus = async (status: 'acted' | 'dismissed' | 'snoozed') => {
    setUpdating(true);
    try {
      await api.patch(`/recommendations/${recommendation.id}/status`, { status });
      onStatusChange?.();
    } catch {
      // silently fail
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="flex overflow-hidden rounded-xl bg-white shadow-md dark:bg-gray-800">
      <div
        className={clsx(
          'w-1.5 flex-shrink-0',
          pillarStripeColors[recommendation.pillar] || 'bg-gray-400'
        )}
      />
      <div className="flex-1 p-4">
        <p className="mb-1 text-sm font-medium text-gray-800 dark:text-white">
          {recommendation.message}
        </p>
        <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">
          {recommendation.rationale}
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => updateStatus('acted')}
            disabled={updating}
            className="inline-flex items-center gap-1 rounded-md bg-green-100 px-3 py-1 text-xs font-medium text-green-700 transition-colors hover:bg-green-200 disabled:opacity-50 dark:bg-green-900/30 dark:text-green-300"
          >
            <Check className="h-3 w-3" />
            Act
          </button>
          <button
            onClick={() => updateStatus('dismissed')}
            disabled={updating}
            className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-200 disabled:opacity-50 dark:bg-gray-700 dark:text-gray-300"
          >
            <X className="h-3 w-3" />
            Dismiss
          </button>
          <button
            onClick={() => updateStatus('snoozed')}
            disabled={updating}
            className="inline-flex items-center gap-1 rounded-md bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-700 transition-colors hover:bg-yellow-200 disabled:opacity-50 dark:bg-yellow-900/30 dark:text-yellow-300"
          >
            <Clock className="h-3 w-3" />
            Snooze
          </button>
        </div>
      </div>
    </div>
  );
};

export default RecommendationCard;
