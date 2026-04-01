import { User, SleepLog, NutritionLog, HydrationLog, ExerciseLog } from "@prisma/client";
import { calculateConsistencyScore, bedtimeToMinutes } from "./sleep";
import { calculateTDEE } from "./tdee";
import { calculateHydrationGoal } from "./hydration";

/**
 * Sleep score (0-100):
 * - avgDuration weight 40% (target 420 min = 7hrs)
 * - avgQuality weight 30% (scale 1-10 mapped to 0-100)
 * - consistencyScore weight 30%
 */
export function calculateSleepScore(sleepLogs: SleepLog[]): number {
  if (sleepLogs.length === 0) return 0;

  const avgDuration =
    sleepLogs.reduce((s, l) => s + l.durationMinutes, 0) / sleepLogs.length;
  const durationScore = Math.min(100, (avgDuration / 420) * 100);

  const avgQuality =
    sleepLogs.reduce((s, l) => s + l.qualityScore, 0) / sleepLogs.length;
  const qualityScore = (avgQuality / 10) * 100;

  const bedtimes = sleepLogs.map((l) => bedtimeToMinutes(new Date(l.bedtime)));
  const consistency = calculateConsistencyScore(bedtimes);

  return Math.round(
    durationScore * 0.4 + qualityScore * 0.3 + consistency * 0.3
  );
}

/**
 * Nutrition score (0-100):
 * - calorieAccuracy weight 40% (how close to TDEE)
 * - macroBalance weight 30% (protein 30%, carbs 40%, fat 30% target)
 * - mealConsistency weight 30% (having 3+ meals per day)
 */
export function calculateNutritionScore(
  nutritionLogs: NutritionLog[],
  user: User
): number {
  if (nutritionLogs.length === 0) return 0;

  const tdee =
    user.weightKg && user.heightCm && user.age && user.sex
      ? calculateTDEE(
          user.weightKg,
          user.heightCm,
          user.age,
          user.sex,
          user.activityLevel
        )
      : 2000;

  // Group by date
  const byDate = new Map<string, NutritionLog[]>();
  for (const log of nutritionLogs) {
    const dateKey = new Date(log.date).toISOString().split("T")[0];
    if (!byDate.has(dateKey)) byDate.set(dateKey, []);
    byDate.get(dateKey)!.push(log);
  }

  let totalCalorieAccuracy = 0;
  let totalMacroBalance = 0;
  let totalMealConsistency = 0;
  const days = byDate.size;

  for (const [, logs] of byDate) {
    const dayCalories = logs.reduce((s, l) => s + l.calories, 0);
    const calorieRatio = dayCalories / tdee;
    const calorieAcc = Math.max(0, 100 - Math.abs(1 - calorieRatio) * 100);
    totalCalorieAccuracy += calorieAcc;

    const totalProtein = logs.reduce((s, l) => s + l.proteinG, 0);
    const totalCarbs = logs.reduce((s, l) => s + l.carbsG, 0);
    const totalFat = logs.reduce((s, l) => s + l.fatG, 0);
    const totalMacroG = totalProtein + totalCarbs + totalFat;

    if (totalMacroG > 0) {
      const proteinPct = totalProtein / totalMacroG;
      const carbsPct = totalCarbs / totalMacroG;
      const fatPct = totalFat / totalMacroG;
      const macroDeviation =
        Math.abs(proteinPct - 0.3) +
        Math.abs(carbsPct - 0.4) +
        Math.abs(fatPct - 0.3);
      totalMacroBalance += Math.max(0, 100 - macroDeviation * 200);
    }

    const mealTypes = new Set(logs.map((l) => l.mealType));
    totalMealConsistency += Math.min(100, (mealTypes.size / 3) * 100);
  }

  const calorieScore = totalCalorieAccuracy / days;
  const macroScore = totalMacroBalance / days;
  const mealScore = totalMealConsistency / days;

  return Math.round(
    calorieScore * 0.4 + macroScore * 0.3 + mealScore * 0.3
  );
}

/**
 * Hydration score (0-100):
 * - hydrationGoalPct weight 70%
 * - consistency weight 30% (how many days hit >= 80% of goal)
 */
export function calculateHydrationScore(
  hydrationLogs: HydrationLog[],
  user: User
): number {
  if (hydrationLogs.length === 0) return 0;

  const goal = calculateHydrationGoal(
    user.weightKg || 70,
    user.activityLevel,
    false
  );

  // Group by date
  const byDate = new Map<string, number>();
  for (const log of hydrationLogs) {
    const dateKey = new Date(log.date).toISOString().split("T")[0];
    byDate.set(dateKey, (byDate.get(dateKey) || 0) + log.amountMl);
  }

  const days = byDate.size;
  let totalPct = 0;
  let consistentDays = 0;

  for (const [, totalMl] of byDate) {
    const pct = (totalMl / goal) * 100;
    totalPct += Math.min(100, pct);
    if (pct >= 80) consistentDays++;
  }

  const avgPctScore = totalPct / days;
  const consistencyScore = (consistentDays / days) * 100;

  return Math.round(avgPctScore * 0.7 + consistencyScore * 0.3);
}

/**
 * Exercise score (0-100):
 * - activeMinutesPct weight 50% (target 150min/week)
 * - frequency weight 30% (target 4+ sessions/week)
 * - restBalance weight 20% (having 1-2 rest days per week)
 */
export function calculateExerciseScore(exerciseLogs: ExerciseLog[]): number {
  if (exerciseLogs.length === 0) return 0;

  const totalMinutes = exerciseLogs.reduce(
    (s, l) => s + l.durationMinutes,
    0
  );
  const activeMinutesPct = Math.min(100, (totalMinutes / 150) * 100);

  const uniqueDays = new Set(
    exerciseLogs.map((l) => new Date(l.date).toISOString().split("T")[0])
  );
  const frequencyScore = Math.min(100, (uniqueDays.size / 4) * 100);

  const restDays = 7 - uniqueDays.size;
  let restBalanceScore: number;
  if (restDays >= 1 && restDays <= 3) {
    restBalanceScore = 100;
  } else if (restDays === 0) {
    restBalanceScore = 50;
  } else {
    restBalanceScore = Math.max(0, 100 - (restDays - 3) * 25);
  }

  return Math.round(
    activeMinutesPct * 0.5 + frequencyScore * 0.3 + restBalanceScore * 0.2
  );
}

export interface PillarScores {
  sleep: number;
  nutrition: number;
  hydration: number;
  exercise: number;
  overall: number;
}

export function calculateAllPillarScores(
  sleepLogs: SleepLog[],
  nutritionLogs: NutritionLog[],
  hydrationLogs: HydrationLog[],
  exerciseLogs: ExerciseLog[],
  user: User
): PillarScores {
  const sleep = calculateSleepScore(sleepLogs);
  const nutrition = calculateNutritionScore(nutritionLogs, user);
  const hydration = calculateHydrationScore(hydrationLogs, user);
  const exercise = calculateExerciseScore(exerciseLogs);
  const overall = Math.round((sleep + nutrition + hydration + exercise) / 4);

  return { sleep, nutrition, hydration, exercise, overall };
}
