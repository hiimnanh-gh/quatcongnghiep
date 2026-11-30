import { cn } from '@/utils/cnUtility';

/**
 * Interactive chart legend supporting toggling series visibility.
 * @param {object} props
 * @param {Array<{ key: string, label: string, color?: string }>} [props.items]
 * @param {string[]} [props.hiddenKeys]
 * @param {(key: string) => void} [props.onToggle]
 * @param {string} [props.className]
 */
export function ChartLegend({ items = [], hiddenKeys = [], onToggle, className }) {
  if (!items.length) return null;

  return (
    <div className={cn('flex flex-wrap items-center gap-3 pt-2 text-xs', className)}>
      {items.map((item, idx) => {
        const isHidden = hiddenKeys.includes(item.key);
        const color = item.color || `var(--chart-${(idx % 6) + 1})`;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onToggle?.(item.key)}
            aria-pressed={!isHidden}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-sm px-1.5 py-0.5 transition-opacity',
              isHidden
                ? 'text-text-muted opacity-50 line-through'
                : 'text-text-secondary hover:text-text-primary'
            )}
          >
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: color }}
            />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
