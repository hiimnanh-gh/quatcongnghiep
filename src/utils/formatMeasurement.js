import { formatNumber, toValidNumber } from '@/utils/formatNumber';

/**
 * Format a numeric measurement and its engineering unit while keeping 0 distinct from missing values.
 * @param {number|string|null|undefined} value
 * @param {string} [unit]
 * @param {object} [options]
 * @param {number} [options.precision]
 * @param {string} [options.unavailableLabel]
 * @returns {{ formattedValue: string, unit: string, isUnavailable: boolean, displayText: string }}
 */
export function formatMeasurement(value, unit = '', { precision, unavailableLabel = '—' } = {}) {
  const isNumericString =
    typeof value === 'string' && value.trim() !== '' && toValidNumber(value) !== null;
  const num = toValidNumber(value);

  if (num === null && typeof value !== 'string') {
    return {
      formattedValue: unavailableLabel,
      unit: '',
      isUnavailable: true,
      displayText: unavailableLabel,
    };
  }

  if (typeof value === 'string' && !isNumericString) {
    const trimmed = value.trim();
    if (!trimmed) {
      return {
        formattedValue: unavailableLabel,
        unit: '',
        isUnavailable: true,
        displayText: unavailableLabel,
      };
    }
    return {
      formattedValue: trimmed,
      unit,
      isUnavailable: false,
      displayText: unit ? `${trimmed} ${unit}` : trimmed,
    };
  }

  const formattedValue = formatNumber(num, { precision, fallback: unavailableLabel });
  const isUnavailable = formattedValue === unavailableLabel;

  return {
    formattedValue,
    unit: isUnavailable ? '' : unit,
    isUnavailable,
    displayText: isUnavailable
      ? unavailableLabel
      : unit
        ? `${formattedValue} ${unit}`
        : formattedValue,
  };
}
