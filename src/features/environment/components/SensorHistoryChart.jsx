import { useMemo, useState } from 'react';
import { ChartTimeRangeSelector } from '@/components/charts/ChartTimeRangeSelector';
import { TimeSeriesChart } from '@/components/charts/TimeSeriesChart';
import { ErrorState } from '@/components/feedback/ErrorState';
import { formatTimeAxisTick } from '@/features/dashboard/utils/dashboardFormatters';
import { useSensorHistory } from '@/features/environment/hooks/useSensorHistory';
import { computeHistoryStats } from '@/features/environment/utils/environmentSelectors';
import { getSensorTypeMeta } from '@/features/environment/utils/sensorFormatters';
import { formatNumber } from '@/utils/formatNumber';

const DETAIL_TIME_RANGES = [
  { value: '24h', label: '24 giờ' },
  { value: '7d', label: '7 ngày' },
  { value: '30d', label: '30 ngày' },
];

/**
 * Historical time-series chart for a single sensor with min/max/avg stats and thresholds.
 */
export function SensorHistoryChart({ sensor, threshold = null, height = 220 }) {
  const [range, setRange] = useState('24h');
  const historyQuery = useSensorHistory(sensor?.id, range);
  const meta = getSensorTypeMeta(sensor?.type);

  const chartData = useMemo(() => {
    return (historyQuery.data || []).map((pt) => ({
      timestamp: pt.timestamp,
      value: pt.quality === 'valid' ? pt.value : null,
    }));
  }, [historyQuery.data]);

  const stats = useMemo(
    () => computeHistoryStats(historyQuery.data || [], meta.precision),
    [historyQuery.data, meta.precision]
  );

  const referenceLines = useMemo(() => {
    if (!threshold) return [];
    const lines = [];
    if (typeof threshold.warningHigh === 'number') {
      lines.push({
        y: threshold.warningHigh,
        label: `Cảnh báo ${formatNumber(threshold.warningHigh)}`,
        color: 'var(--status-warning-fg)',
      });
    }
    if (typeof threshold.criticalHigh === 'number') {
      lines.push({
        y: threshold.criticalHigh,
        label: `Nguy hiểm ${formatNumber(threshold.criticalHigh)}`,
        color: 'var(--status-fault-fg)',
      });
    }
    return lines;
  }, [threshold]);

  if (historyQuery.isError) {
    return <ErrorState title="Không thể tải lịch sử cảm biến" onRetry={historyQuery.refetch} />;
  }

  return (
    <div className="space-y-2.5">
      <TimeSeriesChart
        title="Lịch sử giá trị đo"
        data={chartData}
        series={[
          {
            key: 'value',
            label: meta.shortLabel,
            color: meta.color,
            unit: sensor?.unit || meta.unit,
          },
        ]}
        referenceLines={referenceLines}
        xFormatter={(ts) => formatTimeAxisTick(ts, range)}
        yUnit={sensor?.unit || meta.unit}
        loading={historyQuery.isLoading}
        height={height}
        actions={
          <ChartTimeRangeSelector
            value={range}
            onChange={setRange}
            options={DETAIL_TIME_RANGES}
          />
        }
      />

      <div className="text-text-secondary flex flex-wrap items-center justify-between gap-2 text-xs">
        <span>
          Min:{' '}
          <strong className="font-mono-tech text-text-primary">
            {stats.min !== null ? `${formatNumber(stats.min, { precision: meta.precision })} ${sensor?.unit || ''}` : '—'}
          </strong>
        </span>
        <span>
          TB:{' '}
          <strong className="font-mono-tech text-text-primary">
            {stats.avg !== null ? `${formatNumber(stats.avg, { precision: meta.precision })} ${sensor?.unit || ''}` : '—'}
          </strong>
        </span>
        <span>
          Max:{' '}
          <strong className="font-mono-tech text-text-primary">
            {stats.max !== null ? `${formatNumber(stats.max, { precision: meta.precision })} ${sensor?.unit || ''}` : '—'}
          </strong>
        </span>
      </div>
    </div>
  );
}
