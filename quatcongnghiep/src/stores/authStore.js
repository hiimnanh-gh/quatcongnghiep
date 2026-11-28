import { create } from 'zustand';

/**
 * Minimal client-side session metadata store (no credentials, no auth logic yet).
 */
export const useAuthStore = create((set) => ({
  isAuthenticated: false,
  userSummary: null,
  permissions: [],
  setSession: ({ userSummary, permissions = [] }) =>
    set({
      isAuthenticated: Boolean(userSummary),
      userSummary: userSummary || null,
      permissions,
    }),
  clearSession: () =>
    set({
      isAuthenticated: false,
      userSummary: null,
      permissions: [],
    }),
}));
