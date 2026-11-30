import { LayoutGrid, Table2 } from 'lucide-react';
import { cn } from '@/utils/cnUtility';

/**
 * Accessible toggle between grid and table views.
 * @param {object} props
 * @param {'grid'|'table'} props.value
 * @param {(mode: 'grid'|'table') => void} props.onChange
 * @param {string} [props.className]
 */
export function ViewModeToggle({ value = 'table', onChange, className }) {
  return (
    <div
      role="group"
      aria-label="Chế độ hiển thị"
      className={cn(
        'border-border-default bg-bg-muted inline-flex items-center rounded-[var(--radius-md)] border p-0.5',
        className
      )}
    >
      <button
        type="button"
        aria-pressed={value === 'grid'}
        aria-label="Hiển thị dạng lưới"
        onClick={() => onChange?.('grid')}
        className={cn(
          'transition-interactive inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-sm)] px-2.5 text-xs font-medium',
          value === 'grid'
            ? 'bg-bg-surface text-text-primary shadow-[var(--shadow-sm)]'
            : 'text-text-secondary hover:text-text-primary'
        )}
      >
        <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Lưới</span>
      </button>
      <button
        type="button"
        aria-pressed={value === 'table'}
        aria-label="Hiển thị dạng bảng"
        onClick={() => onChange?.('table')}
        className={cn(
          'transition-interactive inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-sm)] px-2.5 text-xs font-medium',
          value === 'table'
            ? 'bg-bg-surface text-text-primary shadow-[var(--shadow-sm)]'
            : 'text-text-secondary hover:text-text-primary'
        )}
      >
        <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Bảng</span>
      </button>
    </div>
  );
}
