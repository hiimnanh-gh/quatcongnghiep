import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { IconButton } from '@/components/ui/icon-button';
import { ALERT_STATUS } from '@/constants/alertStatus';
import { AlertSeverityBadge } from '@/features/alerts/components/AlertSeverityBadge';
import { useAlerts } from '@/features/alerts/hooks/useAlerts';
import { formatDateTime } from '@/utils/formatDateTime';

/**
 * Header notification menu synchronized with AlertService via TanStack Query.
 * Opening the dropdown never marks alerts as acknowledged or hides unresolved critical alerts.
 */
export function HeaderNotifications({ notifications }) {
  const alertsQuery = useAlerts({}, { enabled: !Array.isArray(notifications) });

  const resolvedList = Array.isArray(notifications)
    ? notifications
    : (alertsQuery.data || []).filter((a) => a.status !== ALERT_STATUS.RESOLVED);

  const unacknowledgedCount = Array.isArray(notifications)
    ? notifications.length
    : (alertsQuery.data || []).filter((a) => a.status === ALERT_STATUS.ACTIVE).length;

  const badgeCount = unacknowledgedCount;
  const recentItems = resolvedList.slice(0, 5);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div className="relative inline-flex">
          <IconButton
            ariaLabel="Thông báo hệ thống"
            variant="ghost"
            className="h-9 w-9 min-h-0 min-w-0"
          >
            <Bell className="h-4.5 w-4.5" />
          </IconButton>
          {badgeCount > 0 && (
            <Badge
              variant="destructive"
              className="pointer-events-none absolute -top-1 -right-1 h-4 min-w-4 justify-center px-1 py-0 text-[10px]"
            >
              {badgeCount}
            </Badge>
          )}
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Thông báo & Cảnh báo</span>
          {badgeCount > 0 && (
            <span className="font-mono-tech text-text-muted text-xs">
              {badgeCount} chưa xác nhận
            </span>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {recentItems.length === 0 ? (
          <div className="text-text-muted px-3 py-5 text-center text-xs">
            Chưa có thông báo mới.
          </div>
        ) : (
          recentItems.map((item) => (
            <DropdownMenuItem key={item.id} asChild>
              <Link
                to={`/alerts/${item.id}`}
                className="flex flex-col items-start gap-1 py-2"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <AlertSeverityBadge severity={item.severity} />
                  {item.occurredAt && (
                    <span className="font-mono-tech text-text-muted text-[10px]">
                      {formatDateTime(item.occurredAt)}
                    </span>
                  )}
                </div>
                <span className="text-text-primary line-clamp-2 text-xs font-medium">
                  {item.title}
                </span>
              </Link>
            </DropdownMenuItem>
          ))
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to={ROUTE_PATHS.ALERTS} className="text-brand-primary w-full justify-center font-medium">
            Xem tất cả cảnh báo
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
