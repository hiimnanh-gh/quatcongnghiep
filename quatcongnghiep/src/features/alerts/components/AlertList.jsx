import { CheckCircle2 } from 'lucide-react';
import { CardSkeleton } from '@/components/feedback/CardSkeleton';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Button } from '@/components/ui/button';
import { AlertCard } from '@/features/alerts/components/AlertCard';

/**
 * Alert list view with optional bulk acknowledgement toolbar.
 */
export function AlertList({
  alerts = [],
  barns = [],
  selectedIds = [],
  onToggleSelect,
  onClearSelection,
  canAcknowledge = false,
  onAcknowledgeOne,
  onAcknowledgeBulk,
  loading = false,
  isError = false,
  onRetry,
}) {
  const barnMap = new Map(barns.map((b) => [b.id, b]));

  if (isError) {
    return <ErrorState title="Không thể tải danh sách cảnh báo" onRetry={onRetry} />;
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <CardSkeleton key={idx} lines={3} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {canAcknowledge && selectedIds.length > 0 && (
        <div className="border-brand-primary/30 bg-brand-primary-subtle flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border px-4 py-2.5 text-xs">
          <span className="font-medium">
            Đã chọn <strong className="font-mono-tech">{selectedIds.length}</strong> cảnh báo chưa
            xác nhận
          </span>
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={onClearSelection}>
              Bỏ chọn
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => onAcknowledgeBulk?.(selectedIds)}
              leadingIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
            >
              Xác nhận hàng loạt
            </Button>
          </div>
        </div>
      )}

      {alerts.length === 0 ? (
        <EmptyState
          title="Không có cảnh báo phù hợp"
          description="Thử thay đổi bộ lọc mức độ, trạng thái hoặc khoảng ngày."
        />
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <AlertCard
              key={alert.id}
              alert={alert}
              barn={barnMap.get(alert.barnId)}
              selected={selectedIds.includes(alert.id)}
              onSelectChange={onToggleSelect}
              canAcknowledge={canAcknowledge}
              onAcknowledge={onAcknowledgeOne}
            />
          ))}
        </div>
      )}
    </div>
  );
}

