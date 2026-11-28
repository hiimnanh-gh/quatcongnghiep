import { create } from 'zustand';

/**
 * Client-side UI store for theme preferences.
 */
export const useUiStore = create((set) => ({
  theme: 'light',
  toggleTheme: () =>
    set((state) => ({
      theme: state.theme === 'dark' ? 'light' : 'dark',
    })),
  setTheme: (theme) => set({ theme }),
}));
