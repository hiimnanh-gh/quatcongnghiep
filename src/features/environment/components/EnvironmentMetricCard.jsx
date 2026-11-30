import { Activity, Droplets, Gauge, Thermometer, Wind } from 'lucide-react';
import { MetricCard } from '@/components/data-display/MetricCard';
import { Badge } from '@/components/ui/badge';
import { SENSOR_QUALITY, SENSOR_TYPE } from '@/constants/sensorType';
import { EnvironmentThresholdIndicator } from '@/features/environment/components/EnvironmentThresholdIndicator';
import { getQualityMeta } from '@/features/environment/utils/measurementQuality';
import { formatDateTime } from '@/utils/formatDateTime';
import { formatNumber } from '@/utils/formatNumber';

const METRIC_ICONS = Object.freeze({
  [SENSOR_TYPE.TEMPERATURE]: Thermometer,
  [SENSOR_TYPE.HUMIDITY]: Droplets,
  [SENSOR_TYPE.AMMONIA]: Wind,
  [SENSOR_TYPE.CO2]: Activity,
  [SENSOR_TYPE.AIR_VELOCITY]: Wind,
  [SENSOR_TYPE.DIFFERENTIAL_PRESSURE]: Gauge,
});

/**
 * Environmental KPI card reusing MetricCard with strict measurement quality & threshold rules.
 */
export function EnvironmentMetricCard({ kpi, loading = false }) {
  const Icon = METRIC_ICONS[kpi.sensorType] || Thermometer;
  const qualityMeta =
    kpi.qualitySummary === 'unsupported'
      ? { label: 'Chưa lắp đặt', variant: 'neutral' }
      : getQualityMeta(kpi.qualitySummary);

  let cardStatus = 'normal';
  if (kpi.thresholdEval?.cardStatus) {
    cardStatus = kpi.thresholdEval.cardStatus;
  } else if (kpi.qualitySummary === SENSOR_QUALITY.STALE) {
    cardStatus = 'stale';
  } else if (kpi.qualitySummary === SENSOR_QUALITY.INVALID) {
    cardStatus = 'critical';
  }

  let description;
  if (!kpi.hasSensors) {
    description = 'Không có cảm biến trong phạm vi đã chọn';
  } else if (kpi.unavailable) {
    description = 'Không có mẫu đo hợp lệ hiện tại (đã loại trừ dữ liệu cũ/lỗi)';
  } else {
    description = `Trung bình từ ${kpi.validCount}/${kpi.totalSensors} cảm biến hợp lệ`;
  }

  return (
    <MetricCard
      label={kpi.label}
      value={kpi.unavailable ? null : kpi.value}
      unit={kpi.unit}
      precision={kpi.precision}
      unavailable={kpi.unavailable}
      loading={loading}
      status={cardStatus}
      timestamp={kpi.latestValidTimestamp}
      icon={<Icon className="h-4 w-4" />}
      description={description}
      actions={
        <div className="flex items-center gap-1">
          {kpi.isPrimaryMvp && (
            <Badge variant="info" className="px-1.5 py-0.5 text-[10px]">
              Chính
            </Badge>
          )}
          <Badge variant={qualityMeta.variant} className="px-2 py-0.5 text-[11px]">
            {qualityMeta.label}
          </Badge>
        </div>
      }
      footer={
        <div className="w-full space-y-1.5">
          {kpi.unavailable && kpi.latestStaleValue !== null && (
            <p className="text-text-muted text-[11px]">
              Giá trị cũ cuối:{' '}
              <span className="font-mono-tech">
                {formatNumber(kpi.latestStaleValue, { precision: kpi.precision })} {kpi.unit}
              </span>{' '}
              ({formatDateTime(kpi.latestStaleTimestamp)})
            </p>
          )}
          {kpi.hasSensors && (
            <EnvironmentThresholdIndicator
              threshold={kpi.threshold}
              thresholdEval={kpi.thresholdEval}
              scopeStatus={kpi.thresholdScopeStatus}
              compact
            />
          )}
        </div>
      }
    />
  );
}
