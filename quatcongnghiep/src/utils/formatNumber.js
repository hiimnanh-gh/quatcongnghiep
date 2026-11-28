/**
 * Parse a numeric input safely without coercing null, undefined, or empty string to zero.
 * @param {unknown} value
 * @returns {number|null}
 */
export function toValidNumber(value) {
  if (value === null || value === undefined || value === '' || typeof value === 'boolean') {
    return null;
  }
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : null;
}

/**
 * Format a numeric value using Vietnamese locale conventions.
 * @param {unknown} value
 * @param {object} [options]
 * @param {number} [options.precision]
 * @param {number} [options.minimumFractionDigits]
 * @param {number} [options.maximumFractionDigits]
 * @param {string} [options.fallback]
 * @returns {string}
 */
export function formatNumber(
  value,
  { precision, minimumFractionDigits, maximumFractionDigits, fallback = '—' } = {}
) {
  const num = toValidNumber(value);
  if (num === null) {
    return fallback;
  }

  const resolvedMin = typeof precision === 'number' ? precision : (minimumFractionDigits ?? 0);
  const resolvedMax = typeof precision === 'number' ? precision : (maximumFractionDigits ?? 2);

  return new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: resolvedMin,
    maximumFractionDigits: Math.max(resolvedMin, resolvedMax),
  }).format(num);
}

/**
 * Format a numeric value as a percentage (e.g. 72 -> "72%").
 * @param {unknown} value
 * @param {object} [options]
 * @param {number} [options.precision]
 * @param {string} [options.fallback]
 * @returns {string}
 */
export function formatPercent(value, { precision = 0, fallback = '—' } = {}) {
  const formatted = formatNumber(value, { precision, fallback });
  return formatted === fallback ? fallback : `${formatted}%`;
}

/**
 * Format a large number in compact Vietnamese notation (e.g. 12500 -> "12,5 N").
 * @param {unknown} value
 * @param {object} [options]
 * @param {number} [options.maximumFractionDigits]
 * @param {string} [options.fallback]
 * @returns {string}
 */
export function formatCompactNumber(value, { maximumFractionDigits = 1, fallback = '—' } = {}) {
  const num = toValidNumber(value);
  if (num === null) {
    return fallback;
  }

  return new Intl.NumberFormat('vi-VN', {
    notation: 'compact',
    maximumFractionDigits,
  }).format(num);
}
