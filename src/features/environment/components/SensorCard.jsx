import { Eye, MapPin } from 'lucide-react';
import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { LastUpdated } from '@/components/common/LastUpdated';
import { MetricValue } from '@/components/data-display/MetricValue';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { SensorHealthIndicator } from '@/features/environment/components/SensorHealthIndicator';
import { getCalibrationMeta } from '@/features/environment/utils/measurementQuality';
import {
  getSensorTypeLabel,
  getSensorTypeMeta,
} from '@/features/environment/utils/sensorFormatters';
import { formatDateTime } from '@/utils/formatDateTime';
import { formatNumber } from '@/utils/formatNumber';
import { cn } from '@/utils/cnUtility';

/**
 * Grid card for an environmental sensor displaying current valid reading,
 * quality, calibration status, connection, and View Details trigger.
 */
export function SensorCard({ item, selected = false, onSelect }) {
  const { sensor, reading, barn, measurement, activeAlertCount } = item;
  const meta = getSensorTypeMeta(sensor.type);
  const calMeta = getCalibrationMeta(sensor.calibrationStatus);

  return (
    <Card
      className={cn(
        'gap-3 p-4 transition-interactive',
        selected ? 'border-brand-primary ring-brand-primary/20 ring-2' : 'border-border-default'
      )}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="min-w-0 space-y-0.5">
          <p className="text-text-primary truncate text-sm font-semibold">{sensor.name}</p>
          <p className="font-mono-tech text-text-muted text-xs">{sensor.id}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {activeAlertCount > 0 && (
            <Badge variant="warning" className="px-1.5 py-0.5 text-[10px]">
              {activeAlertCount} cảnh báo
            </Badge>
          )}
          <ConnectionIndicator status={sensor.connectionStatus} size="sm" />
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <MetricValue
            value={measurement.isCurrentValid ? measurement.currentValue : null}
            unit={sensor.unit}
            precision={meta.precision}
            size="lg"
          />
          <Badge variant="neutral" className="px-2 py-0.5 text-[11px]">
            {getSensorTypeLabel(sensor.type)}
          </Badge>
        </div>

        {!measurement.isCurrentValid && (
          <p className="text-text-muted text-xs">
            {measurement.reason}
            {measurement.isStale && measurement.lastKnownValue !== null && (
              <span>
                {' '}
                (Cũ cuối:{' '}
                <span className="font-mono-tech">
                  {formatNumber(measurement.lastKnownValue, { precision: meta.precision })}{' '}
                  {sensor.unit}
                </span>{' '}
                lúc {formatDateTime(measurement.lastKnownTimestamp)})
              </span>
            )}
          </p>
        )}

        <SensorHealthIndicator
          measurement={measurement}
          calibrationStatus={sensor.calibrationStatus}
        />

        <div className="text-text-secondary space-y-1 text-xs">
          <p>
            Chuồng: <span className="text-text-primary font-medium">{barn?.name || sensor.barnId}</span>
          </p>
          <p className="flex items-center gap-1">
            <MapPin className="text-text-muted h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{sensor.location}</span>
          </p>
          <p>
            Hiệu chuẩn: <span className="font-medium">{calMeta.label}</span>
          </p>
        </div>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-2 pt-2">
        <LastUpdated timestamp={reading?.timestamp} showLabel={false} />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onSelect?.(sensor.id)}
          leadingIcon={<Eye className="h-3.5 w-3.5" />}
        >
          Xem chi tiết
        </Button>
      </CardFooter>
    </Card>
  );
}
