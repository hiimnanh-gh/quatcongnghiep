import { AlertTriangle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { StatusBadge } from '@/components/common/StatusBadge';
import { CardContainer } from '@/components/data-display/CardContainer';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ALERT_STATUS } from '@/constants/alertStatus';
import { formatDateTime } from '@/utils/formatDateTime';

const ALERT_ACK_LABELS = Object.freeze({
  [ALERT_STATUS.ACTIVE]: 'Chưa xác nhận',
  [ALERT_STATUS.ACKNOWLEDGED]: 'Đã xác nhận',
  [ALERT_STATUS.RESOLVED]: 'Đã xử lý',
});

/**
 * Compact read-only list of recent unresolved or important alerts.
 */
export function RecentAlerts({ alerts = [], loading = false, isError = false, onRetry }) {
  if (isError) {
    return (
      <ErrorState
        title="Không thể tải cảnh báo gần đây"
        description="Danh sách cảnh báo tạm thời không khả dụng."
        onRetry={onRetry}
      />
    );
  }

  return (
    <CardContainer
      title="Cảnh báo gần đây"
      description="Ưu tiên cảnh báo chưa xử lý và mức độ nghiêm trọng"
      icon={<AlertTriangle className="h-4 w-4" />}
      loading={loading}
      actions={
        <Button asChild variant="ghost" size="sm">
          <Link to={ROUTE_PATHS.ALERTS} className="inline-flex items-center gap-1">
            <span>Xem tất cả</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      }
    >
      {alerts.length === 0 ? (
        <EmptyState
          title="Không có cảnh báo cần chú ý"
          description="Chưa ghi nhận cảnh báo mới trong phạm vi đang chọn."
        />
      ) : (
        <ul className="divide-border-default divide-y">
          {alerts.map((alert) => (
            <li key={alert.id} className="py-3 first:pt-0 last:pb-0">
              <Link
                to={`/alerts/${alert.id}`}
                className="hover:bg-bg-muted/60 transition-interactive -mx-2 flex flex-col gap-2 rounded-[var(--radius-md)] p-2 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={alert.severity} size="sm" />
                    <Badge
                      variant={alert.status === ALERT_STATUS.ACTIVE ? 'warning' : 'neutral'}
                      className="px-2 py-0.5 text-[11px]"
                    >
                      {ALERT_ACK_LABELS[alert.status] || 'Không xác định'}
                    </Badge>
                  </div>
                  <p className="text-text-primary text-sm font-medium leading-snug">
                    {alert.title}
                  </p>
                  <p className="text-text-muted text-xs">
                    Chuồng <span className="font-mono-tech">{alert.barnId}</span>
                    {alert.deviceId ? (
                      <>
                        {' · '}Thiết bị <span className="font-mono-tech">{alert.deviceId}</span>
                      </>
                    ) : null}
                  </p>
                </div>

                <span className="font-mono-tech text-text-muted shrink-0 text-xs">
                  {formatDateTime(alert.occurredAt)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </CardContainer>
  );
}
