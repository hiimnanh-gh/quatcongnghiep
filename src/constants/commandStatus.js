/**
 * Command lifecycle states tracking submission through telemetry confirmation.
 */
export const COMMAND_STATUS = Object.freeze({
  CREATED: 'created',
  SUBMITTED: 'submitted',
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  CONFIRMED: 'confirmed',
  REJECTED: 'rejected',
  TIMEOUT: 'timeout',
  FAILED: 'failed',
});

export const COMMAND_STATUS_VALUES = Object.freeze(Object.values(COMMAND_STATUS));
