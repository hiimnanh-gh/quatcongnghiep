/**
 * Supported environmental sensor types, calibration states, and reading quality flags.
 */
export const SENSOR_TYPE = Object.freeze({
  TEMPERATURE: 'temperature',
  HUMIDITY: 'humidity',
  AMMONIA: 'ammonia',
  CO2: 'co2',
  AIR_VELOCITY: 'air_velocity',
  DIFFERENTIAL_PRESSURE: 'differential_pressure',
});

export const SENSOR_TYPE_VALUES = Object.freeze(Object.values(SENSOR_TYPE));

export const SENSOR_CALIBRATION_STATUS = Object.freeze({
  VALID: 'valid',
  DUE: 'due',
  OVERDUE: 'overdue',
  UNKNOWN: 'unknown',
});

export const SENSOR_CALIBRATION_VALUES = Object.freeze(Object.values(SENSOR_CALIBRATION_STATUS));

export const SENSOR_QUALITY = Object.freeze({
  VALID: 'valid',
  STALE: 'stale',
  INVALID: 'invalid',
  MISSING: 'missing',
});

export const SENSOR_QUALITY_VALUES = Object.freeze(Object.values(SENSOR_QUALITY));
