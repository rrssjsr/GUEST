import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts';

interface HydrationRingProps {
  currentMl: number;
  goalMl: number;
}

const HydrationRing: React.FC<HydrationRingProps> = ({ currentMl, goalMl }) => {
  const percentage = Math.min(Math.round((currentMl / goalMl) * 100), 100);
  const data = [
    { name: 'background', value: 100, fill: '#e5e7eb' },
    { name: 'hydration', value: percentage, fill: percentage >= 100 ? '#1ABC9C' : '#2E86C1' },
  ];

  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={220}>
        <RadialBarChart
          cx="50%"
          cy="50%"
          innerRadius="70%"
          outerRadius="90%"
          startAngle={90}
          endAngle={-270}
          data={data}
          barSize={14}
        >
          <RadialBar
            dataKey="value"
            cornerRadius={10}
            background={{ fill: '#f3f4f6' }}
          />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-secondary">{percentage}%</span>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {currentMl}ml / {goalMl}ml
        </span>
      </div>
    </div>
  );
};

export default HydrationRing;
