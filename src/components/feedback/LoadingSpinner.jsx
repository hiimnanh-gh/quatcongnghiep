import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cnUtility';

const SIZE_CLASSES = {
  sm: 'h-4 w-4',
  default: 'h-6 w-6',
  lg: 'h-8 w-8',
};

/**
 * Accessible loading spinner with configurable size and Vietnamese screen-reader label.
 * @param {object} props
 * @param {'sm'|'default'|'lg'} [props.size]
 * @param {string} [props.label]
 * @param {boolean} [props.showLabel]
 * @param {string} [props.className]
 */
export function LoadingSpinner({
  size = 'default',
  label = 'Đang tải dữ liệu...',
  showLabel = false,
  className,
}) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn('text-text-secondary inline-flex items-center gap-2', className)}
    >
      <Loader2
        className={cn(
          'text-brand-primary animate-spin',
          SIZE_CLASSES[size] || SIZE_CLASSES.default
        )}
        aria-hidden="true"
      />
      {showLabel ? (
        <span className="text-sm">{label}</span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </span>
  );
}
