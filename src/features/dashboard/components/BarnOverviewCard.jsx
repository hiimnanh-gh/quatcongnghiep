import { AlertTriangle, ArrowRight, Droplets, Fan, Thermometer } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { LastUpdated } from '@/components/common/LastUpdated';
import { ModeBadge } from '@/components/common/ModeBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { MetricValue } from '@/components/data-display/MetricValue';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { DEVICE_STATUS } from '@/constants/deviceStatus';
import { formatFanRatio, getLivestockLabel } from '@/features/dashboard/utils/dashboardFormatters';
import { cn } from '@/utils/cnUtility';

function getCompactFanColor(telemetry) {
  if (!telemetry || telemetry.connectionStatus === CONNECTION_STATUS.UNKNOWN) {
    return 'bg-[var(--status-unknown)] text-white';
  }
  if (telemetry.connectionStatus === CONNECTION_STATUS.OFFLINE) {
    return 'bg-[var(--status-offline)] text-white';
  }
  if (telemetry.connectionStatus !== CONNECTION_STATUS.ONLINE) {
    return 'bg-[var(--status-warning)] text-white';
  }
  switch (telemetry.actualOperatingState) {
    case DEVICE_STATUS.RUNNING:
      return 'bg-[var(--status-running)] text-white';
    case DEVICE_STATUS.STARTING:
    case DEVICE_STATUS.STOPPING:
      return 'bg-[var(--status-starting)] text-white';
    case DEVICE_STATUS.FAULT:
      return 'bg-[var(--status-fault)] text-white';
    case DEVICE_STATUS.STOPPED:
      return 'bg-[var(--status-stopped)] text-white';
    default:
      return 'bg-[var(--status-unknown)] text-white';
  }
}

/**
 * Reusable barn overview card navigating to /barns/:barnId.
 */
export function BarnOverviewCard({ item }) {
  const navigate = useNavigate();
  const {
    barn,
    connectionStatus,
    fans = [],
    runningFanCount,
    totalFanCount,
    currentTemperature,
    currentHumidity,
    unresolvedAlertCount,
    lastUpdatedAt,
  } = item;

  const detailPath = `/barns/${barn.id}`;
  const isOffline = connectionStatus === CONNECTION_STATUS.OFFLINE;

  const handleCardKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      navigate(detailPath);
    }
  };

  return (
    <Card
      role="article"
      tabIndex={0}
      aria-label={`Tổng quan ${barn.name}`}
      onClick={() => navigate(detailPath)}
      onKeyDown={handleCardKeyDown}
      className={cn(
        'hover:border-brand-primary/50 focus-visible:ring-brand-primary transition-interactive cursor-pointer gap-4 p-5 focus-visible:ring-2 focus-visible:outline-none',
        isOffline && 'border-[var(--status-warning-border)]'
      )}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-text-primary truncate text-base font-semibold">{barn.name}</h3>
            <span className="font-mono-tech text-text-muted text-xs">{barn.code}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {barn.livestockType && (
              <Badge variant="outline" className="px-2 py-0.5 text-[11px]">
                {getLivestockLabel(barn.livestockType)}
              </Badge>
            )}
            <ModeBadge mode={barn.operationMode} size="sm" />
          </div>
        </div>

        <StatusBadge status={connectionStatus} size="sm" />
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="border-border-default bg-bg-muted/40 rounded-[var(--radius-md)] border p-2.5">
            <p className="text-text-secondary flex items-center gap-1 text-xs">
              <Thermometer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Nhiệt độ</span>
            </p>
            <div className="mt-1">
              <MetricValue value={currentTemperature} unit="°C" precision={1} size="sm" />
            </div>
          </div>

          <div className="border-border-default bg-bg-muted/40 rounded-[var(--radius-md)] border p-2.5">
            <p className="text-text-secondary flex items-center gap-1 text-xs">
              <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Độ ẩm</span>
            </p>
            <div className="mt-1">
              <MetricValue value={currentHumidity} unit="%" precision={1} size="sm" />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-text-secondary inline-flex items-center gap-1.5 font-medium">
              <Fan className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Quạt đang chạy</span>
            </span>
            <span className="font-mono-tech text-text-primary font-semibold">
              {formatFanRatio(runningFanCount, totalFanCount)} quạt
            </span>
          </div>

          {fans.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5" aria-label="Trạng thái từng quạt">
              {fans.map(({ fan, telemetry }) => {
                const statusLabel =
                  telemetry?.connectionStatus === CONNECTION_STATUS.OFFLINE
                    ? 'Ngoại tuyến'
                    : telemetry?.actualOperatingState || 'unknown';
                return (
                  <span
                    key={fan.id}
                    title={`${fan.code}: ${statusLabel}`}
                    className={cn(
                      'inline-flex h-6 w-6 items-center justify-center rounded-[var(--radius-sm)]',
                      getCompactFanColor(telemetry)
                    )}
                  >
                    <Fan className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="sr-only">
                      {fan.code}: {statusLabel}
                    </span>
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-2 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          {unresolvedAlertCount > 0 ? (
            <Badge variant="warning" className="gap-1 px-2 py-0.5 text-[11px]">
              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
              <span>{unresolvedAlertCount} cảnh báo</span>
            </Badge>
          ) : (
            <LastUpdated timestamp={lastUpdatedAt} />
          )}
        </div>

        <Button asChild variant="ghost" size="sm" onClick={(event) => event.stopPropagation()}>
          <Link to={detailPath} className="inline-flex items-center gap-1 text-xs">
            <span>Xem chi tiết</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
