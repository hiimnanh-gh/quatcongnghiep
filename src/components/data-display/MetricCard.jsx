import { LastUpdated } from '@/components/common/LastUpdated';
import { StatusBadge } from '@/components/common/StatusBadge';
import { MetricValue } from '@/components/data-display/MetricValue';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/utils/cnUtility';

const STATUS_BORDER_CLASSES = {
  normal: 'border-border-default',
  warning: 'border-[var(--status-warning-border)]',
  critical: 'border-[var(--status-fault-border)]',
  stale: 'border-[var(--status-warning-border)]',
};

/**
 * Compact enterprise KPI / telemetry card reusing Card, MetricValue, and Skeleton.
 * @param {object} props
 * @param {string} props.label
 * @param {number|string|null|undefined} [props.value]
 * @param {string} [props.unit]
 * @param {number} [props.precision]
 * @param {import('react').ReactNode} [props.icon]
 * @param {string} [props.description]
 * @param {import('react').ReactNode} [props.trend]
 * @param {'normal'|'warning'|'critical'|'stale'} [props.status]
 * @param {boolean} [props.loading]
 * @param {boolean} [props.unavailable]
 * @param {Date|string|number|null} [props.timestamp]
 * @param {import('react').ReactNode} [props.footer]
 * @param {import('react').ReactNode} [props.actions]
 * @param {string} [props.className]
 */
export function MetricCard({
  label,
  value,
  unit = '',
  precision,
  icon,
  description,
  trend,
  status = 'normal',
  loading = false,
  unavailable = false,
  timestamp,
  footer,
  actions,
  className,
}) {
  const showStatusBadge = status && status !== 'normal';

  return (
    <Card
      className={cn(
        'gap-3 p-5',
        STATUS_BORDER_CLASSES[status] || STATUS_BORDER_CLASSES.normal,
        className
      )}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          {icon && (
            <div className="bg-brand-primary-subtle text-brand-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)]">
              {icon}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-text-secondary truncate text-sm font-medium">{label}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {showStatusBadge && <StatusBadge status={status} size="sm" />}
          {actions}
        </div>
      </CardHeader>

      <CardContent className="space-y-2">
        {loading ? (
          <Skeleton className="h-9 w-32" />
        ) : (
          <MetricValue
            value={unavailable ? null : value}
            unit={unit}
            precision={precision}
            size="lg"
          />
        )}

        {(description || trend) && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            {trend}
            {description && <p className="text-text-muted text-xs">{description}</p>}
          </div>
        )}
      </CardContent>

      {(timestamp || footer) && (
        <CardFooter className="flex flex-wrap items-center justify-between gap-2 pt-3">
          {timestamp ? <LastUpdated timestamp={timestamp} /> : <span />}
          {footer}
        </CardFooter>
      )}
    </Card>
  );
}
