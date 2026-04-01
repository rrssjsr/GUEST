import { create } from 'zustand';
import api from '../lib/api';
import type { DayData, WeeklyData } from '../lib/types';

interface DashboardState {
  todayData: DayData | null;
  weeklyData: WeeklyData | null;
  loading: boolean;
  error: string | null;
  fetchToday: () => Promise<void>;
  fetchWeekly: () => Promise<void>;
}

const defaultTodayData: DayData = {
  sleepDuration: 0,
  calories: 0,
  hydrationMl: 0,
  hydrationGoalMl: 2500,
  exerciseMinutes: 0,
  pillarScores: [
    { pillar: 'Sleep', score: 0, trend: 'stable', keyMetric: 'Duration', keyMetricValue: '0h' },
    { pillar: 'Nutrition', score: 0, trend: 'stable', keyMetric: 'Calories', keyMetricValue: '0 kcal' },
    { pillar: 'Exercise', score: 0, trend: 'stable', keyMetric: 'Active Minutes', keyMetricValue: '0 min' },
  ],
  recommendations: [],
  streaks: [],
};

export const useDashboardStore = create<DashboardState>((set) => ({
  todayData: null,
  weeklyData: null,
  loading: false,
  error: null,

  fetchToday: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get('/dashboard/today');
      set({ todayData: res.data.data, loading: false });
    } catch {
      set({ todayData: defaultTodayData, loading: false });
    }
  },

  fetchWeekly: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get('/dashboard/weekly');
      set({ weeklyData: res.data.data, loading: false });
    } catch {
      set({
        weeklyData: {
          dates: [],
          sleep: [],
          calories: [],
          hydration: [],
          exercise: [],
        },
        loading: false,
      });
    }
  },
}));
