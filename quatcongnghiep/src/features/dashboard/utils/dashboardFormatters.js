import { GROWTH_STAGE, LIVESTOCK_TYPE } from '@/constants/livestockType';
import { formatDate, formatDateTime, formatTime } from '@/utils/formatDateTime';
import { formatNumber } from '@/utils/formatNumber';

export const DASHBOARD_TIME_RANGES = Object.freeze([
  { value: '24h', label: '24 giờ' },
  { value: '7d', label: '7 ngày' },
  { value: '30d', label: '30 ngày' },
]);

const LIVESTOCK_LABELS = Object.freeze({
  [LIVESTOCK_TYPE.SWINE]: 'Lợn',
  [LIVESTOCK_TYPE.POULTRY]: 'Gia cầm',
  [LIVESTOCK_TYPE.DAIRY_CATTLE]: 'Bò sữa',
});

const GROWTH_STAGE_LABELS = Object.freeze({
  [GROWTH_STAGE.NURSERY]: 'Cai sữa',
  [GROWTH_STAGE.GROWER]: 'Thịt (choai)',
  [GROWTH_STAGE.FINISHER]: 'Vỗ béo',
  [GROWTH_STAGE.BREEDER]: 'Sinh sản',
  [GROWTH_STAGE.BROILER]: 'Gà thịt',
  [GROWTH_STAGE.LAYER]: 'Gà đẻ',
  [GROWTH_STAGE.LACTATING]: 'Đang cho sữa',
});

const ACTION_LABELS = Object.freeze({
  SET_SPEED: 'Điều chỉnh tốc độ quạt',
  START_FAN: 'Khởi động quạt',
  STOP_FAN: 'Dừng quạt',
  SET_MODE: 'Chuyển chế độ vận hành',
  ACKNOWLEDGE_ALERT: 'Xác nhận cảnh báo',
  RESOLVE_ALERT: 'Đóng cảnh báo',
  UPDATE_AUTOMATION_RULE: 'Cập nhật quy tắc tự động',
});

/**
 * Format chart X-axis ticks in Vietnamese locale according to selected time range.
 * @param {string|number|Date} timestamp
 * @param {'24h'|'7d'|'30d'} [timeRange]
 * @returns {string}
 */
export function formatTimeAxisTick(timestamp, timeRange = '24h') {
  if (!timestamp) return '';
  if (timeRange === '24h') {
    return formatTime(timestamp, { fallback: '' });
  }
  const dateText = formatDate(timestamp, { fallback: '' });
  if (!dateText) return '';
  return dateText.slice(0, 5);
}

/**
 * Format full Vietnamese timestamp for chart tooltips.
 * @param {string|number|Date} timestamp
 * @returns {string}
 */
export function formatTooltipTimestamp(timestamp) {
  return formatDateTime(timestamp, { fallback: 'Chưa có dữ liệu' });
}

/**
 * Get localized Vietnamese label for livestock type.
 * @param {string} [livestockType]
 * @returns {string}
 */
export function getLivestockLabel(livestockType) {
  return LIVESTOCK_LABELS[livestockType] || 'Chưa phân loại';
}

/**
 * Get localized Vietnamese label for growth stage.
 * @param {string} [growthStage]
 * @returns {string}
 */
export function getGrowthStageLabel(growthStage) {
  return GROWTH_STAGE_LABELS[growthStage] || '';
}

/**
 * Get localized Vietnamese label for an audit log action.
 * @param {string} [action]
 * @returns {string}
 */
export function getAuditActionLabel(action) {
  return ACTION_LABELS[action] || action || 'Thao tác hệ thống';
}

/**
 * Get localized label for dashboard time range.
 * @param {'24h'|'7d'|'30d'} [timeRange]
 * @returns {string}
 */
export function getTimeRangeLabel(timeRange) {
  const found = DASHBOARD_TIME_RANGES.find((opt) => opt.value === timeRange);
  return found ? found.label : '24 giờ';
}

/**
 * Format fan running ratio cleanly in Vietnamese number format.
 * @param {number|null|undefined} running
 * @param {number|null|undefined} total
 * @returns {string}
 */
export function formatFanRatio(running, total) {
  if (typeof running !== 'number' || typeof total !== 'number') {
    return '—';
  }
  return `${formatNumber(running, { precision: 0 })}/${formatNumber(total, { precision: 0 })}`;
}
