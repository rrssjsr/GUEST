export interface User {
  id: string;
  email: string;
  name: string;
  age?: number;
  sex?: 'male' | 'female' | 'other';
  weightKg?: number;
  heightCm?: number;
  activityLevel?: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  primaryGoal?: string;
  onboardingComplete?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SleepLog {
  id: string;
  userId: string;
  date: string;
  bedtime: string;
  wakeTime: string;
  durationMinutes: number;
  qualityScore: number;
  morningEnergy: number;
  interruptions: number;
  screenBeforeBed: boolean;
  caffeineAfter2pm: boolean;
  alcoholConsumed: boolean;
  notes?: string;
  createdAt: string;
}

export interface NutritionLog {
  id: string;
  userId: string;
  date: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  foodName: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  portionSize?: number;
  portionUnit?: string;
  createdAt: string;
}

export interface HydrationLog {
  id: string;
  userId: string;
  date: string;
  amountMl: number;
  fluidType: 'water' | 'tea' | 'coffee' | 'juice' | 'other';
  createdAt: string;
}

export interface ExerciseLog {
  id: string;
  userId: string;
  date: string;
  activityType: string;
  durationMinutes: number;
  rpe: number;
  caloriesBurned?: number;
  distanceKm?: number;
  sets?: ExerciseSet[];
  notes?: string;
  createdAt: string;
}

export interface ExerciseSet {
  exerciseName: string;
  sets: number;
  reps: number;
  weightKg: number;
}

export interface Goal {
  id: string;
  userId: string;
  pillar: 'sleep' | 'nutrition' | 'hydration' | 'exercise';
  metric: string;
  targetValue: number;
  currentValue: number;
  frequency: 'daily' | 'weekly' | 'monthly';
  deadline?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Recommendation {
  id: string;
  userId: string;
  pillar: 'sleep' | 'nutrition' | 'hydration' | 'exercise';
  message: string;
  rationale: string;
  status: 'pending' | 'acted' | 'dismissed' | 'snoozed';
  createdAt: string;
}

export interface HabitStreak {
  pillar: 'sleep' | 'nutrition' | 'hydration' | 'exercise';
  currentStreak: number;
  longestStreak: number;
  lastLoggedDate: string;
}

export interface PillarScore {
  pillar: string;
  score: number;
  trend: 'up' | 'down' | 'stable';
  keyMetric: string;
  keyMetricValue: string;
}

export interface DayData {
  sleepDuration?: number;
  calories?: number;
  hydrationMl?: number;
  hydrationGoalMl?: number;
  exerciseMinutes?: number;
  pillarScores: PillarScore[];
  recommendations: Recommendation[];
  streaks: HabitStreak[];
}

export interface WeeklyData {
  dates: string[];
  sleep: { date: string; value: number }[];
  calories: { date: string; value: number }[];
  hydration: { date: string; value: number }[];
  exercise: { date: string; value: number }[];
}

export interface HabitGridEntry {
  date: string;
  logged: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}
