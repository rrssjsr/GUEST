import { useState, useEffect } from 'react';
import { Settings, Save, Moon, Sun } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { useThemeStore } from '../stores/themeStore';

const activityLevels = [
  { value: 'sedentary', label: 'Sedentary' },
  { value: 'light', label: 'Lightly Active' },
  { value: 'moderate', label: 'Moderately Active' },
  { value: 'active', label: 'Active' },
  { value: 'very_active', label: 'Very Active' },
];

const SettingsPage = () => {
  const { user, updateProfile, loading, error, clearError } = useAuthStore();
  const { darkMode, toggle } = useThemeStore();

  const [name, setName] = useState(user?.name || '');
  const [age, setAge] = useState(user?.age?.toString() || '');
  const [weightKg, setWeightKg] = useState(user?.weightKg?.toString() || '');
  const [heightCm, setHeightCm] = useState(user?.heightCm?.toString() || '');
  const [activityLevel, setActivityLevel] = useState<string>(user?.activityLevel || 'moderate');
  const [success, setSuccess] = useState(false);

  const [emailNotifs, setEmailNotifs] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(true);
  const [weeklyReport, setWeeklyReport] = useState(true);
  const [reminderNotifs, setReminderNotifs] = useState(true);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setAge(user.age?.toString() || '');
      setWeightKg(user.weightKg?.toString() || '');
      setHeightCm(user.heightCm?.toString() || '');
      setActivityLevel(user.activityLevel || 'moderate');
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setSuccess(false);

    try {
      await updateProfile({
        name,
        age: age ? Number(age) : undefined,
        weightKg: weightKg ? Number(weightKg) : undefined,
        heightCm: heightCm ? Number(heightCm) : undefined,
        activityLevel: activityLevel as any,
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      // error handled by store
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-3">
        <div className="rounded-lg bg-primary/10 p-2.5 dark:bg-primary/20">
          <Settings className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Settings</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage your account and preferences</p>
        </div>
      </div>

      {/* Profile Section */}
      <div className="mb-6 rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-800 sm:p-8">
        <h2 className="mb-6 text-lg font-semibold text-gray-800 dark:text-white">Profile</h2>

        {success && (
          <div className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-600 dark:bg-green-900/20 dark:text-green-400">
            Profile updated successfully!
          </div>
        )}
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
              <input type="email" value={user?.email || ''} readOnly className="input-field cursor-not-allowed bg-gray-50 dark:bg-gray-700" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Age</label>
              <input type="number" value={age} onChange={(e) => setAge(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Weight (kg)</label>
              <input type="number" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Height (cm)</label>
              <input type="number" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} className="input-field" />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Activity Level</label>
            <select value={activityLevel} onChange={(e) => setActivityLevel(e.target.value)} className="input-field">
              {activityLevels.map((level) => (
                <option key={level.value} value={level.value}>{level.label}</option>
              ))}
            </select>
          </div>

          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 disabled:opacity-50">
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </button>
        </form>
      </div>

      {/* Theme Section */}
      <div className="mb-6 rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-800 sm:p-8">
        <h2 className="mb-6 text-lg font-semibold text-gray-800 dark:text-white">Appearance</h2>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {darkMode ? <Moon className="h-5 w-5 text-indigo-400" /> : <Sun className="h-5 w-5 text-yellow-500" />}
            <div>
              <p className="font-medium text-gray-800 dark:text-white">Dark Mode</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {darkMode ? 'Dark theme is active' : 'Light theme is active'}
              </p>
            </div>
          </div>
          <button
            onClick={toggle}
            className={`relative h-7 w-12 rounded-full transition-colors ${darkMode ? 'bg-primary' : 'bg-gray-300'}`}
          >
            <div
              className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow-md transition-transform ${darkMode ? 'translate-x-5' : 'translate-x-0.5'}`}
            />
          </button>
        </div>
      </div>

      {/* Notifications Section */}
      <div className="rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-800 sm:p-8">
        <h2 className="mb-6 text-lg font-semibold text-gray-800 dark:text-white">Notifications</h2>
        <div className="space-y-4">
          <label className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-800 dark:text-white">Email Notifications</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Receive wellness insights via email</p>
            </div>
            <input type="checkbox" checked={emailNotifs} onChange={(e) => setEmailNotifs(e.target.checked)} className="h-5 w-5 rounded text-primary accent-primary" />
          </label>
          <label className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-800 dark:text-white">Push Notifications</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Get reminders to log your data</p>
            </div>
            <input type="checkbox" checked={pushNotifs} onChange={(e) => setPushNotifs(e.target.checked)} className="h-5 w-5 rounded text-primary accent-primary" />
          </label>
          <label className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-800 dark:text-white">Weekly Report</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Receive a weekly wellness summary</p>
            </div>
            <input type="checkbox" checked={weeklyReport} onChange={(e) => setWeeklyReport(e.target.checked)} className="h-5 w-5 rounded text-primary accent-primary" />
          </label>
          <label className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-800 dark:text-white">Goal Reminders</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Reminders to complete daily goals</p>
            </div>
            <input type="checkbox" checked={reminderNotifs} onChange={(e) => setReminderNotifs(e.target.checked)} className="h-5 w-5 rounded text-primary accent-primary" />
          </label>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
