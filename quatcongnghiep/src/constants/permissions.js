import { USER_ROLE } from '@/constants/userRole';

/**
 * Granular frontend permission identifiers.
 */
export const PERMISSIONS = Object.freeze({
  VIEW_TELEMETRY: 'telemetry:view',
  CONTROL_FANS: 'fans:control',
  MANAGE_AUTOMATION: 'automation:manage',
  ACKNOWLEDGE_ALERTS: 'alerts:acknowledge',
  MANAGE_DEVICES: 'devices:manage',
  MANAGE_USERS: 'users:manage',
  EXPORT_REPORTS: 'reports:export',
});

export const PERMISSION_VALUES = Object.freeze(Object.values(PERMISSIONS));

export const ROLE_PERMISSIONS = Object.freeze({
  [USER_ROLE.ADMIN]: Object.freeze([...PERMISSION_VALUES]),
  [USER_ROLE.OPERATOR]: Object.freeze([
    PERMISSIONS.VIEW_TELEMETRY,
    PERMISSIONS.CONTROL_FANS,
    PERMISSIONS.MANAGE_AUTOMATION,
    PERMISSIONS.ACKNOWLEDGE_ALERTS,
    PERMISSIONS.EXPORT_REPORTS,
  ]),
  [USER_ROLE.VIEWER]: Object.freeze([PERMISSIONS.VIEW_TELEMETRY, PERMISSIONS.EXPORT_REPORTS]),
});
