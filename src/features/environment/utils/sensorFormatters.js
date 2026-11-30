import { MEASUREMENT_UNITS } from '@/constants/measurementUnits';
import { SENSOR_TYPE } from '@/constants/sensorType';
import { formatMeasurement } from '@/utils/formatMeasurement';

export const SENSOR_TYPE_META = Object.freeze({
  [SENSOR_TYPE.TEMPERATURE]: {
    type: SENSOR_TYPE.TEMPERATURE,
    label: 'Nhiệt độ',
    shortLabel: 'Nhiệt độ',
    unit: MEASUREMENT_UNITS.CELSIUS,
    precision: 1,
    isPrimaryMvp: true,
    color: 'var(--chart-1)',
    order: 1,
  },
  [SENSOR_TYPE.HUMIDITY]: {
    type: SENSOR_TYPE.HUMIDITY,
    label: 'Độ ẩm tương đối',
    shortLabel: 'Độ ẩm',
    unit: MEASUREMENT_UNITS.PERCENT,
    precision: 1,
    isPrimaryMvp: true,
    color: 'var(--chart-2)',
    order: 2,
  },
  [SENSOR_TYPE.AMMONIA]: {
    type: SENSOR_TYPE.AMMONIA,
    label: 'Khí Amoniac (NH₃)',
    shortLabel: 'Khí NH₃',
    unit: MEASUREMENT_UNITS.PPM,
    precision: 1,
    isPrimaryMvp: false,
    color: 'var(--chart-3)',
    order: 3,
  },
  [SENSOR_TYPE.CO2]: {
    type: SENSOR_TYPE.CO2,
    label: 'Khí CO₂',
    shortLabel: 'Khí CO₂',
    unit: MEASUREMENT_UNITS.PPM,
    precision: 0,
    isPrimaryMvp: false,
    color: 'var(--chart-4)',
    order: 4,
  },
  [SENSOR_TYPE.AIR_VELOCITY]: {
    type: SENSOR_TYPE.AIR_VELOCITY,
    label: 'Tốc độ gió',
    shortLabel: 'Tốc độ gió',
    unit: MEASUREMENT_UNITS.METERS_PER_SECOND,
    precision: 1,
    isPrimaryMvp: false,
    color: 'var(--chart-5)',
    order: 5,
  },
  [SENSOR_TYPE.DIFFERENTIAL_PRESSURE]: {
    type: SENSOR_TYPE.DIFFERENTIAL_PRESSURE,
    label: 'Chênh áp',
    shortLabel: 'Chênh áp',
    unit: MEASUREMENT_UNITS.PASCAL,
    precision: 1,
    isPrimaryMvp: false,
    color: 'var(--chart-6)',
    order: 6,
  },
});

export const ORDERED_SENSOR_TYPES = Object.freeze(
  Object.values(SENSOR_TYPE_META)
    .sort((a, b) => a.order - b.order)
    .map((item) => item.type)
);

export const ENVIRONMENT_TIME_RANGES = Object.freeze([
  { value: '24h', label: '24 giờ' },
  { value: '7d', label: '7 ngày' },
  { value: '30d', label: '30 ngày' },
  { value: 'custom', label: 'Tùy chọn' },
]);

export const BARN_COLOR_PALETTE = Object.freeze([
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
  'var(--chart-6)',
]);

export function getBarnChartColor(barnId, barns = []) {
  const idx = barns.findIndex((b) => b.id === barnId);
  if (idx >= 0) return BARN_COLOR_PALETTE[idx % BARN_COLOR_PALETTE.length];
  return BARN_COLOR_PALETTE[0];
}

export function getSensorTypeMeta(type) {
  return (
    SENSOR_TYPE_META[type] || {
      type,
      label: type || 'Không xác định',
      shortLabel: type || 'Không xác định',
      unit: '',
      precision: 1,
      isPrimaryMvp: false,
      color: 'var(--chart-1)',
      order: 99,
    }
  );
}

export function getSensorTypeLabel(type) {
  return getSensorTypeMeta(type).label;
}

export function getSensorTypeUnit(type) {
  return getSensorTypeMeta(type).unit;
}

export function formatSensorReadingValue(value, type, customUnit) {
  const meta = getSensorTypeMeta(type);
  return formatMeasurement(value, customUnit || meta.unit, {
    precision: meta.precision,
    unavailableLabel: '—',
  });
}
