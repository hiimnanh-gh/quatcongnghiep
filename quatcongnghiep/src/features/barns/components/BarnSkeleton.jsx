import { CardSkeleton } from '@/components/feedback/CardSkeleton';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * Loading skeleton for BarnsPage summary cards and barn grid/table.
 */
export function BarnSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Đang tải danh sách chuồng nuôi">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <CardSkeleton key={idx} lines={2} />
        ))}
      </div>

      <div className="border-border-default bg-bg-surface rounded-[var(--radius-lg)] border p-4">
        <Skeleton className="h-10 w-full" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <CardSkeleton key={idx} lines={4} />
        ))}
      </div>
    </div>
  );
}
