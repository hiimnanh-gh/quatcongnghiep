import { useCallback } from 'react';
import { authService } from '@/features/auth/services/authService';
import { useAuthStore } from '@/stores/authStore';

/**
 * Access current authentication session state and session initialization helper.
 */
export function useSession() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const role = useAuthStore((state) => state.role);
  const permissions = useAuthStore((state) => state.permissions);
  const sessionStartedAt = useAuthStore((state) => state.sessionStartedAt);
  const setSession = useAuthStore((state) => state.setSession);
  const clearSession = useAuthStore((state) => state.clearSession);

  const initializeSession = useCallback(async () => {
    try {
      const profile = await authService.getCurrentProfile();
      if (profile) {
        setSession(profile);
      } else {
        clearSession();
      }
    } catch {
      clearSession();
    }
  }, [setSession, clearSession]);

  return {
    user,
    isAuthenticated,
    isInitialized,
    role,
    permissions,
    sessionStartedAt,
    initializeSession,
  };
}
