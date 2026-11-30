import { useMutation } from '@tanstack/react-query';
import { authService } from '@/features/auth/services/authService';
import { useAuthStore } from '@/stores/authStore';

/**
 * Login mutation hook delegating to authService and updating authStore.
 */
export function useLogin(options = {}) {
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: (credentials) => authService.login(credentials),
    onSuccess: (user, variables, context) => {
      setSession(user);
      options.onSuccess?.(user, variables, context);
    },
    onError: (error, variables, context) => {
      options.onError?.(error, variables, context);
    },
  });
}
