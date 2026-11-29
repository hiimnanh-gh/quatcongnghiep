import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { CardContainer } from '@/components/data-display/CardContainer';
import { Badge } from '@/components/ui/badge';

/**
 * Display blocking validation conflicts and informational warnings clearly in Vietnamese.
 */
export function RuleConflictNotice({ conflicts = [], title = 'Phát hiện xung đột cấu hình' }) {
  if (!conflicts || conflicts.length === 0) return null;

  const blockingCount = conflicts.filter((c) => c.severity === 'blocking').length;

  return (
    <CardContainer
      title={title}
      description="Các lỗi mức 'Chặn kích hoạt' cần được xử lý trước khi bật quy tắc hoặc cấp độ."
      icon={
        blockingCount > 0 ? (
          <ShieldAlert className="text-[var(--status-fault-fg)] h-4 w-4" />
        ) : (
          <AlertTriangle className="text-[var(--status-warning-fg)] h-4 w-4" />
        )
      }
    >
      <ul className="space-y-2">
        {conflicts.map((conflict) => {
          const isBlocking = conflict.severity === 'blocking';
          return (
            <li
              key={conflict.id}
              className="border-border-default bg-bg-muted/30 flex flex-wrap items-start justify-between gap-2 rounded-[var(--radius-md)] border px-3 py-2 text-xs"
            >
              <span className="text-text-primary flex-1">{conflict.message}</span>
              <Badge
                variant={isBlocking ? 'destructive' : 'warning'}
                className="shrink-0 px-2 py-0.5 text-[10px]"
              >
                {isBlocking ? 'Chặn kích hoạt' : 'Cảnh báo'}
              </Badge>
            </li>
          );
        })}
      </ul>
    </CardContainer>
  );
}
