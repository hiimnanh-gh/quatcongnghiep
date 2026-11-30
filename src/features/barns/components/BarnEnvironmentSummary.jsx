import { Droplets, Thermometer } from 'lucide-react';
import { MetricValue } from '@/components/data-display/MetricValue';
import { Badge } from '@/components/ui/badge';

/**
 * Compact temperature and humidity summary for a barn card, flagging stale values cleanly.
 */
export function BarnEnvironmentSummary({
  temperature,
  humidity,
  isTempStale = false,
  isHumStale = false,
}) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      <div className="border-border-default bg-bg-muted/40 rounded-[var(--radius-md)] border p-2.5">
        <div className="flex items-center justify-between gap-1">
          <span className="text-text-secondary flex items-center gap-1 text-xs">
            <Thermometer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Nhiệt độ</span>
          </span>
          {isTempStale && (
            <Badge variant="warning" className="px-1.5 py-0 text-[10px]">
              Cũ
            </Badge>
          )}
        </div>
        <div className="mt-1">
          <MetricValue value={temperature} unit="°C" precision={1} size="sm" />
        </div>
      </div>

      <div className="border-border-default bg-bg-muted/40 rounded-[var(--radius-md)] border p-2.5">
        <div className="flex items-center justify-between gap-1">
          <span className="text-text-secondary flex items-center gap-1 text-xs">
            <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Độ ẩm</span>
          </span>
          {isHumStale && (
            <Badge variant="warning" className="px-1.5 py-0 text-[10px]">
              Cũ
            </Badge>
          )}
        </div>
        <div className="mt-1">
          <MetricValue value={humidity} unit="%" precision={1} size="sm" />
        </div>
      </div>
    </div>
  );
}
