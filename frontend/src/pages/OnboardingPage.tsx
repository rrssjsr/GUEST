import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, ChevronLeft, Watch, Check } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import clsx from 'clsx';

const activityLevels = [
  { value: 'sedentary', label: 'Sedentary', desc: 'Little or no exercise' },
  { value: 'light', label: 'Lightly Active', desc: 'Light exercise 1-3 days/week' },
  { value: 'moderate', label: 'Moderately Active', desc: 'Moderate exercise 3-5 days/week' },
  { value: 'active', label: 'Active', desc: 'Hard exercise 6-7 days/week' },
  { value: 'very_active', label: 'Very Active', desc: 'Very hard exercise, physical job' },
];

const goals = [
  'Improve sleep quality',
  'Lose weight',
  'Build muscle',
  'Eat healthier',
  'Stay hydrated',
  'Increase fitness',
  'Reduce stress',
  'General wellness',
];

const OnboardingPage = () => {
  const navigate = useNavigate();
  const { updateProfile, loading } = useAuthStore();
  const [step, setStep] = useState(1);

  const [age, setAge] = useState('');
  const [sex, setSex] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [primaryGoal, setPrimaryGoal] = useState('');
  const [activityLevel, setActivityLevel] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateStep1 = () => {
    const errs: Record<string, string> = {};
    if (!age || isNaN(Number(age)) || Number(age) < 13 || Number(age) > 120) errs.age = 'Please enter a valid age (13-120)';
    if (!sex) errs.sex = 'Please select your sex';
    if (!weightKg || isNaN(Number(weightKg)) || Number(weightKg) <= 0) errs.weightKg = 'Please enter a valid weight';
    if (!heightCm || isNaN(Number(heightCm)) || Number(heightCm) <= 0) errs.heightCm = 'Please enter a valid height';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs: Record<string, string> = {};
    if (!primaryGoal) errs.primaryGoal = 'Please select a goal';
    if (!activityLevel) errs.activityLevel = 'Please select your activity level';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) setStep(2);
    else if (step === 2 && validateStep2()) setStep(3);
  };

  const handleFinish = async () => {
    try {
      await updateProfile({
        age: Number(age),
        sex: sex as 'male' | 'female' | 'other',
        weightKg: Number(weightKg),
        heightCm: Number(heightCm),
        primaryGoal,
        activityLevel: activityLevel as any,
        onboardingComplete: true,
      });
      navigate('/dashboard');
    } catch {
      // error handled by store
    }
  };

  const handleSkip = async () => {
    try {
      await updateProfile({ onboardingComplete: true });
      navigate('/dashboard');
    } catch {
      navigate('/dashboard');
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="mb-2 flex justify-between text-sm font-medium text-gray-500 dark:text-gray-400">
            <span>Step {step} of 3</span>
            <span>{Math.round((step / 3) * 100)}% complete</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-lg dark:bg-gray-800">
          {/* Step 1: Personal Info */}
          {step === 1 && (
            <div>
              <h2 className="mb-2 text-2xl font-bold text-gray-800 dark:text-white">Tell us about yourself</h2>
              <p className="mb-6 text-gray-500 dark:text-gray-400">This helps us personalize your experience.</p>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Age</label>
                    <input
                      type="number"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="input-field"
                      placeholder="25"
                    />
                    {errors.age && <p className="mt-1 text-xs text-red-500">{errors.age}</p>}
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Sex</label>
                    <select
                      value={sex}
                      onChange={(e) => setSex(e.target.value)}
                      className="input-field"
                    >
                      <option value="">Select</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                    {errors.sex && <p className="mt-1 text-xs text-red-500">{errors.sex}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Weight (kg)</label>
                    <input
                      type="number"
                      value={weightKg}
                      onChange={(e) => setWeightKg(e.target.value)}
                      className="input-field"
                      placeholder="70"
                    />
                    {errors.weightKg && <p className="mt-1 text-xs text-red-500">{errors.weightKg}</p>}
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Height (cm)</label>
                    <input
                      type="number"
                      value={heightCm}
                      onChange={(e) => setHeightCm(e.target.value)}
                      className="input-field"
                      placeholder="175"
                    />
                    {errors.heightCm && <p className="mt-1 text-xs text-red-500">{errors.heightCm}</p>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Goals */}
          {step === 2 && (
            <div>
              <h2 className="mb-2 text-2xl font-bold text-gray-800 dark:text-white">Set your goals</h2>
              <p className="mb-6 text-gray-500 dark:text-gray-400">What would you like to focus on?</p>

              <div className="mb-6">
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Primary Goal</label>
                <div className="grid grid-cols-2 gap-2">
                  {goals.map((goal) => (
                    <button
                      key={goal}
                      onClick={() => setPrimaryGoal(goal)}
                      className={clsx(
                        'rounded-lg border-2 px-3 py-2.5 text-left text-sm font-medium transition-all',
                        primaryGoal === goal
                          ? 'border-primary bg-primary/5 text-primary dark:border-primary dark:text-primary'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300 dark:border-gray-600 dark:text-gray-300 dark:hover:border-gray-500'
                      )}
                    >
                      {primaryGoal === goal && <Check className="mr-1 inline h-3.5 w-3.5" />}
                      {goal}
                    </button>
                  ))}
                </div>
                {errors.primaryGoal && <p className="mt-1 text-xs text-red-500">{errors.primaryGoal}</p>}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Activity Level</label>
                <div className="space-y-2">
                  {activityLevels.map((level) => (
                    <button
                      key={level.value}
                      onClick={() => setActivityLevel(level.value)}
                      className={clsx(
                        'w-full rounded-lg border-2 px-4 py-3 text-left transition-all',
                        activityLevel === level.value
                          ? 'border-primary bg-primary/5 dark:border-primary'
                          : 'border-gray-200 hover:border-gray-300 dark:border-gray-600 dark:hover:border-gray-500'
                      )}
                    >
                      <div className="text-sm font-medium text-gray-800 dark:text-white">{level.label}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{level.desc}</div>
                    </button>
                  ))}
                </div>
                {errors.activityLevel && <p className="mt-1 text-xs text-red-500">{errors.activityLevel}</p>}
              </div>
            </div>
          )}

          {/* Step 3: Wearable */}
          {step === 3 && (
            <div className="text-center">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
                <Watch className="h-10 w-10 text-primary" />
              </div>
              <h2 className="mb-2 text-2xl font-bold text-gray-800 dark:text-white">Connect a Wearable</h2>
              <p className="mb-8 text-gray-500 dark:text-gray-400">
                Connect your fitness tracker or smartwatch to automatically sync your health data.
                This feature is coming soon.
              </p>

              <div className="space-y-3">
                <button
                  onClick={handleFinish}
                  disabled={loading}
                  className="btn-primary w-full disabled:opacity-50"
                >
                  {loading ? (
                    <div className="mx-auto h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    'Skip for Now & Get Started'
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Navigation buttons */}
          {step < 3 && (
            <div className="mt-8 flex justify-between">
              {step > 1 ? (
                <button
                  onClick={() => { setStep(step - 1); setErrors({}); }}
                  className="flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </button>
              ) : (
                <button
                  onClick={handleSkip}
                  className="text-sm font-medium text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  Skip onboarding
                </button>
              )}
              <button onClick={handleNext} className="btn-primary flex items-center gap-1">
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
