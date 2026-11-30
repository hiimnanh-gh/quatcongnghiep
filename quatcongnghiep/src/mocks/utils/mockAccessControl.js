import { hasPermission } from '@/features/auth/utils/permissionUtils';
import { AppApiError } from '@/services/api/apiError';
import { useAuthStore } from '@/stores/authStore';

/**
 * Resolve the active actor from authStore or an explicit service option.
 * @param {{ actor?: object }} [options]
 * @returns {object|null}
 */
export function resolveMockActor(options = {}) {
  if (options?.actor) return options.actor;
  return useAuthStore.getState().user || null;
}

/**
 * Enforce permission when an active user session or explicit actor is present.
 * @param {string|string[]} requiredPermission
 * @param {{ actor?: object }} [options]
 */
export function requireMockPermission(requiredPermission, options = {}) {
  const actor = resolveMockActor(options);
  if (!actor) return null;

  const actorPermissions = Array.isArray(actor.permissions)
    ? actor.permissions
    : useAuthStore.getState().permissions;

  if (!hasPermission(actorPermissions, requiredPermission)) {
    throw new AppApiError({
      code: 'FORBIDDEN',
      message: 'Bạn không có quyền thực hiện thao tác này.',
      status: 403,
    });
  }
  return actor;
}

/**
 * Append a non-sensitive audit log entry to the mock repository.
 * @param {object} repo
 * @param {object} entry
 */
export function appendMockAuditLog(repo, entry, options = {}) {
  const actor = resolveMockActor(options);
  const nextIndex = (repo.auditLogs?.length || 0) + 1;
  const logEntry = {
    id: `LOG-${String(nextIndex).padStart(3, '0')}`,
    actorId: entry.actorId || actor?.id || 'USR-001',
    actorName: entry.actorName || actor?.fullName || 'Hệ thống mô phỏng',
    action: entry.action,
    targetType: entry.targetType,
    targetId: entry.targetId,
    barnId: entry.barnId ?? null,
    summary: entry.summary,
    result: entry.result || 'success',
    beforeValue: entry.beforeValue ?? null,
    afterValue: entry.afterValue ?? null,
    relatedCommandId: null,
    relatedAlertId: null,
    isSimulatedRecord: true,
    timestamp: new Date().toISOString(),
  };

  repo.auditLogs.unshift(logEntry);
  return logEntry;
}
