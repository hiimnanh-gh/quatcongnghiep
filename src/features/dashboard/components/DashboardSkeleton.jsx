import { CardSkeleton } from '@/components/feedback/CardSkeleton';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * Full-page loading skeleton for initial Dashboard mount.
 */
export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Đang tải tổng quan trang trại">
      <div className="border-border-default bg-bg-surface rounded-[var(--radius-lg)] border p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Skeleton className="h-9 w-56" />
          <Skeleton className="h-8 w-48" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <CardSkeleton key={idx} lines={2} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <CardSkeleton lines={6} />
        </div>
        <div className="xl:col-span-4">
          <CardSkeleton lines={6} />
        </div>
      </div>
    </div>
  );
}
