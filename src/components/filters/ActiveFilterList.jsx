import { X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/utils/cnUtility';

/**
 * Displays removable active filter chips.
 * @param {object} props
 * @param {Array<{ key: string, label: string, value: string }>} [props.filters]
 * @param {(key: string) => void} props.onRemove
 * @param {string} [props.className]
 */
export function ActiveFilterList({ filters = [], onRemove, className }) {
  if (!filters.length) {
    return null;
  }

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <span className="text-text-muted text-xs">Đang lọc:</span>
      {filters.map((filter) => (
        <Badge key={filter.key} variant="secondary" className="gap-1.5 pr-1.5">
          <span>
            {filter.label}: <strong>{filter.value}</strong>
          </span>
          <button
            type="button"
            onClick={() => onRemove?.(filter.key)}
            aria-label={`Bỏ lọc ${filter.label}`}
            className="text-text-muted hover:text-text-primary inline-flex h-4 w-4 items-center justify-center rounded-full transition-colors"
          >
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        </Badge>
      ))}
    </div>
  );
}
