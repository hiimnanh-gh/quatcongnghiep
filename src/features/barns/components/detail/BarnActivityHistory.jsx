import { ArrowRight, History, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { CardContainer } from '@/components/data-display/CardContainer';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getAuditActionLabel } from '@/features/dashboard/utils/dashboardFormatters';
import { formatDateTime } from '@/utils/formatDateTime';

/**
 * Barn-scoped activity and audit log summary linking to /history.
 */
export function BarnActivityHistory({
  activities = [],
  loading = false,
  isError = false,
  onRetry,
}) {
  if (isError) {
    return <ErrorState title="Không thể tải lịch sử hoạt động" onRetry={onRetry} />;
  }

  return (
    <CardContainer
      title="Lịch sử vận hành chuồng"
      description="Nhật ký thao tác liên quan đến chuồng nuôi và thiết bị trực thuộc"
      icon={<History className="h-4 w-4" />}
      loading={loading}
      actions={
        <Button asChild variant="ghost" size="sm">
          <Link to={ROUTE_PATHS.HISTORY} className="inline-flex items-center gap-1">
            <span>Xem toàn bộ lịch sử</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      }
    >
      {activities.length === 0 ? (
        <EmptyState
          title="Chưa có lịch sử thao tác"
          description="Chưa ghi nhận thao tác vận hành nào cho chuồng nuôi này."
        />
      ) : (
        <ul className="divide-border-default divide-y">
          {activities.map((entry) => (
            <li key={entry.id} className="space-y-1.5 py-3 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="outline" className="px-2 py-0.5 text-[11px]">
                  {getAuditActionLabel(entry.action)}
                </Badge>
                <span className="font-mono-tech text-text-muted text-xs">
                  {formatDateTime(entry.timestamp)}
                </span>
              </div>
              <p className="text-text-primary text-sm">{entry.summary}</p>
              <div className="text-text-muted flex flex-wrap items-center gap-3 text-xs">
                {entry.actorName && (
                  <span className="inline-flex items-center gap-1">
                    <User className="h-3 w-3" aria-hidden="true" />
                    <span>{entry.actorName}</span>
                  </span>
                )}
                {entry.targetId && (
                  <span>
                    Đối tượng: <span className="font-mono-tech">{entry.targetId}</span>
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </CardContainer>
  );
}
