import { Link } from 'react-router-dom';
import { Moon, Apple, Droplets, Dumbbell } from 'lucide-react';

const quickLinks = [
  { to: '/log/sleep', icon: Moon, label: 'Sleep', color: 'bg-indigo-500 hover:bg-indigo-600' },
  { to: '/log/nutrition', icon: Apple, label: 'Nutrition', color: 'bg-green-500 hover:bg-green-600' },
  { to: '/log/hydration', icon: Droplets, label: 'Hydration', color: 'bg-blue-500 hover:bg-blue-600' },
  { to: '/log/exercise', icon: Dumbbell, label: 'Exercise', color: 'bg-orange-500 hover:bg-orange-600' },
];

const QuickLogBar = () => {
  return (
    <div className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2">
      <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white/95 px-4 py-3 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/95">
        <span className="hidden text-sm font-medium text-gray-500 dark:text-gray-400 sm:block">
          Quick Log
        </span>
        {quickLinks.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={`flex h-10 w-10 items-center justify-center rounded-xl text-white transition-all ${link.color}`}
            title={link.label}
          >
            <link.icon className="h-5 w-5" />
          </Link>
        ))}
      </div>
    </div>
  );
};

export default QuickLogBar;
