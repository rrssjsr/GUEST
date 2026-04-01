import { Router, Response } from "express";
import prisma from "../lib/prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import { successResponse, errorResponse } from "../utils/response";
import { calculateAllPillarScores } from "../utils/pillarScore";

const router = Router();

router.use(authMiddleware);

// GET /today
router.get(
  "/today",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.userId },
      });

      if (!user) {
        res.status(404).json(errorResponse("User not found"));
        return;
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const sevenDaysAgo = new Date(today);
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      // Fetch today's data and recent data for scores
      const [
        sleepLastNight,
        nutritionToday,
        hydrationToday,
        exerciseToday,
        streaks,
        sleepRecent,
        nutritionRecent,
        hydrationRecent,
        exerciseRecent,
      ] = await Promise.all([
        prisma.sleepLog.findFirst({
          where: { userId: req.userId, date: { gte: today, lt: tomorrow } },
          orderBy: { createdAt: "desc" },
        }),
        prisma.nutritionLog.findMany({
          where: { userId: req.userId, date: { gte: today, lt: tomorrow } },
        }),
        prisma.hydrationLog.findMany({
          where: { userId: req.userId, date: { gte: today, lt: tomorrow } },
        }),
        prisma.exerciseLog.findMany({
          where: { userId: req.userId, date: { gte: today, lt: tomorrow } },
        }),
        prisma.habitStreak.findMany({
          where: { userId: req.userId },
        }),
        prisma.sleepLog.findMany({
          where: { userId: req.userId, date: { gte: sevenDaysAgo } },
        }),
        prisma.nutritionLog.findMany({
          where: { userId: req.userId, date: { gte: sevenDaysAgo } },
        }),
        prisma.hydrationLog.findMany({
          where: { userId: req.userId, date: { gte: sevenDaysAgo } },
        }),
        prisma.exerciseLog.findMany({
          where: { userId: req.userId, date: { gte: sevenDaysAgo } },
        }),
      ]);

      const pillarScores = calculateAllPillarScores(
        sleepRecent,
        nutritionRecent,
        hydrationRecent,
        exerciseRecent,
        user
      );

      const caloriesToday = nutritionToday.reduce(
        (s, l) => s + l.calories,
        0
      );
      const hydrationTotalMl = hydrationToday.reduce(
        (s, l) => s + l.amountMl,
        0
      );
      const exerciseMinutesToday = exerciseToday.reduce(
        (s, l) => s + l.durationMinutes,
        0
      );

      const streakMap: Record<string, { current: number; longest: number }> =
        {};
      for (const s of streaks) {
        streakMap[s.pillar] = {
          current: s.currentStreak,
          longest: s.longestStreak,
        };
      }

      res.json(
        successResponse({
          sleep: sleepLastNight
            ? {
                durationMinutes: sleepLastNight.durationMinutes,
                qualityScore: sleepLastNight.qualityScore,
                morningEnergyScore: sleepLastNight.morningEnergyScore,
              }
            : null,
          nutrition: {
            totalCalories: Math.round(caloriesToday),
            mealsLogged: nutritionToday.length,
          },
          hydration: {
            totalMl: Math.round(hydrationTotalMl),
            logsCount: hydrationToday.length,
          },
          exercise: {
            totalMinutes: exerciseMinutesToday,
            sessionsCount: exerciseToday.length,
          },
          streaks: streakMap,
          pillarScores,
        })
      );
    } catch (error) {
      console.error("Get dashboard today error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

// GET /weekly
router.get(
  "/weekly",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.userId },
      });

      if (!user) {
        res.status(404).json(errorResponse("User not found"));
        return;
      }

      const now = new Date();
      now.setHours(23, 59, 59, 999);
      const sevenDaysAgo = new Date(now);
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      sevenDaysAgo.setHours(0, 0, 0, 0);

      const [sleepLogs, nutritionLogs, hydrationLogs, exerciseLogs] =
        await Promise.all([
          prisma.sleepLog.findMany({
            where: { userId: req.userId, date: { gte: sevenDaysAgo } },
            orderBy: { date: "asc" },
          }),
          prisma.nutritionLog.findMany({
            where: { userId: req.userId, date: { gte: sevenDaysAgo } },
            orderBy: { date: "asc" },
          }),
          prisma.hydrationLog.findMany({
            where: { userId: req.userId, date: { gte: sevenDaysAgo } },
            orderBy: { date: "asc" },
          }),
          prisma.exerciseLog.findMany({
            where: { userId: req.userId, date: { gte: sevenDaysAgo } },
            orderBy: { date: "asc" },
          }),
        ]);

      // Build daily trend for 7 days
      const trend: Array<{
        date: string;
        sleep: { durationMinutes: number; qualityScore: number } | null;
        nutrition: { calories: number; proteinG: number };
        hydration: { totalMl: number };
        exercise: { totalMinutes: number; sessions: number };
      }> = [];

      for (let i = 0; i < 7; i++) {
        const day = new Date(sevenDaysAgo);
        day.setDate(day.getDate() + i);
        const dateKey = day.toISOString().split("T")[0];

        const daySleep = sleepLogs.find(
          (l) => new Date(l.date).toISOString().split("T")[0] === dateKey
        );
        const dayNutrition = nutritionLogs.filter(
          (l) => new Date(l.date).toISOString().split("T")[0] === dateKey
        );
        const dayHydration = hydrationLogs.filter(
          (l) => new Date(l.date).toISOString().split("T")[0] === dateKey
        );
        const dayExercise = exerciseLogs.filter(
          (l) => new Date(l.date).toISOString().split("T")[0] === dateKey
        );

        trend.push({
          date: dateKey,
          sleep: daySleep
            ? {
                durationMinutes: daySleep.durationMinutes,
                qualityScore: daySleep.qualityScore,
              }
            : null,
          nutrition: {
            calories: Math.round(
              dayNutrition.reduce((s, l) => s + l.calories, 0)
            ),
            proteinG: Math.round(
              dayNutrition.reduce((s, l) => s + l.proteinG, 0)
            ),
          },
          hydration: {
            totalMl: Math.round(
              dayHydration.reduce((s, l) => s + l.amountMl, 0)
            ),
          },
          exercise: {
            totalMinutes: dayExercise.reduce(
              (s, l) => s + l.durationMinutes,
              0
            ),
            sessions: dayExercise.length,
          },
        });
      }

      res.json(successResponse({ trend }));
    } catch (error) {
      console.error("Get dashboard weekly error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

export default router;
