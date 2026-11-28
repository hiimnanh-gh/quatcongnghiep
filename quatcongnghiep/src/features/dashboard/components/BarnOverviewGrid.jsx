import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { SectionHeader } from '@/components/common/SectionHeader';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Button } from '@/components/ui/button';
import { BarnOverviewCard } from '@/features/dashboard/components/BarnOverviewCard';

/**
 * Responsive grid of barn overview cards.
 */
export function BarnOverviewGrid({ items = [], isError = false, onRetry }) {
  return (
    <section aria-label="Tổng quan các chuồng nuôi" className="space-y-4">
      <SectionHeader
        title="Tổng quan chuồng nuôi"
        description="Theo dõi nhanh trạng thái kết nối, quạt thông gió và vi khí hậu tại từng chuồng"
        actions={
          <Button asChild variant="ghost" size="sm">
            <Link to={ROUTE_PATHS.BARNS} className="inline-flex items-center gap-1">
              <span>Tất cả chuồng nuôi</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      {isError ? (
        <ErrorState
          title="Không thể tải danh sách chuồng nuôi"
          description="Vui lòng thử làm mới để tải lại thông tin chuồng nuôi."
          onRetry={onRetry}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="Không có chuồng nuôi phù hợp"
          description="Thử thay đổi bộ lọc trang trại hoặc chuồng nuôi để xem dữ liệu."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <BarnOverviewCard key={item.barn.id} item={item} />
          ))}
        </div>
      )}
    </section>
  );
}
