import { Link } from 'react-router-dom';
import { Moon, Apple, Dumbbell, Droplets, TrendingUp, Shield, Heart } from 'lucide-react';

const features = [
  {
    icon: Moon,
    title: 'Sleep Tracking',
    description: 'Log bedtime, wake time, quality, and factors affecting your rest. Get personalized insights to improve your sleep hygiene.',
    color: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400',
  },
  {
    icon: Apple,
    title: 'Nutrition Logging',
    description: 'Track meals, macros, and calories with ease. Understand your eating patterns and make informed dietary choices.',
    color: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
  },
  {
    icon: Dumbbell,
    title: 'Exercise Monitoring',
    description: 'Record workouts, track progress, and monitor your fitness journey. From cardio to strength training, we cover it all.',
    color: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
  },
];

const benefits = [
  { icon: TrendingUp, title: 'Data-Driven Insights', description: 'Beautiful charts and analytics to visualize your wellness trends over time.' },
  { icon: Shield, title: 'Personalized Goals', description: 'Set and track custom goals across all wellness pillars with intelligent progress tracking.' },
  { icon: Heart, title: 'Holistic Approach', description: 'Sleep, nutrition, hydration, and exercise combined for a complete picture of your health.' },
  { icon: Droplets, title: 'Hydration Tracking', description: 'Stay on top of your water intake with quick-log buttons and visual progress rings.' },
];

const LandingPage = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-secondary to-accent px-4 py-20 sm:py-32">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute left-1/4 top-1/4 h-64 w-64 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-white blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-4xl text-center">
          <h1 className="mb-6 text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
            Track Your Wellness Journey
          </h1>
          <p className="mx-auto mb-10 max-w-2xl text-lg text-white/80 sm:text-xl">
            Monitor sleep, nutrition, hydration, and exercise in one place.
            Get personalized insights and recommendations to live your healthiest life.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/register"
              className="rounded-xl bg-white px-8 py-3.5 text-lg font-semibold text-primary shadow-lg transition-all hover:bg-gray-100 hover:shadow-xl"
            >
              Get Started
            </Link>
            <Link
              to="/login"
              className="rounded-xl border-2 border-white/30 px-8 py-3.5 text-lg font-semibold text-white transition-all hover:border-white/60 hover:bg-white/10"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-800 dark:text-white">
              Everything You Need to Thrive
            </h2>
            <p className="mx-auto max-w-2xl text-gray-500 dark:text-gray-400">
              Comprehensive wellness tracking across the four pillars of health.
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl bg-white p-8 shadow-md transition-shadow hover:shadow-lg dark:bg-gray-800"
              >
                <div className={`mb-5 inline-flex rounded-xl p-3 ${feature.color}`}>
                  <feature.icon className="h-7 w-7" />
                </div>
                <h3 className="mb-3 text-xl font-semibold text-gray-800 dark:text-white">
                  {feature.title}
                </h3>
                <p className="leading-relaxed text-gray-500 dark:text-gray-400">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="bg-gray-50 px-4 py-20 dark:bg-gray-800/50">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-800 dark:text-white">
              Why WellTrack?
            </h2>
          </div>
          <div className="grid gap-8 sm:grid-cols-2">
            {benefits.map((benefit) => (
              <div key={benefit.title} className="flex gap-4">
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10">
                  <benefit.icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="mb-1 text-lg font-semibold text-gray-800 dark:text-white">
                    {benefit.title}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400">{benefit.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-3xl rounded-2xl bg-gradient-to-r from-primary to-accent p-12 text-center shadow-xl">
          <h2 className="mb-4 text-3xl font-bold text-white">
            Start Your Wellness Journey Today
          </h2>
          <p className="mb-8 text-lg text-white/80">
            Join thousands of users who have transformed their health with WellTrack.
          </p>
          <Link
            to="/register"
            className="inline-block rounded-xl bg-white px-8 py-3.5 text-lg font-semibold text-primary shadow-lg transition-all hover:bg-gray-100 hover:shadow-xl"
          >
            Create Free Account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white px-4 py-12 dark:border-gray-700 dark:bg-gray-900">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 sm:grid-cols-3">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent">
                  <span className="text-sm font-bold text-white">W</span>
                </div>
                <span className="text-lg font-bold text-primary dark:text-white">WellTrack</span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Your comprehensive wellness companion.
              </p>
            </div>
            <div>
              <h4 className="mb-3 font-semibold text-gray-800 dark:text-white">Product</h4>
              <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
                <li><Link to="/register" className="hover:text-primary">Get Started</Link></li>
                <li><a href="#" className="hover:text-primary">Features</a></li>
                <li><a href="#" className="hover:text-primary">Pricing</a></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 font-semibold text-gray-800 dark:text-white">Support</h4>
              <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
                <li><a href="#" className="hover:text-primary">Help Center</a></li>
                <li><a href="#" className="hover:text-primary">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-primary">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 border-t border-gray-200 pt-8 text-center text-sm text-gray-400 dark:border-gray-700">
            &copy; 2026 WellTrack. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
