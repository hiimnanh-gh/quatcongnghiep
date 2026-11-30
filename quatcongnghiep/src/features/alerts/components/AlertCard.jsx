import { CheckCircle2, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LastUpdated } from '@/components/common/LastUpdated';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ALERT_STATUS } from '@/constants/alertStatus';
import { AlertSeverityBadge } from '@/features/alerts/components/AlertSeverityBadge';
import { AlertStatusBadge } from '@/features/alerts/components/AlertStatusBadge';
import { getAlertCategoryLabel } from '@/features/alerts/utils/alertFormatters';
import { formatDateTime } from '@/utils/formatDateTime';

/**
 * Compact alert card showing severity, lifecycle status, category, barn/device, and actions.
 */
export function AlertCard({
  alert,
  barn,
  selected = false,
  onSelectChange,
  canAcknowledge = false,
  onAcknowledge,
}) {
  const isUnacknowledged = alert.status === ALERT_STATUS.ACTIVE;

  return (
    <Card className="border-border-default gap-3 p-4">
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2.5">
          {canAcknowledge && (
            <Checkbox
              checked={selected}
              disabled={!isUnacknowledged}
              onCheckedChange={(val) => onSelectChange?.(alert.id, Boolean(val))}
              aria-label={`Chọn cảnh báo ${alert.id}`}
              className="mt-1"
            />
          )}
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <AlertSeverityBadge severity={alert.severity} />
              <AlertStatusBadge status={alert.status} />
              <Badge variant="neutral" className="px-2 py-0.5 text-[10px]">
                {getAlertCategoryLabel(alert.category)}
              </Badge>
            </div>
            <Link
              to={`/alerts/${alert.id}`}
              className="text-text-primary hover:text-brand-primary block text-sm font-semibold"
            >
              {alert.title}
            </Link>
          </div>
        </div>
        <span className="font-mono-tech text-text-muted shrink-0 text-xs">{alert.id}</span>
      </CardHeader>

      <CardContent className="space-y-2 text-xs">
        <p className="text-text-secondary">{alert.description}</p>
        <div className="text-text-muted flex flex-wrap gap-x-4 gap-y-1">
          <span>
            Chuồng: <strong className="text-text-primary">{barn?.name || alert.barnId}</strong>
          </span>
          {alert.deviceId && (
            <span>
              Thiết bị: <strong className="font-mono-tech text-text-primary">{alert.deviceId}</strong>
            </span>
          )}
          <span>
            Phát sinh:{' '}
            <strong className="font-mono-tech text-text-primary">
              {formatDateTime(alert.occurredAt)}
            </strong>
          </span>
        </div>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <LastUpdated timestamp={alert.updatedAt || alert.occurredAt} label="Cập nhật" />
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to={`/alerts/${alert.id}`} className="inline-flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Chi tiết</span>
            </Link>
          </Button>
          {canAcknowledge && isUnacknowledged && (
            <Button
              type="button"
              size="sm"
              onClick={() => onAcknowledge?.(alert)}
              leadingIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
            >
              Xác nhận
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}

