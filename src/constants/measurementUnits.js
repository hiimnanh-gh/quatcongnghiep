/**
 * Standardized engineering measurement units used across telemetry and schemas.
 */
export const MEASUREMENT_UNITS = Object.freeze({
  CELSIUS: '°C',
  PERCENT: '%',
  RPM: 'RPM',
  AMPERE: 'A',
  VOLT: 'V',
  KILOWATT: 'kW',
  KILOWATT_HOUR: 'kWh',
  PPM: 'ppm',
  METERS_PER_SECOND: 'm/s',
  PASCAL: 'Pa',
  HOURS: 'giờ',
  SQUARE_METERS: 'm²',
});

export const MEASUREMENT_UNIT_VALUES = Object.freeze(Object.values(MEASUREMENT_UNITS));
