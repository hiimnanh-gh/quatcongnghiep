import { formatNumber, toValidNumber } from '@/utils/formatNumber';

export const ENERGY_TIME_RANGES = Object.freeze([
  { value: 'today', label: 'Hôm nay' },
  { value: '24h', label: '24 giờ gần nhất' },
  { value: '7d', label: '7 ngày' },
  { value: '30d', label: '30 ngày' },
  { value: 'custom', label: 'Tùy chọn' },
]);

export const ENERGY_QUALITY_META = Object.freeze({
  valid: { label: 'Đo trực tiếp', variant: 'success' },
  estimated: { label: 'Ước tính', variant: 'info' },
  stale: { label: 'Dữ liệu cũ', variant: 'warning' },
  offline: { label: 'Ngoại tuyến', variant: 'destructive' },
  unsupported: { label: 'Không hỗ trợ đo', variant: 'neutral' },
  missing: { label: 'Thiếu dữ liệu', variant: 'neutral' },
});

export function getEnergyQualityMeta(quality) {
  return ENERGY_QUALITY_META[quality] || ENERGY_QUALITY_META.missing;
}

export function formatPowerKw(value) {
  const num = toValidNumber(value);
  if (num === null) return '—';
  return `${formatNumber(num, { precision: 2 })} kW`;
}

export function formatEnergyKwh(value) {
  const num = toValidNumber(value);
  if (num === null) return '—';
  return `${formatNumber(num, { precision: 2 })} kWh`;
}

export function formatVnd(value) {
  const num = toValidNumber(value);
  if (num === null) return '—';
  return `${formatNumber(Math.round(num), { precision: 0 })} ₫`;
}

export function formatOperatingHours(hours) {
  const num = toValidNumber(hours);
  if (num === null) return '—';
  return `${formatNumber(num, { precision: 1 })} giờ`;
}
