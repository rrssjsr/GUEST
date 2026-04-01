import { Pillar } from "@prisma/client";
import prisma from "../lib/prisma";
import { calculateConsistencyScore, bedtimeToMinutes } from "../utils/sleep";
import { calculateTDEE } from "../utils/tdee";
import { calculateHydrationGoal } from "../utils/hydration";

interface RecommendationInput {
  pillar: Pillar;
  message: string;
  rationale: string;
  triggerMetric: string;
  triggerValue: number;
}

export async function generateRecommendations(
  userId: string
): Promise<RecommendationInput[]> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return [];

  const today = new Date();
  today.setHours(23, 59, 59, 999);
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const fiveDaysAgo = new Date(today);
  fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);
  fiveDaysAgo.setHours(0, 0, 0, 0);

  const recommendations: RecommendationInput[] = [];

  // --- SLEEP RULES ---
  const sleepLogs = await prisma.sleepLog.findMany({
    where: { userId, date: { gte: sevenDaysAgo, lte: today } },
    orderBy: { date: "desc" },
  });

  if (sleepLogs.length >= 3) {
    // Rule: avgDuration < 360 min for 3+ days
    const shortSleepDays = sleepLogs.filter(
      (l) => l.durationMinutes < 360
    ).length;
    if (shortSleepDays >= 3) {
      const avgDuration =
        sleepLogs.reduce((s, l) => s + l.durationMinutes, 0) /
        sleepLogs.length;
      recommendations.push({
        pillar: "SLEEP",
        message:
          "Consider going to bed 30-60 minutes earlier. You've been getting less than 6 hours of sleep on multiple nights.",
        rationale: `You averaged ${Math.round(avgDuration)} minutes of sleep, with ${shortSleepDays} nights under 6 hours in the past week.`,
        triggerMetric: "avgDuration",
        triggerValue: avgDuration,
      });
    }

    // Rule: consistencyScore < 60
    const bedtimes = sleepLogs.map((l) =>
      bedtimeToMinutes(new Date(l.bedtime))
    );
    const consistency = calculateConsistencyScore(bedtimes);
    if (consistency < 60) {
      recommendations.push({
        pillar: "SLEEP",
        message:
          "Try to establish a fixed bedtime schedule. Your sleep timing varies significantly night to night.",
        rationale: `Your bedtime consistency score is ${consistency}/100. A more regular schedule can improve sleep quality.`,
        triggerMetric: "consistencyScore",
        triggerValue: consistency,
      });
    }

    // Rule: morningEnergyScore avg < 5
    const avgEnergy =
      sleepLogs.reduce((s, l) => s + l.morningEnergyScore, 0) /
      sleepLogs.length;
    if (avgEnergy < 5) {
      recommendations.push({
        pillar: "SLEEP",
        message:
          "Your morning energy has been low. Consider reviewing your sleep hygiene: keep the room cool, dark, and avoid screens before bed.",
        rationale: `Your average morning energy score is ${avgEnergy.toFixed(1)}/10 over the past week.`,
        triggerMetric: "morningEnergyScore",
        triggerValue: avgEnergy,
      });
    }
  }

  // Rule: caffeine after 2pm AND low quality
  const recentFiveSleep = await prisma.sleepLog.findMany({
    where: { userId, date: { gte: fiveDaysAgo, lte: today } },
    orderBy: { date: "desc" },
  });
  if (recentFiveSleep.length >= 3) {
    const caffeineDays = recentFiveSleep.filter(
      (l) => l.caffeineAfter2pm
    ).length;
    const avgQuality =
      recentFiveSleep.reduce((s, l) => s + l.qualityScore, 0) /
      recentFiveSleep.length;
    if (caffeineDays >= 3 && avgQuality < 6) {
      recommendations.push({
        pillar: "SLEEP",
        message:
          "You've been consuming caffeine after 2 PM frequently, which may be affecting your sleep quality. Try cutting off caffeine by early afternoon.",
        rationale: `Caffeine consumed after 2 PM on ${caffeineDays} of the last ${recentFiveSleep.length} days, with average sleep quality of ${avgQuality.toFixed(1)}/10.`,
        triggerMetric: "caffeineAfter2pm",
        triggerValue: caffeineDays,
      });
    }
  }

  // --- NUTRITION RULES ---
  const nutritionLogs = await prisma.nutritionLog.findMany({
    where: { userId, date: { gte: sevenDaysAgo, lte: today } },
  });

  if (
    nutritionLogs.length > 0 &&
    user.weightKg &&
    user.heightCm &&
    user.age &&
    user.sex
  ) {
    const tdee = calculateTDEE(
      user.weightKg,
      user.heightCm,
      user.age,
      user.sex,
      user.activityLevel
    );

    // Group by date
    const byDate = new Map<string, typeof nutritionLogs>();
    for (const log of nutritionLogs) {
      const key = new Date(log.date).toISOString().split("T")[0];
      if (!byDate.has(key)) byDate.set(key, []);
      byDate.get(key)!.push(log);
    }

    // Rule: calorieIntake < TDEE * 0.75 for 2+ days
    let underEatingDays = 0;
    let avgCalories = 0;
    for (const [, logs] of byDate) {
      const dayCalories = logs.reduce((s, l) => s + l.calories, 0);
      avgCalories += dayCalories;
      if (dayCalories < tdee * 0.75) underEatingDays++;
    }
    avgCalories = avgCalories / byDate.size;

    if (underEatingDays >= 2) {
      recommendations.push({
        pillar: "NUTRITION",
        message: `Your calorie intake has been below 75% of your estimated needs (${Math.round(tdee)} kcal) on ${underEatingDays} days. Ensure you're eating enough to fuel your body.`,
        rationale: `Average intake: ${Math.round(avgCalories)} kcal/day vs TDEE of ${Math.round(tdee)} kcal. Under-eating on ${underEatingDays} of ${byDate.size} days.`,
        triggerMetric: "calorieIntake",
        triggerValue: avgCalories,
      });
    }

    // Rule: proteinG < 0.8 * weightKg for 3+ days
    const proteinTarget = 0.8 * user.weightKg;
    let lowProteinDays = 0;
    for (const [, logs] of byDate) {
      const dayProtein = logs.reduce((s, l) => s + l.proteinG, 0);
      if (dayProtein < proteinTarget) lowProteinDays++;
    }
    if (lowProteinDays >= 3) {
      recommendations.push({
        pillar: "NUTRITION",
        message: `Your protein intake has been below the recommended ${Math.round(proteinTarget)}g on ${lowProteinDays} days. Consider adding more protein-rich foods.`,
        rationale: `Target: ${Math.round(proteinTarget)}g/day (0.8g per kg body weight). Deficit on ${lowProteinDays} of ${byDate.size} days.`,
        triggerMetric: "proteinG",
        triggerValue: proteinTarget,
      });
    }

    // Rule: skipped breakfast 3+ days
    let noBreakfastDays = 0;
    for (const [, logs] of byDate) {
      const hasBreakfast = logs.some((l) => l.mealType === "BREAKFAST");
      if (!hasBreakfast) noBreakfastDays++;
    }
    if (noBreakfastDays >= 3) {
      recommendations.push({
        pillar: "NUTRITION",
        message:
          "You've skipped breakfast on multiple days. A morning meal can help stabilize energy and metabolism throughout the day.",
        rationale: `Breakfast was missing on ${noBreakfastDays} of ${byDate.size} logged days.`,
        triggerMetric: "skippedBreakfast",
        triggerValue: noBreakfastDays,
      });
    }
  }

  // --- HYDRATION RULES ---
  const hydrationLogs = await prisma.hydrationLog.findMany({
    where: { userId, date: { gte: sevenDaysAgo, lte: today } },
  });

  if (hydrationLogs.length > 0) {
    const goal = calculateHydrationGoal(
      user.weightKg || 70,
      user.activityLevel,
      false
    );

    const byDate = new Map<string, number>();
    for (const log of hydrationLogs) {
      const key = new Date(log.date).toISOString().split("T")[0];
      byDate.set(key, (byDate.get(key) || 0) + log.amountMl);
    }

    let underHydratedDays = 0;
    let overHydratedDays = 0;
    for (const [, totalMl] of byDate) {
      const pct = (totalMl / goal) * 100;
      if (pct < 70) underHydratedDays++;
      if (pct > 120) overHydratedDays++;
    }

    // Rule: hydrationGoalPct < 70% for 2+ days
    if (underHydratedDays >= 2) {
      recommendations.push({
        pillar: "HYDRATION",
        message:
          "You've been under-hydrated on multiple days. Try setting interval reminders to drink water throughout the day.",
        rationale: `Hydration was below 70% of your ${Math.round(goal)}ml goal on ${underHydratedDays} of ${byDate.size} days.`,
        triggerMetric: "hydrationGoalPct",
        triggerValue: 70,
      });
    }

    // Rule: hydrationGoalPct > 120% consistently
    if (overHydratedDays >= Math.ceil(byDate.size * 0.7)) {
      recommendations.push({
        pillar: "HYDRATION",
        message:
          "Your fluid intake has been consistently above 120% of your goal. While staying hydrated is good, excessive water intake isn't necessary and can dilute electrolytes.",
        rationale: `Hydration exceeded 120% of goal on ${overHydratedDays} of ${byDate.size} days.`,
        triggerMetric: "hydrationGoalPct",
        triggerValue: 120,
      });
    }
  }

  // --- EXERCISE RULES ---
  const exerciseLogs = await prisma.exerciseLog.findMany({
    where: { userId, date: { gte: sevenDaysAgo, lte: today } },
    orderBy: { date: "asc" },
  });

  // Rule: weeklyActiveMinutes < 150
  const weeklyActiveMinutes = exerciseLogs.reduce(
    (s, l) => s + l.durationMinutes,
    0
  );
  if (weeklyActiveMinutes < 150) {
    recommendations.push({
      pillar: "EXERCISE",
      message: `You've logged ${weeklyActiveMinutes} minutes of activity this week, below the recommended 150 minutes. Try adding a walk or short workout.`,
      rationale: `WHO recommends at least 150 minutes of moderate activity per week. Current: ${weeklyActiveMinutes} minutes.`,
      triggerMetric: "weeklyActiveMinutes",
      triggerValue: weeklyActiveMinutes,
    });
  }

  // Rule: 4+ consecutive rest days
  const exerciseDates = new Set(
    exerciseLogs.map((l) => new Date(l.date).toISOString().split("T")[0])
  );
  let maxConsecutiveRest = 0;
  let currentRestStreak = 0;
  for (let i = 0; i < 7; i++) {
    const checkDate = new Date(sevenDaysAgo);
    checkDate.setDate(checkDate.getDate() + i);
    const key = checkDate.toISOString().split("T")[0];
    if (!exerciseDates.has(key)) {
      currentRestStreak++;
      maxConsecutiveRest = Math.max(maxConsecutiveRest, currentRestStreak);
    } else {
      currentRestStreak = 0;
    }
  }
  if (maxConsecutiveRest >= 4) {
    recommendations.push({
      pillar: "EXERCISE",
      message:
        "You've had 4 or more consecutive rest days. Even light activity like a 20-minute walk can help maintain your fitness and mood.",
      rationale: `${maxConsecutiveRest} consecutive days without logged exercise.`,
      triggerMetric: "consecutiveRestDays",
      triggerValue: maxConsecutiveRest,
    });
  }

  // Rule: RPE > 8 for 3+ consecutive sessions
  if (exerciseLogs.length >= 3) {
    let consecutiveHighRpe = 0;
    let maxConsecutiveHighRpe = 0;
    for (const log of exerciseLogs) {
      if (log.rpe && log.rpe > 8) {
        consecutiveHighRpe++;
        maxConsecutiveHighRpe = Math.max(
          maxConsecutiveHighRpe,
          consecutiveHighRpe
        );
      } else {
        consecutiveHighRpe = 0;
      }
    }
    if (maxConsecutiveHighRpe >= 3) {
      recommendations.push({
        pillar: "EXERCISE",
        message:
          "You've had 3+ consecutive high-intensity sessions (RPE > 8). Consider scheduling a recovery day or lower-intensity workout to prevent overtraining.",
        rationale: `${maxConsecutiveHighRpe} consecutive sessions with RPE above 8. Risk of overtraining and injury increases without adequate recovery.`,
        triggerMetric: "consecutiveHighRpe",
        triggerValue: maxConsecutiveHighRpe,
      });
    }
  }

  // Save recommendations to database
  const dateToday = new Date();
  dateToday.setHours(0, 0, 0, 0);

  for (const rec of recommendations) {
    // Check for duplicate recommendations on the same day
    const existing = await prisma.recommendation.findFirst({
      where: {
        userId,
        pillar: rec.pillar,
        triggerMetric: rec.triggerMetric,
        date: dateToday,
      },
    });

    if (!existing) {
      await prisma.recommendation.create({
        data: {
          userId,
          pillar: rec.pillar,
          message: rec.message,
          rationale: rec.rationale,
          triggerMetric: rec.triggerMetric,
          triggerValue: rec.triggerValue,
          date: dateToday,
        },
      });
    }
  }

  return recommendations;
}
