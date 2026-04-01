import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface MacroDonutProps {
  proteinG: number;
  carbsG: number;
  fatG: number;
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B'];

const MacroDonut: React.FC<MacroDonutProps> = ({ proteinG, carbsG, fatG }) => {
  const total = proteinG + carbsG + fatG;
  const data = [
    { name: 'Protein', value: proteinG, percentage: total > 0 ? Math.round((proteinG / total) * 100) : 0 },
    { name: 'Carbs', value: carbsG, percentage: total > 0 ? Math.round((carbsG / total) * 100) : 0 },
    { name: 'Fat', value: fatG, percentage: total > 0 ? Math.round((fatG / total) * 100) : 0 },
  ];

  if (total === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-gray-400 dark:text-gray-500">
        No nutrition data logged yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={85}
          paddingAngle={4}
          dataKey="value"
          label={({ name, percentage }) => `${name} ${percentage}%`}
          labelLine={{ stroke: '#9ca3af' }}
        >
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index]} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: number, name: string) => [`${value}g`, name]}
          contentStyle={{
            backgroundColor: '#fff',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            fontSize: '13px',
          }}
        />
        <Legend
          formatter={(value: string) => (
            <span className="text-sm text-gray-600 dark:text-gray-300">{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default MacroDonut;
