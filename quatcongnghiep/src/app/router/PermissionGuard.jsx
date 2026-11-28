import { Navigate, Outlet } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { usePermissions } from '@/features/auth/hooks/usePermissions';

/**
 * Route-level and component-level permission guard redirecting unauthorized access to /403.
 * @param {{ requiredPermission?: string|string[], children?: import('react').ReactNode }} props
 */
export function PermissionGuard({ requiredPermission, children }) {
  const { can } = usePermissions();

  if (!can(requiredPermission)) {
    return <Navigate to={ROUTE_PATHS.FORBIDDEN} replace />;
  }

  return children || <Outlet />;
}
