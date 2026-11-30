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
        'gap-1.5 p-3.5 sm:p-4',
        STATUS_BORDER_CLASSES[status] || STATUS_BORDER_CLASSES.normal,
        className
      )}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {icon && (
            <div className="bg-brand-primary-subtle text-brand-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-md)]">
              {icon}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-text-secondary line-clamp-2 text-xs leading-snug font-medium sm:text-sm">
              {label}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {showStatusBadge && <StatusBadge status={status} size="sm" />}
          {actions}
        </div>
      </CardHeader>

      <CardContent className="space-y-1">
        {loading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <MetricValue
            value={unavailable ? null : value}
            unit={unit}
            precision={precision}
            size="md"
          />
        )}

        {(description || trend) && (
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            {trend}
            {description && <p className="text-text-muted text-[11px] leading-snug">{description}</p>}
          </div>
        )}
      </CardContent>

      {(timestamp || footer) && (
        <CardFooter className="flex flex-wrap items-center justify-between gap-2 pt-1.5">
          {timestamp ? <LastUpdated timestamp={timestamp} /> : <span />}
          {footer}
        </CardFooter>
      )}
    </Card>
  );
}
