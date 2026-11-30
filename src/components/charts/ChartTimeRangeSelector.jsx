import { cn } from '@/utils/cnUtility';

const DEFAULT_RANGES = [
  { value: '1h', label: '1 giờ' },
  { value: '6h', label: '6 giờ' },
  { value: '24h', label: '24 giờ' },
  { value: '7d', label: '7 ngày' },
];

/**
 * Time range selector for chart toolbars.
 * @param {object} props
 * @param {string} props.value
 * @param {(value: string) => void} props.onChange
 * @param {Array<{ value: string, label: string }>} [props.options]
 * @param {string} [props.className]
 */
export function ChartTimeRangeSelector({
  value = '24h',
  onChange,
  options = DEFAULT_RANGES,
  className,
}) {
  return (
    <div
      role="group"
      aria-label="Chọn khoảng thời gian biểu đồ"
      className={cn(
        'border-border-default bg-bg-muted inline-flex flex-wrap items-center rounded-[var(--radius-md)] border p-0.5',
        className
      )}
    >
      {options.map((opt) => {
        const isActive = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange?.(opt.value)}
            className={cn(
              'transition-interactive h-7 rounded-[var(--radius-sm)] px-2.5 text-xs font-medium',
              isActive
                ? 'bg-bg-surface text-text-primary shadow-[var(--shadow-sm)]'
                : 'text-text-secondary hover:text-text-primary'
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
