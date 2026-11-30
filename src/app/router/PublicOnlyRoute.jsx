import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { RouteLoading } from '@/app/router/RouteLoading';
import { useSession } from '@/features/auth/hooks/useSession';

/**
 * Guard for public-only routes (/login, /forgot-password) redirecting authenticated users.
 */
export function PublicOnlyRoute() {
  const { isAuthenticated, isInitialized } = useSession();
  const location = useLocation();

  if (!isInitialized) {
    return <RouteLoading />;
  }

  if (isAuthenticated) {
    const target = location.state?.from?.pathname;
    const safeTarget =
      target && target !== ROUTE_PATHS.LOGIN && target !== ROUTE_PATHS.FORGOT_PASSWORD
        ? target
        : ROUTE_PATHS.DASHBOARD;
    return <Navigate to={safeTarget} replace />;
  }

  return <Outlet />;
}
