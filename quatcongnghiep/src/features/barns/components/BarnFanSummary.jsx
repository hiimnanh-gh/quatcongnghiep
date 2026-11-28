import { Fan } from 'lucide-react';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { DEVICE_STATUS } from '@/constants/deviceStatus';
import { formatFanRatio } from '@/features/dashboard/utils/dashboardFormatters';
import { cn } from '@/utils/cnUtility';

function getFanIndicatorStyle(telemetry) {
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
 * Compact fan count ratio and per-fan status icons without physical control buttons.
 */
export function BarnFanSummary({ fans = [], runningFanCount = 0, totalFanCount = 0 }) {
  return (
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

      {fans.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5" aria-label="Trạng thái từng quạt">
          {fans.map(({ fan, telemetry }) => {
            const label =
              telemetry?.connectionStatus === CONNECTION_STATUS.OFFLINE
                ? 'Ngoại tuyến'
                : telemetry?.actualOperatingState || 'unknown';
            return (
              <span
                key={fan.id}
                title={`${fan.code}: ${label}`}
                className={cn(
                  'inline-flex h-6 w-6 items-center justify-center rounded-[var(--radius-sm)]',
                  getFanIndicatorStyle(telemetry)
                )}
              >
                <Fan className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only">
                  {fan.code}: {label}
                </span>
              </span>
            );
          })}
        </div>
      ) : (
        <p className="text-text-muted text-xs">Chưa có quạt gán cho chuồng này</p>
      )}
    </div>
  );
}
