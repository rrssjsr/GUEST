import clsx from 'clsx';

interface LoadingSkeletonProps {
  variant?: 'card' | 'text' | 'chart';
  count?: number;
}

const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ variant = 'text', count = 1 }) => {
  const items = Array.from({ length: count });

  if (variant === 'card') {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((_, i) => (
          <div key={i} className="animate-pulse rounded-xl bg-white p-6 shadow-md dark:bg-gray-800">
            <div className="mb-4 h-4 w-1/3 rounded bg-gray-200 dark:bg-gray-700" />
            <div className="mb-2 h-8 w-2/3 rounded bg-gray-200 dark:bg-gray-700" />
            <div className="h-3 w-1/2 rounded bg-gray-200 dark:bg-gray-700" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'chart') {
    return (
      <div className="animate-pulse rounded-xl bg-white p-6 shadow-md dark:bg-gray-800">
        <div className="mb-4 h-4 w-1/4 rounded bg-gray-200 dark:bg-gray-700" />
        <div className="flex h-64 items-end gap-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="flex-1 rounded-t bg-gray-200 dark:bg-gray-700"
              style={{ height: `${30 + Math.random() * 70}%` }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className={clsx('rounded bg-gray-200 dark:bg-gray-700', i % 3 === 0 ? 'h-4 w-3/4' : i % 3 === 1 ? 'h-4 w-full' : 'h-4 w-1/2')} />
        </div>
      ))}
    </div>
  );
};

export default LoadingSkeleton;
