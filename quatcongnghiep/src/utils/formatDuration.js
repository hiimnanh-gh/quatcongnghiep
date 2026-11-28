import { toValidNumber } from '@/utils/formatNumber';

/**
 * Format a duration given in **seconds** into a human-readable Vietnamese string.
 * @param {number|string|null|undefined} totalSeconds - Duration in seconds.
 * @param {object} [options]
 * @param {string} [options.fallback]
 * @returns {string}
 */
export function formatDuration(totalSeconds, { fallback = '—' } = {}) {
  const num = toValidNumber(totalSeconds);
  if (num === null || num < 0) {
    return fallback;
  }

  const rounded = Math.floor(num);
  if (rounded === 0) {
    return '0 giây';
  }

  const days = Math.floor(rounded / 86400);
  const hours = Math.floor((rounded % 86400) / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;

  const parts = [];
  if (days > 0) parts.push(`${days} ngày`);
  if (hours > 0) parts.push(`${hours} giờ`);
  if (minutes > 0) parts.push(`${minutes} phút`);
  if (seconds > 0 && days === 0) parts.push(`${seconds} giây`);

  return parts.join(' ');
}
