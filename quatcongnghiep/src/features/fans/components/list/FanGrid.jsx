import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Button } from '@/components/ui/button';
import { FanCard } from '@/features/fans/components/list/FanCard';
import { evaluateFanControlEligibility } from '@/features/fans/utils/fanControlPolicy';

/**
 * Responsive grid of FanCard components.
 */
export function FanGrid({
  items = [],
  selectedFanIds = [],
  commands = [],
  permissions = [],
  barnRunningCountMap = new Map(),
  canControl = false,
  hasActiveFilters = false,
  isError = false,
  onRetry,
  onClearFilters,
  onToggleSelect,
  onQuickStart,
  onQuickStop,
}) {
  if (isError) {
    return (
      <ErrorState
        title="Không thể tải danh sách quạt"
        description="Đã xảy ra lỗi khi truy xuất dữ liệu thiết bị quạt."
        onRetry={onRetry}
      />
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title={hasActiveFilters ? 'Không tìm thấy quạt phù hợp' : 'Chưa có thiết bị quạt nào'}
        description={
          hasActiveFilters
            ? 'Thử điều chỉnh bộ lọc hoặc xóa bộ lọc để xem toàn bộ thiết bị.'
            : 'Hệ thống chưa ghi nhận quạt thông gió nào.'
        }
        action={
          hasActiveFilters ? (
            <Button type="button" variant="outline" size="sm" onClick={onClearFilters}>
              Xóa bộ lọc
            </Button>
          ) : null
        }
      />
    );
  }

  const selectedSet = new Set(selectedFanIds);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {items.map((item) => {
        const policy = evaluateFanControlEligibility({
          fan: item.fan,
          telemetry: item.telemetry,
          commands,
          permissions,
          barnRunningCount: barnRunningCountMap.get(item.fan.barnId) || 0,
        });

        return (
          <FanCard
            key={item.fan.id}
            item={item}
            selected={selectedSet.has(item.fan.id)}
            canControl={canControl}
            canStart={policy.canStart}
            canStop={policy.canStop}
            onToggleSelect={onToggleSelect}
            onQuickStart={onQuickStart}
            onQuickStop={onQuickStop}
          />
        );
      })}
    </div>
  );
}
