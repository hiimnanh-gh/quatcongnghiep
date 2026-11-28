import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { RouteLoading } from '@/app/router/RouteLoading';
import { useSession } from '@/features/auth/hooks/useSession';

/**
 * Route guard redirecting unauthenticated users to /login while preserving destination.
 */
export function ProtectedRoute() {
  const { isAuthenticated, isInitialized } = useSession();
  const location = useLocation();

  if (!isInitialized) {
    return <RouteLoading />;
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTE_PATHS.LOGIN} state={{ from: location }} replace />;
  }

  return <Outlet />;
}
