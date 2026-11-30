/**
 * Physical/confirmed operating states of industrial ventilation fans.
 * Kept independent from connectionStatus, requestedState, and commandStatus.
 */
export const DEVICE_STATUS = Object.freeze({
  RUNNING: 'running',
  STOPPED: 'stopped',
  STARTING: 'starting',
  STOPPING: 'stopping',
  FAULT: 'fault',
  UNKNOWN: 'unknown',
});

export const DEVICE_STATUS_VALUES = Object.freeze(Object.values(DEVICE_STATUS));
