import { EmptyState } from '@/components/feedback/EmptyState';
import { CardSkeleton } from '@/components/feedback/CardSkeleton';
import { ErrorState } from '@/components/feedback/ErrorState';
import { SensorCard } from '@/features/environment/components/SensorCard';

/**
 * Responsive grid view of environmental sensors.
 */
export function SensorGrid({
  items = [],
  selectedSensorId = '',
  onSelectSensor,
  loading = false,
  isError = false,
  onRetry,
}) {
  if (isError) {
    return <ErrorState title="Không thể tải danh sách cảm biến" onRetry={onRetry} />;
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <CardSkeleton key={idx} lines={4} />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Không tìm thấy cảm biến phù hợp"
        description="Thử thay đổi bộ lọc chuồng, loại cảm biến hoặc từ khóa tìm kiếm."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <SensorCard
          key={item.sensor.id}
          item={item}
          selected={item.sensor.id === selectedSensorId}
          onSelect={onSelectSensor}
        />
      ))}
    </div>
  );
}
