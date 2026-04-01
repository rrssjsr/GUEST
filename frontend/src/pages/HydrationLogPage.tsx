import { useState, useEffect } from 'react';
import { Droplets, Plus } from 'lucide-react';
import api from '../lib/api';
import type { HydrationLog } from '../lib/types';
import HydrationRing from '../components/dashboard/HydrationRing';
import { format } from 'date-fns';
import clsx from 'clsx';

const fluidTypes = ['water', 'tea', 'coffee', 'juice', 'other'] as const;
const quickAmounts = [250, 500, 750];

const HydrationLogPage = () => {
  const [fluidType, setFluidType] = useState<string>('water');
  const [customAmount, setCustomAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [todayLogs, setTodayLogs] = useState<HydrationLog[]>([]);
  const [goalMl] = useState(2500);

  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    fetchTodayLogs();
  }, []);

  const fetchTodayLogs = async () => {
    try {
      const res = await api.get(`/hydration?date=${today}`);
      setTodayLogs(res.data.data || []);
    } catch {
      // silently fail
    }
  };

  const logHydration = async (amountMl: number) => {
    setLoading(true);
    try {
      await api.post('/hydration', {
        date: today,
        amountMl,
        fluidType,
      });
      fetchTodayLogs();
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAdd = (amount: number) => {
    logHydration(amount);
  };

  const handleCustomAdd = () => {
    const amount = Number(customAmount);
    if (amount > 0) {
      logHydration(amount);
      setCustomAmount('');
    }
  };

  const totalMl = todayLogs.reduce((sum, l) => sum + l.amountMl, 0);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-3">
        <div className="rounded-lg bg-blue-100 p-2.5 dark:bg-blue-900/30">
          <Droplets className="h-6 w-6 text-blue-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Hydration</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Stay hydrated throughout the day</p>
        </div>
      </div>

      {/* Hydration Ring */}
      <div className="mb-8 rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-800">
        <h3 className="mb-2 text-center text-lg font-semibold text-gray-800 dark:text-white">Today's Progress</h3>
        <HydrationRing currentMl={totalMl} goalMl={goalMl} />
      </div>

      {/* Quick Add */}
      <div className="mb-6 rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-800">
        <h3 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white">Quick Add</h3>

        {/* Fluid Type */}
        <div className="mb-4">
          <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Fluid Type</label>
          <div className="flex flex-wrap gap-2">
            {fluidTypes.map((type) => (
              <button
                key={type}
                onClick={() => setFluidType(type)}
                className={clsx(
                  'rounded-lg border-2 px-4 py-2 text-sm font-medium capitalize transition-all',
                  fluidType === type
                    ? 'border-blue-500 bg-blue-50 text-blue-600 dark:border-blue-400 dark:bg-blue-900/20 dark:text-blue-400'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300 dark:border-gray-600 dark:text-gray-300'
                )}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Amount Buttons */}
        <div className="mb-4 flex gap-3">
          {quickAmounts.map((amount) => (
            <button
              key={amount}
              onClick={() => handleQuickAdd(amount)}
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-blue-500 py-3 font-semibold text-white transition-all hover:bg-blue-600 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              {amount}ml
            </button>
          ))}
        </div>

        {/* Custom Amount */}
        <div className="flex gap-2">
          <input
            type="number"
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
            className="input-field flex-1"
            placeholder="Custom amount (ml)"
          />
          <button
            onClick={handleCustomAdd}
            disabled={loading || !customAmount}
            className="btn-secondary flex items-center gap-1 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
      </div>

      {/* Today's Log */}
      {todayLogs.length > 0 && (
        <div className="rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-800">
          <h3 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white">Today's Log</h3>
          <div className="space-y-2">
            {todayLogs.map((log) => (
              <div key={log.id} className="flex items-center justify-between rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50">
                <div className="flex items-center gap-3">
                  <Droplets className="h-4 w-4 text-blue-400" />
                  <div>
                    <p className="text-sm font-medium capitalize text-gray-800 dark:text-white">{log.fluidType}</p>
                    <p className="text-xs text-gray-400">
                      {format(new Date(log.createdAt), 'h:mm a')}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-blue-500">{log.amountMl}ml</span>
              </div>
            ))}
          </div>
          <div className="mt-4 border-t border-gray-200 pt-3 dark:border-gray-600">
            <div className="flex justify-between text-sm font-semibold">
              <span className="text-gray-600 dark:text-gray-300">Total</span>
              <span className="text-blue-500">{totalMl}ml</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HydrationLogPage;
