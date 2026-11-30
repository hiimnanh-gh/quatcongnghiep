import { ArrowRight, Clock, Gauge, Zap } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { LastUpdated } from '@/components/common/LastUpdated';
import { ModeBadge } from '@/components/common/ModeBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { MetricValue } from '@/components/data-display/MetricValue';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { FanActionsMenu } from '@/features/fans/components/list/FanActionsMenu';
import { cn } from '@/utils/cnUtility';

/**
 * Fan grid card displaying actual state, connection, mode, confirmed speed/RPM/power,
 * pending command indicator, and authorized quick actions.
 */
export function FanCard({
  item,
  selected = false,
  canControl = false,
  canStart = false,
  canStop = false,
  onToggleSelect,
  onQuickStart,
  onQuickStop,
}) {
  const navigate = useNavigate();
  const { fan, telemetry, barn, pendingCommand } = item;
  const detailPath = `/fans/${fan.id}`;
  const isOnline = telemetry?.connectionStatus === CONNECTION_STATUS.ONLINE;
  const isOffline = telemetry?.connectionStatus === CONNECTION_STATUS.OFFLINE;

  const handleCardClick = (event) => {
    if (event.target.closest('a, button, input, [role="checkbox"], [data-card-action="true"]')) {
      return;
    }
    navigate(detailPath);
  };

  return (
    <Card
      aria-label={`Quạt ${fan.name}`}
      onClick={handleCardClick}
      className={cn(
        'hover:border-brand-primary/50 transition-interactive cursor-pointer gap-3.5 p-5',
        selected && 'border-brand-primary ring-1 ring-brand-primary/30',
        isOffline && 'border-[var(--status-warning-border)]'
      )}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2.5">
          {canControl && (
            <div data-card-action="true" className="pt-0.5" onClick={(e) => e.stopPropagation()}>
              <Checkbox
                checked={selected}
                onCheckedChange={() => onToggleSelect?.(fan.id)}
                aria-label={`Chọn quạt ${fan.name}`}
              />
            </div>
          )}

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-text-primary truncate text-base font-semibold">{fan.name}</h3>
              <span className="font-mono-tech text-text-muted text-xs">{fan.code}</span>
            </div>
            <p className="text-text-secondary text-xs">
              {barn ? `${barn.name} (${barn.code})` : fan.barnId}
            </p>
          </div>
        </div>

        <FanActionsMenu
          fan={fan}
          canStart={canStart}
          canStop={canStop}
          onViewDetails={() => navigate(detailPath)}
          onQuickStart={() => onQuickStart?.(item)}
          onQuickStop={() => onQuickStop?.(item)}
        />
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={telemetry?.actualOperatingState || 'unknown'} size="sm" />
          <ConnectionIndicator status={telemetry?.connectionStatus || 'unknown'} size="sm" />
          <ModeBadge mode={telemetry?.actualMode || 'UNKNOWN'} size="sm" />
        </div>

        {pendingCommand && (
          <Badge variant="info" className="gap-1 px-2 py-0.5 text-[11px]">
            <Clock className="h-3 w-3" aria-hidden="true" />
            <span>Đang chờ phản hồi ({pendingCommand.commandType})</span>
          </Badge>
        )}

        <div className="grid grid-cols-3 gap-2">
          <div className="border-border-default bg-bg-muted/40 rounded-[var(--radius-md)] border p-2">
            <p className="text-text-secondary text-[11px]">Tốc độ</p>
            <div className="mt-0.5">
              <MetricValue
                value={isOnline ? telemetry?.actualSpeed : null}
                unit="%"
                precision={0}
                size="sm"
              />
            </div>
          </div>

          <div className="border-border-default bg-bg-muted/40 rounded-[var(--radius-md)] border p-2">
            <p className="text-text-secondary flex items-center gap-1 text-[11px]">
              <Gauge className="h-3 w-3" aria-hidden="true" />
              <span>RPM</span>
            </p>
            <div className="mt-0.5">
              <MetricValue
                value={isOnline && fan.capabilities?.supportsRpmMeasurement ? telemetry?.rpm : null}
                precision={0}
                size="sm"
              />
            </div>
          </div>

          <div className="border-border-default bg-bg-muted/40 rounded-[var(--radius-md)] border p-2">
            <p className="text-text-secondary flex items-center gap-1 text-[11px]">
              <Zap className="h-3 w-3" aria-hidden="true" />
              <span>Công suất</span>
            </p>
            <div className="mt-0.5">
              <MetricValue
                value={
                  isOnline && fan.capabilities?.supportsPowerMeasurement ? telemetry?.power : null
                }
                unit="kW"
                precision={2}
                size="sm"
              />
            </div>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-2 pt-3">
        <LastUpdated timestamp={telemetry?.timestamp} showLabel={false} />

        <Button asChild variant="ghost" size="sm">
          <Link to={detailPath} className="inline-flex items-center gap-1 text-xs">
            <span>Xem chi tiết</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
