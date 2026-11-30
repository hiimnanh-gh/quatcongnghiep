import { cn } from '@/utils/cnUtility';
import { formatMeasurement } from '@/utils/formatMeasurement';

const VALUE_SIZE_CLASSES = {
  sm: 'text-lg font-semibold',
  default: 'text-2xl font-bold',
  lg: 'text-[28px] sm:text-[30px] font-bold leading-tight',
};

const UNIT_SIZE_CLASSES = {
  sm: 'text-xs',
  default: 'text-sm',
  lg: 'text-sm sm:text-base',
};

/**
 * Formatted engineering metric value with tabular numbers and safe null/zero handling.
 * @param {object} props
 * @param {number|string|null|undefined} props.value
 * @param {string} [props.unit]
 * @param {number} [props.precision]
 * @param {'sm'|'default'|'lg'} [props.size]
 * @param {string} [props.unavailableLabel]
 * @param {string} [props.className]
 */
export function MetricValue({
  value,
  unit = '',
  precision,
  size = 'lg',
  unavailableLabel = '—',
  className,
}) {
  const {
    formattedValue,
    unit: resolvedUnit,
    isUnavailable,
  } = formatMeasurement(value, unit, {
    precision,
    unavailableLabel,
  });

  return (
    <span
      className={cn(
        'inline-flex items-baseline gap-1 whitespace-nowrap tabular-nums',
        isUnavailable ? 'text-text-muted' : 'text-text-primary',
        VALUE_SIZE_CLASSES[size] || VALUE_SIZE_CLASSES.lg,
        className
      )}
    >
      <span>{formattedValue}</span>
      {!isUnavailable && resolvedUnit && (
        <span
          className={cn(
            'text-text-secondary font-medium',
            UNIT_SIZE_CLASSES[size] || UNIT_SIZE_CLASSES.lg
          )}
        >
          {resolvedUnit}
        </span>
      )}
    </span>
  );
}
