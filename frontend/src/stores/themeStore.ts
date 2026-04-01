import { create } from 'zustand';

interface ThemeState {
  darkMode: boolean;
  toggle: () => void;
}

const storedDarkMode = localStorage.getItem('darkMode') === 'true';
if (storedDarkMode) {
  document.documentElement.classList.add('dark');
}

export const useThemeStore = create<ThemeState>((set) => ({
  darkMode: storedDarkMode,
  toggle: () => {
    set((state) => {
      const next = !state.darkMode;
      localStorage.setItem('darkMode', String(next));
      if (next) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return { darkMode: next };
    });
  },
}));
