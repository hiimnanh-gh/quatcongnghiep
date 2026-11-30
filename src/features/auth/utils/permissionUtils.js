import { USER_ROLE } from '@/constants/userRole';

const ROLE_LABELS = Object.freeze({
  [USER_ROLE.ADMIN]: 'Quản trị viên',
  [USER_ROLE.OPERATOR]: 'Vận hành viên',
  [USER_ROLE.VIEWER]: 'Người giám sát',
});

/**
 * Check if a user permission list satisfies a single permission or array of permissions.
 * @param {string[]} userPermissions
 * @param {string|string[]|undefined} required
 * @returns {boolean}
 */
export function hasPermission(userPermissions = [], required) {
  if (!required) return true;
  if (!Array.isArray(userPermissions)) return false;
  if (Array.isArray(required)) {
    return required.some((perm) => userPermissions.includes(perm));
  }
  return userPermissions.includes(required);
}

/**
 * Resolve Vietnamese display label for a user role.
 * @param {string} role
 * @returns {string}
 */
export function getRoleLabel(role) {
  return ROLE_LABELS[role] || 'Chưa xác định';
}

/**
 * Compute user initials for AvatarFallback.
 * @param {string} [fullName]
 * @returns {string}
 */
export function getUserInitials(fullName = '') {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
