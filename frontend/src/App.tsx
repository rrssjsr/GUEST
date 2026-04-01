import { Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import ProtectedRoute from './components/layout/ProtectedRoute';
import ErrorBoundary from './components/layout/ErrorBoundary';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import SleepLogPage from './pages/SleepLogPage';
import NutritionLogPage from './pages/NutritionLogPage';
import HydrationLogPage from './pages/HydrationLogPage';
import ExerciseLogPage from './pages/ExerciseLogPage';
import AnalyticsPage from './pages/AnalyticsPage';
import GoalsPage from './pages/GoalsPage';
import SettingsPage from './pages/SettingsPage';

function App() {
  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background dark:bg-gray-900">
        <Navbar />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute>
                <OnboardingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/log/sleep"
            element={
              <ProtectedRoute>
                <SleepLogPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/log/nutrition"
            element={
              <ProtectedRoute>
                <NutritionLogPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/log/hydration"
            element={
              <ProtectedRoute>
                <HydrationLogPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/log/exercise"
            element={
              <ProtectedRoute>
                <ExerciseLogPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute>
                <AnalyticsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/goals"
            element={
              <ProtectedRoute>
                <GoalsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </ErrorBoundary>
  );
}

export default App;
