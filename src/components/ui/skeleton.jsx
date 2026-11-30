import { cn } from '@/utils/cnUtility';

/**
 * Reusable loading placeholder primitive.
 */
export function Skeleton({ className, ...props }) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn('bg-bg-muted animate-pulse rounded-[var(--radius-md)]', className)}
      {...props}
    />
  );
}
