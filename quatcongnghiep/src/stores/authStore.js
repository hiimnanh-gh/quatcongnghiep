import { create } from 'zustand';

/**
 * Client-side authentication session metadata store.
 * Does NOT store passwords or production tokens in localStorage.
 */
export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isInitialized: false,
  role: null,
  permissions: [],
  sessionStartedAt: null,
  setSession: (user) =>
    set({
      user: user || null,
      isAuthenticated: Boolean(user),
      isInitialized: true,
      role: user?.role || null,
      permissions: Array.isArray(user?.permissions) ? user.permissions : [],
      sessionStartedAt: user ? new Date().toISOString() : null,
    }),
  clearSession: () =>
    set({
      user: null,
      isAuthenticated: false,
      isInitialized: true,
      role: null,
      permissions: [],
      sessionStartedAt: null,
    }),
  setInitialized: (value = true) => set({ isInitialized: Boolean(value) }),
}));
