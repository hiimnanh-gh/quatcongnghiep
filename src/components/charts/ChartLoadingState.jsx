import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/utils/cnUtility';

/**
 * Loading placeholder for chart containers.
 */
export function ChartLoadingState({ height = 260, className }) {
  return (
    <div
      aria-busy="true"
      aria-label="Đang tải biểu đồ"
      className={cn('flex flex-col justify-end gap-3 p-4', className)}
      style={{ height }}
    >
      <div className="flex flex-1 items-end gap-3">
        <Skeleton className="h-2/5 flex-1" />
        <Skeleton className="h-4/5 flex-1" />
        <Skeleton className="h-3/5 flex-1" />
        <Skeleton className="h-full flex-1" />
        <Skeleton className="h-1/2 flex-1" />
        <Skeleton className="h-3/4 flex-1" />
      </div>
      <Skeleton className="h-3 w-full" />
    </div>
  );
}
