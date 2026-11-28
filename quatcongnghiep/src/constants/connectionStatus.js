/**
 * Connectivity states for gateways, fans, and sensors.
 * Independent from last confirmed physical operating state.
 */
export const CONNECTION_STATUS = Object.freeze({
  ONLINE: 'online',
  OFFLINE: 'offline',
  CONNECTING: 'connecting',
  RECONNECTING: 'reconnecting',
  STALE: 'stale',
  UNKNOWN: 'unknown',
});

export const CONNECTION_STATUS_VALUES = Object.freeze(Object.values(CONNECTION_STATUS));
