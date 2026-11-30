import { Clock } from 'lucide-react';
import { CardContainer } from '@/components/data-display/CardContainer';
import { EmptyState } from '@/components/feedback/EmptyState';
import { formatDateTime } from '@/utils/formatDateTime';

/**
 * Actual alert lifecycle timeline (triggered -> acknowledged -> resolved).
 */
export function AlertTimeline({ timeline = [] }) {
  return (
    <CardContainer
      title="Dòng thời gian vòng đời cảnh báo"
      description="Chỉ ghi nhận các sự kiện phát sinh, xác nhận và khôi phục thực tế."
      icon={<Clock className="h-4 w-4" />}
    >
      {timeline.length === 0 ? (
        <EmptyState
          title="Chưa có mốc sự kiện"
          description="Không có sự kiện chi tiết được ghi nhận."
        />
      ) : (
        <ol className="space-y-3">
          {timeline.map((evt) => (
            <li
              key={evt.id}
              className="border-border-default bg-bg-muted/20 flex flex-col gap-1 rounded-[var(--radius-md)] border p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-0.5">
                <p className="text-text-primary font-semibold">{evt.title}</p>
                {evt.actor && <p className="text-text-secondary">Thực hiện bởi: {evt.actor}</p>}
                {evt.note && <p className="text-text-muted">Ghi chú: {evt.note}</p>}
              </div>
              <span className="font-mono-tech text-text-muted shrink-0">
                {formatDateTime(evt.timestamp)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </CardContainer>
  );
}

