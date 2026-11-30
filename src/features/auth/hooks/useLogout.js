import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { authService } from '@/features/auth/services/authService';
import { useAuthStore } from '@/stores/authStore';

/**
 * Logout mutation hook clearing authStore, query cache, and redirecting to /login.
 */
export function useLogout() {
  const clearSession = useAuthStore((state) => state.clearSession);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      clearSession();
      queryClient.clear();
      navigate(ROUTE_PATHS.LOGIN, { replace: true });
    },
  });
}
