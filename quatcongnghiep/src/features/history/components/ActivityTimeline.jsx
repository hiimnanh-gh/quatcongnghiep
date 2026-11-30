import { Eye } from 'lucide-react';
import { CardContainer } from '@/components/data-display/CardContainer';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDateTime } from '@/utils/formatDateTime';

/**
 * Unified chronological timeline of commands, automation executions, and audit logs.
 */
export function ActivityTimeline({ events = [], loading = false, onSelectEvent }) {
  return (
    <CardContainer
      title="Dòng thời gian hoạt động tổng hợp"
      description="Phân tách dữ liệu ghi nhận thực tế/mô phỏng; không tạo bản ghi giả khi mở trang."
      loading={loading}
    >
      {events.length === 0 ? (
        <EmptyState
          title="Không có hoạt động phù hợp"
          description="Thử thay đổi bộ lọc chuồng, thiết bị hoặc khoảng ngày."
        />
      ) : (
        <ul className="divide-border-default divide-y">
          {events.map((ev) => (
            <li
              key={`${ev.kind}-${ev.id}`}
              className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="neutral" className="text-[10px]">
                    {ev.eventTypeLabel}
                  </Badge>
                  <Badge variant={ev.statusVariant || 'neutral'} className="text-[10px]">
                    {ev.statusLabel}
                  </Badge>
                  <span className="font-mono-tech text-text-muted text-xs">{ev.id}</span>
                  {ev.targetId && (
                    <span className="font-mono-tech text-brand-primary text-xs">{ev.targetId}</span>
                  )}
                </div>
                <p className="text-text-primary text-sm font-medium">{ev.summary}</p>
                <p className="text-text-muted text-xs">
                  Thực hiện: {ev.actorName || 'Hệ thống'} ·{' '}
                  <span className="font-mono-tech">{formatDateTime(ev.timestamp)}</span>
                </p>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onSelectEvent?.(ev)}
                leadingIcon={<Eye className="h-3.5 w-3.5" />}
                className="shrink-0 self-start sm:self-center"
              >
                Chi tiết
              </Button>
            </li>
          ))}
        </ul>
      )}
    </CardContainer>
  );
}

