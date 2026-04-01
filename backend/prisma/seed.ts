import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number, decimals = 1): number {
  const val = Math.random() * (max - min) + min;
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

async function main() {
  console.log("Seeding database...");

  // Clean existing data
  await prisma.recommendation.deleteMany();
  await prisma.habitStreak.deleteMany();
  await prisma.goal.deleteMany();
  await prisma.exerciseLog.deleteMany();
  await prisma.hydrationLog.deleteMany();
  await prisma.nutritionLog.deleteMany();
  await prisma.sleepLog.deleteMany();
  await prisma.user.deleteMany();

  // Create demo user
  const passwordHash = await bcrypt.hash("password123", 12);
  const user = await prisma.user.create({
    data: {
      email: "demo@wellness.app",
      passwordHash,
      name: "Demo User",
      age: 30,
      sex: "male",
      weightKg: 75,
      heightCm: 178,
      activityLevel: "MODERATELY_ACTIVE",
      primaryGoal: "Improve overall wellness",
    },
  });

  console.log(`Created user: ${user.email} (${user.id})`);

  // Generate 14 days of sleep data
  const sleepData = [];
  for (let i = 13; i >= 0; i--) {
    const date = daysAgo(i);
    const bedtimeHour = randomInt(22, 23);
    const bedtimeMin = randomInt(0, 59);
    const bedtime = new Date(date);
    bedtime.setHours(bedtimeHour, bedtimeMin, 0, 0);

    const durationMinutes = randomInt(360, 510);
    const wakeTime = new Date(bedtime.getTime() + durationMinutes * 60 * 1000);

    sleepData.push({
      userId: user.id,
      date,
      bedtime,
      wakeTime,
      durationMinutes,
      qualityScore: randomInt(5, 9),
      interruptions: randomInt(0, 3),
      morningEnergyScore: randomInt(4, 8),
      preScreenUse: Math.random() > 0.5,
      caffeineAfter2pm: Math.random() > 0.7,
      alcoholConsumed: Math.random() > 0.8,
      notes: i === 0 ? "Felt well rested today" : null,
    });
  }
  await prisma.sleepLog.createMany({ data: sleepData });
  console.log(`Created ${sleepData.length} sleep logs`);

  // Generate 14 days of nutrition data (3-4 meals per day)
  const mealTypes = ["BREAKFAST", "LUNCH", "DINNER", "SNACK"] as const;
  const mealNames: Record<string, string[]> = {
    BREAKFAST: [
      "Oatmeal with berries",
      "Eggs and toast",
      "Greek yogurt parfait",
      "Smoothie bowl",
    ],
    LUNCH: [
      "Chicken salad",
      "Turkey sandwich",
      "Rice bowl with vegetables",
      "Pasta with marinara",
    ],
    DINNER: [
      "Grilled salmon with rice",
      "Steak with sweet potato",
      "Chicken stir-fry",
      "Vegetable curry",
    ],
    SNACK: [
      "Protein bar",
      "Mixed nuts",
      "Apple with peanut butter",
      "Trail mix",
    ],
  };

  const nutritionData = [];
  for (let i = 13; i >= 0; i--) {
    const date = daysAgo(i);
    const mealsToday = Math.random() > 0.3 ? 4 : 3;
    const todayMeals =
      mealsToday === 4
        ? [...mealTypes]
        : (["BREAKFAST", "LUNCH", "DINNER"] as const);

    for (const mealType of todayMeals) {
      const foods = mealNames[mealType];
      const foodName = foods[randomInt(0, foods.length - 1)];

      const calories =
        mealType === "SNACK"
          ? randomFloat(150, 350)
          : randomFloat(400, 800);
      const proteinG =
        mealType === "SNACK"
          ? randomFloat(5, 20)
          : randomFloat(20, 45);
      const carbsG =
        mealType === "SNACK"
          ? randomFloat(15, 40)
          : randomFloat(30, 80);
      const fatG =
        mealType === "SNACK"
          ? randomFloat(5, 20)
          : randomFloat(10, 35);

      nutritionData.push({
        userId: user.id,
        date,
        mealType,
        foodName,
        calories,
        proteinG,
        carbsG,
        fatG,
        fiberG: randomFloat(2, 10),
      });
    }
  }
  await prisma.nutritionLog.createMany({ data: nutritionData });
  console.log(`Created ${nutritionData.length} nutrition logs`);

  // Generate 14 days of hydration data (3-6 entries per day)
  const fluidTypes = ["WATER", "TEA", "COFFEE", "JUICE"] as const;
  const hydrationData = [];
  for (let i = 13; i >= 0; i--) {
    const date = daysAgo(i);
    const entries = randomInt(3, 6);
    for (let j = 0; j < entries; j++) {
      hydrationData.push({
        userId: user.id,
        date,
        amountMl: randomFloat(200, 500, 0),
        fluidType: j === 0 ? "WATER" : fluidTypes[randomInt(0, 3)],
      });
    }
  }
  await prisma.hydrationLog.createMany({ data: hydrationData });
  console.log(`Created ${hydrationData.length} hydration logs`);

  // Generate 14 days of exercise data (4-5 days per week)
  const exerciseTypes = [
    "STRENGTH",
    "CARDIO",
    "HIIT",
    "YOGA",
    "WALKING",
  ] as const;
  const exerciseData = [];
  for (let i = 13; i >= 0; i--) {
    // Skip ~2-3 days per week (rest days)
    if (Math.random() < 0.3) continue;

    const date = daysAgo(i);
    const activityType =
      exerciseTypes[randomInt(0, exerciseTypes.length - 1)];

    exerciseData.push({
      userId: user.id,
      date,
      activityType,
      durationMinutes: randomInt(30, 75),
      rpe: randomInt(5, 9),
      caloriesBurned: randomFloat(200, 600, 0),
      distanceKm:
        activityType === "CARDIO" || activityType === "WALKING"
          ? randomFloat(2, 10)
          : null,
      notes:
        activityType === "STRENGTH" ? "Upper body focus" : null,
      setsData:
        activityType === "STRENGTH"
          ? [
              {
                exercise: "Bench Press",
                sets: 3,
                reps: 10,
                weightKg: 60,
              },
              {
                exercise: "Overhead Press",
                sets: 3,
                reps: 8,
                weightKg: 40,
              },
              {
                exercise: "Barbell Row",
                sets: 3,
                reps: 10,
                weightKg: 50,
              },
            ]
          : null,
    });
  }
  await prisma.exerciseLog.createMany({ data: exerciseData });
  console.log(`Created ${exerciseData.length} exercise logs`);

  // Create goals
  const goals = await Promise.all([
    prisma.goal.create({
      data: {
        userId: user.id,
        pillar: "SLEEP",
        metricKey: "durationMinutes",
        targetValue: 480,
        frequency: "DAILY",
      },
    }),
    prisma.goal.create({
      data: {
        userId: user.id,
        pillar: "HYDRATION",
        metricKey: "totalMl",
        targetValue: 2500,
        frequency: "DAILY",
      },
    }),
    prisma.goal.create({
      data: {
        userId: user.id,
        pillar: "EXERCISE",
        metricKey: "weeklyActiveMinutes",
        targetValue: 150,
        frequency: "WEEKLY",
      },
    }),
    prisma.goal.create({
      data: {
        userId: user.id,
        pillar: "NUTRITION",
        metricKey: "calories",
        targetValue: 2200,
        frequency: "DAILY",
      },
    }),
  ]);
  console.log(`Created ${goals.length} goals`);

  // Create habit streaks
  await Promise.all([
    prisma.habitStreak.create({
      data: {
        userId: user.id,
        pillar: "SLEEP",
        currentStreak: 14,
        longestStreak: 14,
        lastLogDate: daysAgo(0),
      },
    }),
    prisma.habitStreak.create({
      data: {
        userId: user.id,
        pillar: "NUTRITION",
        currentStreak: 14,
        longestStreak: 14,
        lastLogDate: daysAgo(0),
      },
    }),
    prisma.habitStreak.create({
      data: {
        userId: user.id,
        pillar: "HYDRATION",
        currentStreak: 14,
        longestStreak: 14,
        lastLogDate: daysAgo(0),
      },
    }),
    prisma.habitStreak.create({
      data: {
        userId: user.id,
        pillar: "EXERCISE",
        currentStreak: 5,
        longestStreak: 8,
        lastLogDate: daysAgo(0),
      },
    }),
  ]);
  console.log("Created habit streaks");

  // Create sample recommendations
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  await Promise.all([
    prisma.recommendation.create({
      data: {
        userId: user.id,
        pillar: "EXERCISE",
        message:
          "Great job staying active! Consider adding a yoga or stretching session for recovery.",
        rationale:
          "You have been exercising consistently but may benefit from active recovery.",
        triggerMetric: "weeklyActiveMinutes",
        triggerValue: 180,
        status: "PENDING",
        date: today,
      },
    }),
    prisma.recommendation.create({
      data: {
        userId: user.id,
        pillar: "HYDRATION",
        message:
          "Try to drink a glass of water first thing in the morning to kickstart hydration.",
        rationale:
          "Morning hydration can boost metabolism and energy levels.",
        triggerMetric: "hydrationGoalPct",
        triggerValue: 75,
        status: "ACTED",
        date: daysAgo(1),
      },
    }),
    prisma.recommendation.create({
      data: {
        userId: user.id,
        pillar: "SLEEP",
        message:
          "Your bedtime has been inconsistent. Try setting a fixed bedtime alarm.",
        rationale:
          "Bedtime consistency score was 55/100 over the past week.",
        triggerMetric: "consistencyScore",
        triggerValue: 55,
        status: "DISMISSED",
        date: daysAgo(2),
      },
    }),
  ]);
  console.log("Created sample recommendations");

  console.log("Seed complete!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
