import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/utils/cnUtility';

/**
 * Configurable table loading placeholder with rows and columns.
 * @param {object} props
 * @param {number} [props.rows]
 * @param {number} [props.columns]
 * @param {string} [props.className]
 */
export function TableSkeleton({ rows = 5, columns = 4, className }) {
  return (
    <div
      aria-busy="true"
      aria-label="Đang tải bảng dữ liệu"
      className={cn(
        'border-border-default overflow-hidden rounded-[var(--radius-md)] border',
        className
      )}
    >
      <div
        className="border-border-default bg-bg-muted grid gap-4 border-b px-4 py-3"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: columns }).map((_, idx) => (
          <Skeleton key={idx} className="h-4 w-24" />
        ))}
      </div>
      <div className="divide-border-default divide-y">
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div
            key={rowIdx}
            className="grid gap-4 px-4 py-3.5"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: columns }).map((__, colIdx) => (
              <Skeleton key={colIdx} className="h-4 w-full" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
