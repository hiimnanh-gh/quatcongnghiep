import { useCallback } from 'react';
import { hasPermission } from '@/features/auth/utils/permissionUtils';
import { useAuthStore } from '@/stores/authStore';

/**
 * Permission checking hook for route-level and component-level authorization.
 */
export function usePermissions() {
  const role = useAuthStore((state) => state.role);
  const permissions = useAuthStore((state) => state.permissions);

  const can = useCallback(
    (requiredPermission) => hasPermission(permissions, requiredPermission),
    [permissions]
  );

  return {
    role,
    permissions,
    can,
  };
}
