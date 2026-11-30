import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Button } from '@/components/ui/button';
import { BarnCard } from '@/features/barns/components/BarnCard';

/**
 * Responsive grid of BarnCard components supporting empty and error states.
 */
export function BarnGrid({
  items = [],
  hasActiveFilters = false,
  canManageBarns = false,
  isError = false,
  onRetry,
  onClearFilters,
  onCreateClick,
  onEditBarn,
}) {
  if (isError) {
    return (
      <ErrorState
        title="Không thể tải danh sách chuồng nuôi"
        description="Đã xảy ra lỗi khi truy xuất dữ liệu chuồng nuôi. Vui lòng thử lại."
        onRetry={onRetry}
      />
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title={hasActiveFilters ? 'Không tìm thấy chuồng nuôi phù hợp' : 'Chưa có chuồng nuôi nào'}
        description={
          hasActiveFilters
            ? 'Không có chuồng nuôi nào khớp với bộ lọc hiện tại.'
            : 'Trang trại hiện chưa có dữ liệu chuồng nuôi.'
        }
        action={
          hasActiveFilters ? (
            <Button type="button" variant="outline" size="sm" onClick={onClearFilters}>
              Xóa bộ lọc
            </Button>
          ) : canManageBarns ? (
            <Button type="button" size="sm" onClick={onCreateClick}>
              Thêm chuồng nuôi
            </Button>
          ) : null
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {items.map((item) => (
        <BarnCard
          key={item.barn.id}
          item={item}
          canManageBarns={canManageBarns}
          onEdit={onEditBarn}
        />
      ))}
    </div>
  );
}
