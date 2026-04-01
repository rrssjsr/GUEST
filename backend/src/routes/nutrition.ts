import { Router, Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { successResponse, errorResponse } from "../utils/response";
import { updateStreak } from "../services/streakService";

const router = Router();

router.use(authMiddleware);

const createNutritionSchema = z.object({
  date: z.string().transform((s) => new Date(s)),
  mealType: z.enum(["BREAKFAST", "LUNCH", "DINNER", "SNACK"]),
  foodName: z.string().min(1),
  calories: z.number().nonnegative(),
  proteinG: z.number().nonnegative().default(0),
  carbsG: z.number().nonnegative().default(0),
  fatG: z.number().nonnegative().default(0),
  fiberG: z.number().nonnegative().default(0),
  portionSize: z.number().positive().optional(),
  portionUnit: z.string().optional(),
});

// POST /
router.post(
  "/",
  validate(createNutritionSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const log = await prisma.nutritionLog.create({
        data: {
          userId: req.userId!,
          ...req.body,
        },
      });

      await updateStreak(req.userId!, "NUTRITION");

      res.status(201).json(successResponse(log));
    } catch (error) {
      console.error("Create nutrition log error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

// GET /
router.get("/", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { date } = req.query;

    const where: any = { userId: req.userId };
    if (date) {
      const queryDate = new Date(date as string);
      const nextDay = new Date(queryDate);
      nextDay.setDate(nextDay.getDate() + 1);
      where.date = { gte: queryDate, lt: nextDay };
    }

    const logs = await prisma.nutritionLog.findMany({
      where,
      orderBy: { timestamp: "asc" },
    });

    // Group by meal type
    const grouped: Record<string, typeof logs> = {};
    for (const log of logs) {
      if (!grouped[log.mealType]) grouped[log.mealType] = [];
      grouped[log.mealType].push(log);
    }

    const totals = {
      calories: logs.reduce((s, l) => s + l.calories, 0),
      proteinG: logs.reduce((s, l) => s + l.proteinG, 0),
      carbsG: logs.reduce((s, l) => s + l.carbsG, 0),
      fatG: logs.reduce((s, l) => s + l.fatG, 0),
      fiberG: logs.reduce((s, l) => s + l.fiberG, 0),
    };

    res.json(successResponse({ meals: grouped, totals, logs }));
  } catch (error) {
    console.error("Get nutrition logs error:", error);
    res.status(500).json(errorResponse("Internal server error"));
  }
});

// GET /stats
router.get(
  "/stats",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { startDate, endDate } = req.query;

      const now = new Date();
      const start = startDate
        ? new Date(startDate as string)
        : new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
      const end = endDate ? new Date(endDate as string) : now;

      const logs = await prisma.nutritionLog.findMany({
        where: {
          userId: req.userId,
          date: { gte: start, lte: end },
        },
        orderBy: { date: "asc" },
      });

      if (logs.length === 0) {
        res.json(
          successResponse({
            avgCalories: 0,
            macroSplit: { proteinPct: 0, carbsPct: 0, fatPct: 0 },
            mealTimingConsistency: 0,
            dailyBreakdown: [],
          })
        );
        return;
      }

      // Group by date
      const byDate = new Map<string, typeof logs>();
      for (const log of logs) {
        const key = new Date(log.date).toISOString().split("T")[0];
        if (!byDate.has(key)) byDate.set(key, []);
        byDate.get(key)!.push(log);
      }

      let totalCalories = 0;
      let totalProtein = 0;
      let totalCarbs = 0;
      let totalFat = 0;
      let daysWithThreeMeals = 0;
      const dailyBreakdown: Array<{
        date: string;
        calories: number;
        proteinG: number;
        carbsG: number;
        fatG: number;
      }> = [];

      for (const [dateKey, dayLogs] of byDate) {
        const dayCal = dayLogs.reduce((s, l) => s + l.calories, 0);
        const dayPro = dayLogs.reduce((s, l) => s + l.proteinG, 0);
        const dayCarb = dayLogs.reduce((s, l) => s + l.carbsG, 0);
        const dayFat = dayLogs.reduce((s, l) => s + l.fatG, 0);

        totalCalories += dayCal;
        totalProtein += dayPro;
        totalCarbs += dayCarb;
        totalFat += dayFat;

        const mealTypes = new Set(dayLogs.map((l) => l.mealType));
        if (mealTypes.size >= 3) daysWithThreeMeals++;

        dailyBreakdown.push({
          date: dateKey,
          calories: Math.round(dayCal),
          proteinG: Math.round(dayPro),
          carbsG: Math.round(dayCarb),
          fatG: Math.round(dayFat),
        });
      }

      const days = byDate.size;
      const avgCalories = Math.round(totalCalories / days);

      const totalMacroG = totalProtein + totalCarbs + totalFat;
      const macroSplit =
        totalMacroG > 0
          ? {
              proteinPct: Math.round((totalProtein / totalMacroG) * 100),
              carbsPct: Math.round((totalCarbs / totalMacroG) * 100),
              fatPct: Math.round((totalFat / totalMacroG) * 100),
            }
          : { proteinPct: 0, carbsPct: 0, fatPct: 0 };

      const mealTimingConsistency = Math.round(
        (daysWithThreeMeals / days) * 100
      );

      res.json(
        successResponse({
          avgCalories,
          macroSplit,
          mealTimingConsistency,
          dailyBreakdown,
        })
      );
    } catch (error) {
      console.error("Get nutrition stats error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

// DELETE /:id
router.delete(
  "/:id",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const log = await prisma.nutritionLog.findUnique({
        where: { id: req.params.id },
      });

      if (!log || log.userId !== req.userId) {
        res.status(404).json(errorResponse("Nutrition log not found"));
        return;
      }

      await prisma.nutritionLog.delete({ where: { id: req.params.id } });

      res.json(successResponse({ deleted: true }));
    } catch (error) {
      console.error("Delete nutrition log error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

export default router;
