import { Router, Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { successResponse, errorResponse } from "../utils/response";
import { generateRecommendations } from "../services/recommendationEngine";

const router = Router();

router.use(authMiddleware);

const updateStatusSchema = z.object({
  status: z.enum(["ACTED", "DISMISSED", "SNOOZED"]),
});

// GET /
router.get("/", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { date } = req.query;

    const queryDate = date ? new Date(date as string) : new Date();
    queryDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(queryDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const recommendations = await prisma.recommendation.findMany({
      where: {
        userId: req.userId,
        date: { gte: queryDate, lt: nextDay },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(successResponse(recommendations));
  } catch (error) {
    console.error("Get recommendations error:", error);
    res.status(500).json(errorResponse("Internal server error"));
  }
});

// PATCH /:id/status
router.patch(
  "/:id/status",
  validate(updateStatusSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const rec = await prisma.recommendation.findUnique({
        where: { id: req.params.id },
      });

      if (!rec || rec.userId !== req.userId) {
        res.status(404).json(errorResponse("Recommendation not found"));
        return;
      }

      const updated = await prisma.recommendation.update({
        where: { id: req.params.id },
        data: { status: req.body.status },
      });

      res.json(successResponse(updated));
    } catch (error) {
      console.error("Update recommendation status error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

// POST /generate
router.post(
  "/generate",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const recommendations = await generateRecommendations(req.userId!);

      res.json(
        successResponse({
          generated: recommendations.length,
          recommendations,
        })
      );
    } catch (error) {
      console.error("Generate recommendations error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

export default router;
