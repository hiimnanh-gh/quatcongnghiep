import { AlertCircle, CheckCircle2, Clock, WifiOff, Wrench } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { SENSOR_QUALITY } from '@/constants/sensorType';
import { getCalibrationMeta, getQualityMeta } from '@/features/environment/utils/measurementQuality';

/**
 * Semantic indicator combining measurement quality, offline state, and calibration warning.
 */
export function SensorHealthIndicator({
  measurement,
  calibrationStatus,
  showCalibration = true,
}) {
  const qualityMeta = getQualityMeta(measurement?.effectiveQuality);
  const calMeta = getCalibrationMeta(calibrationStatus);

  const QualityIcon = measurement?.isOffline
    ? WifiOff
    : measurement?.effectiveQuality === SENSOR_QUALITY.VALID
      ? CheckCircle2
      : measurement?.effectiveQuality === SENSOR_QUALITY.STALE
        ? Clock
        : AlertCircle;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Badge variant={measurement?.isOffline ? 'destructive' : qualityMeta.variant} className="gap-1 px-2 py-0.5 text-[11px]">
        <QualityIcon className="h-3 w-3" aria-hidden="true" />
        <span>{measurement?.isOffline ? 'Ngoại tuyến' : qualityMeta.label}</span>
      </Badge>

      {showCalibration && calMeta.requiresAttention && (
        <Badge variant={calMeta.variant} className="gap-1 px-2 py-0.5 text-[11px]">
          <Wrench className="h-3 w-3" aria-hidden="true" />
          <span>{calMeta.label}</span>
        </Badge>
      )}
    </div>
  );
}
