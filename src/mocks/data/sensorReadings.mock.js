import { MEASUREMENT_UNITS } from '@/constants/measurementUnits';
import { SENSOR_QUALITY } from '@/constants/sensorType';

export const MOCK_SENSOR_READINGS = [
  {
    sensorId: 'SEN-A-TEMP-01',
    value: 28.4,
    unit: MEASUREMENT_UNITS.CELSIUS,
    quality: SENSOR_QUALITY.VALID,
    timestamp: '2026-11-29T05:14:20+07:00',
  },
  {
    sensorId: 'SEN-A-HUM-01',
    value: 67.5,
    unit: MEASUREMENT_UNITS.PERCENT,
    quality: SENSOR_QUALITY.VALID,
    timestamp: '2026-11-29T05:14:20+07:00',
  },
  {
    sensorId: 'SEN-A-NH3-01',
    value: 11.2,
    unit: MEASUREMENT_UNITS.PPM,
    quality: SENSOR_QUALITY.VALID,
    timestamp: '2026-11-29T05:14:15+07:00',
  },
  {
    sensorId: 'SEN-B-TEMP-01',
    value: 30.8,
    unit: MEASUREMENT_UNITS.CELSIUS,
    quality: SENSOR_QUALITY.VALID,
    timestamp: '2026-11-29T05:14:24+07:00',
  },
  {
    sensorId: 'SEN-B-HUM-01',
    value: 74.0,
    unit: MEASUREMENT_UNITS.PERCENT,
    quality: SENSOR_QUALITY.VALID,
    timestamp: '2026-11-29T05:14:24+07:00',
  },
  {
    sensorId: 'SEN-B-CO2-01',
    value: 1480,
    unit: MEASUREMENT_UNITS.PPM,
    quality: SENSOR_QUALITY.VALID,
    timestamp: '2026-11-29T05:14:18+07:00',
  },
  {
    sensorId: 'SEN-B-AIR-01',
    value: 1.9,
    unit: MEASUREMENT_UNITS.METERS_PER_SECOND,
    quality: SENSOR_QUALITY.STALE,
    timestamp: '2026-11-29T04:45:00+07:00',
  },
  {
    sensorId: 'SEN-C-TEMP-01',
    value: 29.1,
    unit: MEASUREMENT_UNITS.CELSIUS,
    quality: SENSOR_QUALITY.VALID,
    timestamp: '2026-11-29T05:14:10+07:00',
  },
  {
    sensorId: 'SEN-C-HUM-01',
    value: null,
    unit: MEASUREMENT_UNITS.PERCENT,
    quality: SENSOR_QUALITY.MISSING,
    timestamp: null,
  },
  {
    sensorId: 'SEN-C-PRES-01',
    value: -999,
    unit: MEASUREMENT_UNITS.PASCAL,
    quality: SENSOR_QUALITY.INVALID,
    timestamp: '2026-11-29T05:14:12+07:00',
  },
];
