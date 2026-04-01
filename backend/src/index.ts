import express from "express";
import cors from "cors";
import cron from "node-cron";
import prisma from "./lib/prisma";
import { generateRecommendations } from "./services/recommendationEngine";

import authRoutes from "./routes/auth";
import profileRoutes from "./routes/profile";
import sleepRoutes from "./routes/sleep";
import nutritionRoutes from "./routes/nutrition";
import hydrationRoutes from "./routes/hydration";
import exerciseRoutes from "./routes/exercise";
import goalsRoutes from "./routes/goals";
import dashboardRoutes from "./routes/dashboard";
import recommendationsRoutes from "./routes/recommendations";

const app = express();
const PORT = parseInt(process.env.PORT || "3001", 10);

// Middleware
app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
  })
);
app.use(express.json());

// Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/profile", profileRoutes);
app.use("/api/v1/sleep", sleepRoutes);
app.use("/api/v1/nutrition", nutritionRoutes);
app.use("/api/v1/hydration", hydrationRoutes);
app.use("/api/v1/exercise", exerciseRoutes);
app.use("/api/v1/goals", goalsRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/recommendations", recommendationsRoutes);

// Health check
app.get("/api/v1/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Cron job: generate recommendations daily at 6:00 AM
cron.schedule("0 6 * * *", async () => {
  console.log("[CRON] Running daily recommendation generation...");
  try {
    const users = await prisma.user.findMany({ select: { id: true } });
    for (const user of users) {
      try {
        await generateRecommendations(user.id);
        console.log(`[CRON] Generated recommendations for user ${user.id}`);
      } catch (err) {
        console.error(
          `[CRON] Error generating recommendations for user ${user.id}:`,
          err
        );
      }
    }
    console.log("[CRON] Recommendation generation complete.");
  } catch (err) {
    console.error("[CRON] Error in recommendation cron job:", err);
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Wellness API server running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/v1/health`);
});

export default app;
