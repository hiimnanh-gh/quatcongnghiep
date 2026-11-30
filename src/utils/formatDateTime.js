/**
 * Parse a timestamp (Date, ISO string, or epoch ms) into a valid Date instance.
 * @param {Date|string|number|null|undefined} timestamp
 * @returns {Date|null}
 */
export function parseValidDate(timestamp) {
  if (timestamp === null || timestamp === undefined || timestamp === '') {
    return null;
  }
  const date = timestamp instanceof Date ? new Date(timestamp.getTime()) : new Date(timestamp);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Format a date in Vietnamese locale (dd/MM/yyyy).
 * @param {Date|string|number|null|undefined} timestamp
 * @param {object} [options]
 * @param {string} [options.timeZone]
 * @param {string} [options.fallback]
 * @returns {string}
 */
export function formatDate(timestamp, { timeZone, fallback = 'Chưa có dữ liệu' } = {}) {
  const date = parseValidDate(timestamp);
  if (!date) return fallback;

  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    ...(timeZone ? { timeZone } : {}),
  }).format(date);
}

/**
 * Format a time in Vietnamese locale (HH:mm or HH:mm:ss).
 * @param {Date|string|number|null|undefined} timestamp
 * @param {object} [options]
 * @param {string} [options.timeZone]
 * @param {boolean} [options.includeSeconds]
 * @param {string} [options.fallback]
 * @returns {string}
 */
export function formatTime(
  timestamp,
  { timeZone, includeSeconds = false, fallback = 'Chưa có dữ liệu' } = {}
) {
  const date = parseValidDate(timestamp);
  if (!date) return fallback;

  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    ...(includeSeconds ? { second: '2-digit' } : {}),
    hour12: false,
    ...(timeZone ? { timeZone } : {}),
  }).format(date);
}

/**
 * Format full Vietnamese date and time (HH:mm dd/MM/yyyy).
 * @param {Date|string|number|null|undefined} timestamp
 * @param {object} [options]
 * @param {string} [options.timeZone]
 * @param {boolean} [options.includeSeconds]
 * @param {string} [options.fallback]
 * @returns {string}
 */
export function formatDateTime(
  timestamp,
  { timeZone, includeSeconds = false, fallback = 'Chưa có dữ liệu' } = {}
) {
  const date = parseValidDate(timestamp);
  if (!date) return fallback;

  return `${formatTime(date, { timeZone, includeSeconds })} ${formatDate(date, { timeZone })}`;
}

/**
 * Format a relative Vietnamese timestamp string against a reference time.
 * @param {Date|string|number|null|undefined} timestamp
 * @param {object} [options]
 * @param {number} [options.now]
 * @param {string} [options.fallback]
 * @returns {string}
 */
export function formatRelativeTime(
  timestamp,
  { now = Date.now(), fallback = 'Chưa có dữ liệu' } = {}
) {
  const date = parseValidDate(timestamp);
  if (!date) return fallback;

  const diffSeconds = Math.max(0, Math.floor((now - date.getTime()) / 1000));
  if (diffSeconds < 45) return 'Vừa cập nhật';

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `Cập nhật ${diffMinutes} phút trước`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `Cập nhật ${diffHours} giờ trước`;

  const diffDays = Math.floor(diffHours / 24);
  return `Cập nhật ${diffDays} ngày trước`;
}
