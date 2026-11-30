/**
 * Alert resolution lifecycle statuses.
 */
export const ALERT_STATUS = Object.freeze({
  ACTIVE: 'active',
  ACKNOWLEDGED: 'acknowledged',
  RESOLVED: 'resolved',
});

export const ALERT_STATUS_VALUES = Object.freeze(Object.values(ALERT_STATUS));
