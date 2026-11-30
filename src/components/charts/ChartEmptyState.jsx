import { BarChart3 } from 'lucide-react';
import { EmptyState } from '@/components/feedback/EmptyState';

/**
 * Empty state for chart containers.
 */
export function ChartEmptyState({
  title = 'Chưa có dữ liệu biểu đồ',
  description = 'Không có số liệu trong khoảng thời gian đã chọn.',
  action,
}) {
  return (
    <EmptyState
      icon={<BarChart3 className="h-6 w-6" aria-hidden="true" />}
      title={title}
      description={description}
      action={action}
      className="min-h-[220px]"
    />
  );
}
