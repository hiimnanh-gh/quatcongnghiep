/**
 * Frontend role identifiers (for UI presentation; backend enforces real authorization).
 */
export const USER_ROLE = Object.freeze({
  ADMIN: 'admin',
  OPERATOR: 'operator',
  VIEWER: 'viewer',
});

export const USER_ROLE_VALUES = Object.freeze(Object.values(USER_ROLE));
