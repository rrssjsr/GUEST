# WellTrack — Wellness Tracking Application

A full-stack cloud-based wellness tracking web application with three core pillars: **Sleep**, **Nutrition & Hydration**, and **Exercise**.

## Tech Stack

| Layer        | Technology                              |
| ------------ | --------------------------------------- |
| Frontend     | React 18 + Vite + TypeScript + Tailwind |
| Backend      | Node.js + Express + TypeScript          |
| Database     | PostgreSQL 16 + Prisma ORM              |
| Auth         | JWT + bcrypt (email/password)           |
| Charts       | Recharts                                |
| State Mgmt   | Zustand                                 |
| Containers   | Docker + docker-compose                 |

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 16+ (or Docker)
- npm or yarn

### Quick Start with Docker

```bash
docker-compose up -d
```

This starts PostgreSQL, the backend (port 3001), and the frontend (port 5173).

### Manual Setup

#### 1. Database

Start a PostgreSQL instance and note the connection URL.

#### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your DATABASE_URL and JWT_SECRET
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

The backend runs on `http://localhost:3001`.

#### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

### Demo Account

After seeding the database:

- **Email:** demo@wellness.app
- **Password:** password123

## Environment Variables

### Backend (`backend/.env`)

| Variable              | Description                  | Default                                                              |
| --------------------- | ---------------------------- | -------------------------------------------------------------------- |
| `DATABASE_URL`        | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/wellness?schema=public` |
| `JWT_SECRET`          | Secret key for JWT signing   | (required)                                                           |
| `PORT`                | Server port                  | `3001`                                                               |
| `GOOGLE_CLIENT_ID`    | Google OAuth client ID       | (optional)                                                           |
| `GOOGLE_CLIENT_SECRET`| Google OAuth client secret   | (optional)                                                           |

## API Documentation

All endpoints use the prefix `/api/v1`. Responses follow the format:

```json
{ "success": true, "data": {}, "error": null }
```

### Auth

| Method | Endpoint             | Description       | Auth |
| ------ | -------------------- | ----------------- | ---- |
| POST   | `/auth/register`     | Create account    | No   |
| POST   | `/auth/login`        | Get JWT token     | No   |
| GET    | `/auth/me`           | Get current user  | Yes  |

### Profile

| Method | Endpoint    | Description    | Auth |
| ------ | ----------- | -------------- | ---- |
| GET    | `/profile`  | Get profile    | Yes  |
| PATCH  | `/profile`  | Update profile | Yes  |

### Sleep

| Method | Endpoint        | Description                    | Auth |
| ------ | --------------- | ------------------------------ | ---- |
| POST   | `/sleep`        | Create sleep log               | Yes  |
| GET    | `/sleep`        | List logs (startDate, endDate) | Yes  |
| GET    | `/sleep/stats`  | Aggregated sleep metrics       | Yes  |
| PATCH  | `/sleep/:id`    | Update a sleep log             | Yes  |
| DELETE | `/sleep/:id`    | Delete a sleep log             | Yes  |

### Nutrition

| Method | Endpoint            | Description           | Auth |
| ------ | ------------------- | --------------------- | ---- |
| POST   | `/nutrition`        | Create nutrition log  | Yes  |
| GET    | `/nutrition`        | Get meals by date     | Yes  |
| GET    | `/nutrition/stats`  | Aggregated nutrition  | Yes  |
| DELETE | `/nutrition/:id`    | Delete nutrition log  | Yes  |

### Hydration

| Method | Endpoint             | Description            | Auth |
| ------ | -------------------- | ---------------------- | ---- |
| POST   | `/hydration`         | Create hydration log   | Yes  |
| GET    | `/hydration/today`   | Today's total & goal % | Yes  |
| GET    | `/hydration/stats`   | Aggregated hydration   | Yes  |

### Exercise

| Method | Endpoint            | Description            | Auth |
| ------ | ------------------- | ---------------------- | ---- |
| POST   | `/exercise`         | Create exercise log    | Yes  |
| GET    | `/exercise`         | List logs by date range| Yes  |
| GET    | `/exercise/stats`   | Aggregated exercise    | Yes  |
| DELETE | `/exercise/:id`     | Delete exercise log    | Yes  |

### Goals

| Method | Endpoint       | Description   | Auth |
| ------ | -------------- | ------------- | ---- |
| POST   | `/goals`       | Create goal   | Yes  |
| GET    | `/goals`       | List goals    | Yes  |
| PATCH  | `/goals/:id`   | Update goal   | Yes  |
| DELETE | `/goals/:id`   | Delete goal   | Yes  |

### Dashboard

| Method | Endpoint             | Description          | Auth |
| ------ | -------------------- | -------------------- | ---- |
| GET    | `/dashboard/today`   | Today's summary      | Yes  |
| GET    | `/dashboard/weekly`  | 7-day trends         | Yes  |

### Recommendations

| Method | Endpoint                         | Description              | Auth |
| ------ | -------------------------------- | ------------------------ | ---- |
| GET    | `/recommendations`               | Today's recommendations  | Yes  |
| PATCH  | `/recommendations/:id/status`    | Update status            | Yes  |
| POST   | `/recommendations/generate`      | Trigger engine manually  | Yes  |

## Deployment

### Frontend — Vercel

1. Connect your GitHub repo to Vercel
2. Set root directory to `frontend`
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add environment variable `VITE_API_URL` pointing to your backend URL

### Backend — Railway / Render

1. Set root directory to `backend`
2. Build command: `npm run build && npx prisma migrate deploy`
3. Start command: `npm start`
4. Add all environment variables from the table above

### Database — Supabase

1. Create a new Supabase project
2. Copy the connection string from Settings → Database
3. Use it as `DATABASE_URL` in your backend environment

## Project Structure

```
├── docker-compose.yml
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── index.ts
│   │   ├── lib/prisma.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts
│   │   │   └── validate.ts
│   │   ├── routes/
│   │   │   ├── auth.ts
│   │   │   ├── profile.ts
│   │   │   ├── sleep.ts
│   │   │   ├── nutrition.ts
│   │   │   ├── hydration.ts
│   │   │   ├── exercise.ts
│   │   │   ├── goals.ts
│   │   │   ├── dashboard.ts
│   │   │   └── recommendations.ts
│   │   ├── services/
│   │   │   ├── streakService.ts
│   │   │   └── recommendationEngine.ts
│   │   └── utils/
│   │       ├── response.ts
│   │       ├── tdee.ts
│   │       ├── hydration.ts
│   │       ├── sleep.ts
│   │       └── pillarScore.ts
│   ├── Dockerfile
│   └── package.json
└── frontend/
    ├── src/
    │   ├── main.tsx
    │   ├── App.tsx
    │   ├── index.css
    │   ├── lib/
    │   │   ├── api.ts
    │   │   └── types.ts
    │   ├── stores/
    │   │   ├── authStore.ts
    │   │   ├── dashboardStore.ts
    │   │   └── themeStore.ts
    │   ├── components/
    │   │   ├── layout/
    │   │   │   ├── Navbar.tsx
    │   │   │   ├── ProtectedRoute.tsx
    │   │   │   └── ErrorBoundary.tsx
    │   │   ├── ui/
    │   │   │   └── LoadingSkeleton.tsx
    │   │   └── dashboard/
    │   │       ├── PillarCard.tsx
    │   │       ├── TrendChart.tsx
    │   │       ├── StreakBadge.tsx
    │   │       ├── RecommendationCard.tsx
    │   │       ├── QuickLogBar.tsx
    │   │       ├── HydrationRing.tsx
    │   │       ├── MacroDonut.tsx
    │   │       └── HabitGrid.tsx
    │   └── pages/
    │       ├── LandingPage.tsx
    │       ├── LoginPage.tsx
    │       ├── RegisterPage.tsx
    │       ├── OnboardingPage.tsx
    │       ├── DashboardPage.tsx
    │       ├── SleepLogPage.tsx
    │       ├── NutritionLogPage.tsx
    │       ├── HydrationLogPage.tsx
    │       ├── ExerciseLogPage.tsx
    │       ├── AnalyticsPage.tsx
    │       ├── GoalsPage.tsx
    │       └── SettingsPage.tsx
    ├── Dockerfile
    └── package.json
```

## License

MIT
