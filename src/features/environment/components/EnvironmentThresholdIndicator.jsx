import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatNumber } from '@/utils/formatNumber';

/**
 * Read-only environmental threshold indicator dependent on configured barn/livestock policy.
 * Never hardcodes universal safety limits.
 */
export function EnvironmentThresholdIndicator({
  threshold,
  thresholdEval,
  scopeStatus = 'unconfigured',
  compact = false,
}) {
  if (scopeStatus === 'per_barn_varies') {
    return (
      <div className="text-text-muted flex items-center gap-1.5 text-xs">
        <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Ngưỡng cấu hình riêng theo từng chuồng và vật nuôi</span>
      </div>
    );
  }

  if (!threshold) {
    return (
      <div className="text-text-muted flex items-center gap-1.5 text-xs">
        <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Chưa cấu hình ngưỡng</span>
      </div>
    );
  }

  const acceptableRange =
    typeof threshold.acceptableMin === 'number' && typeof threshold.acceptableMax === 'number'
      ? `${formatNumber(threshold.acceptableMin)}–${formatNumber(threshold.acceptableMax)} ${threshold.unit}`
      : null;

  const StatusIcon =
    thresholdEval?.level === 'critical'
      ? ShieldAlert
      : thresholdEval?.level === 'warning'
        ? AlertTriangle
        : CheckCircle2;

  return (
    <div className="space-y-1 text-xs">
      <div className="flex flex-wrap items-center gap-1.5">
        {thresholdEval ? (
          <Badge variant={thresholdEval.variant} className="gap-1 px-2 py-0.5 text-[11px]">
            <StatusIcon className="h-3 w-3" aria-hidden="true" />
            <span>{thresholdEval.label}</span>
          </Badge>
        ) : (
          <Badge variant="neutral" className="px-2 py-0.5 text-[11px]">
            Đã cấu hình ngưỡng
          </Badge>
        )}
        {threshold.isSimulatedConfig && (
          <span className="text-text-muted text-[11px]">(Mô phỏng)</span>
        )}
      </div>

      {!compact && (
        <div className="text-text-secondary space-y-0.5">
          {acceptableRange && (
            <p>
              Dải cho phép: <span className="font-mono-tech font-medium">{acceptableRange}</span>
            </p>
          )}
          <div className="text-text-muted flex flex-wrap gap-x-3 gap-y-0.5 text-[11px]">
            {typeof threshold.warningHigh === 'number' && (
              <span>
                Cảnh báo cao:{' '}
                <span className="font-mono-tech">
                  {formatNumber(threshold.warningHigh)} {threshold.unit}
                </span>
              </span>
            )}
            {typeof threshold.criticalHigh === 'number' && (
              <span>
                Nguy hiểm cao:{' '}
                <span className="font-mono-tech">
                  {formatNumber(threshold.criticalHigh)} {threshold.unit}
                </span>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
