import { CardSkeleton } from '@/components/feedback/CardSkeleton';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/utils/cnUtility';

/**
 * Configurable page-level loading skeleton.
 * @param {object} props
 * @param {number} [props.cards]
 * @param {string} [props.className]
 */
export function PageSkeleton({ cards = 4, className }) {
  return (
    <div aria-busy="true" aria-label="Đang tải trang" className={cn('space-y-6', className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: cards }).map((_, idx) => (
          <CardSkeleton key={idx} lines={2} />
        ))}
      </div>
    </div>
  );
}
