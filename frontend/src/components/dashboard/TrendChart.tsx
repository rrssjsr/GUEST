import { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import clsx from 'clsx';

interface TrendChartProps {
  data: { date: string; value: number }[];
  color?: string;
  label: string;
}

const TrendChart: React.FC<TrendChartProps> = ({ data, color = '#2E86C1', label }) => {
  const [range, setRange] = useState<7 | 30>(7);
  const displayData = data.slice(-range);

  return (
    <div className="rounded-xl bg-white p-6 shadow-md dark:bg-gray-800">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{label}</h3>
        <div className="flex gap-1 rounded-lg bg-gray-100 p-1 dark:bg-gray-700">
          <button
            onClick={() => setRange(7)}
            className={clsx(
              'rounded-md px-3 py-1 text-xs font-medium transition-colors',
              range === 7
                ? 'bg-white text-primary shadow-sm dark:bg-gray-600 dark:text-white'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
            )}
          >
            7 days
          </button>
          <button
            onClick={() => setRange(30)}
            className={clsx(
              'rounded-md px-3 py-1 text-xs font-medium transition-colors',
              range === 30
                ? 'bg-white text-primary shadow-sm dark:bg-gray-600 dark:text-white'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
            )}
          >
            30 days
          </button>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={displayData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12, fill: '#9ca3af' }}
            tickFormatter={(val) => {
              const d = new Date(val);
              return `${d.getMonth() + 1}/${d.getDate()}`;
            }}
          />
          <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '13px',
            }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2.5}
            dot={{ fill: color, strokeWidth: 0, r: 3 }}
            activeDot={{ r: 5, strokeWidth: 0 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TrendChart;
