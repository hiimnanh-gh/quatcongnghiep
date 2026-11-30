import { PageSkeleton } from '@/components/feedback/PageSkeleton';

/**
 * Route-level Suspense fallback using PageSkeleton with accessible loading status.
 */
export function RouteLoading() {
  return (
    <div role="status" aria-live="polite" aria-label="Đang tải trang">
      <PageSkeleton cards={4} />
    </div>
  );
}
