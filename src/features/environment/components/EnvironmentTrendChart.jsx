import { useMemo, useState } from 'react';
import { ChartTimeRangeSelector } from '@/components/charts/ChartTimeRangeSelector';
import { TimeSeriesChart } from '@/components/charts/TimeSeriesChart';
import { ErrorState } from '@/components/feedback/ErrorState';
import { DateRangeFilter } from '@/components/filters/DateRangeFilter';
import { FilterSelect } from '@/components/filters/FilterSelect';
import { SENSOR_TYPE } from '@/constants/sensorType';
import { formatTimeAxisTick } from '@/features/dashboard/utils/dashboardFormatters';
import { useEnvironmentHistorySeries } from '@/features/environment/hooks/useEnvironmentOverview';
import {
  computeHistoryStats,
  mergeMultiSensorSeries,
  resolveScopedThreshold,
} from '@/features/environment/utils/environmentSelectors';
import {
  ENVIRONMENT_TIME_RANGES,
  getSensorTypeMeta,
  ORDERED_SENSOR_TYPES,
} from '@/features/environment/utils/sensorFormatters';
import { formatNumber } from '@/utils/formatNumber';

/**
 * Environmental historical time-series chart with single-unit metric switching,
 * multi-barn/sensor series, threshold reference lines, and min/max/avg statistics.
 */
export function EnvironmentTrendChart({
  barns = [],
  sensors = [],
  thresholds = [],
  selectedBarnId = '',
}) {
  const [metric, setMetric] = useState(SENSOR_TYPE.TEMPERATURE);
  const [timeRange, setTimeRange] = useState('24h');
  const [customRange, setCustomRange] = useState({ from: '2026-11-22', to: '2026-11-29' });

  const availableMetricOptions = useMemo(() => {
    const installedTypes = new Set(sensors.map((s) => s.type));
    const types = ORDERED_SENSOR_TYPES.filter((t) => installedTypes.has(t));
    return (types.length > 0 ? types : [SENSOR_TYPE.TEMPERATURE, SENSOR_TYPE.HUMIDITY]).map(
      (t) => ({
        value: t,
        label: `${getSensorTypeMeta(t).shortLabel} (${getSensorTypeMeta(t).unit})`,
      })
    );
  }, [sensors]);

  const activeMetric = availableMetricOptions.some((o) => o.value === metric)
    ? metric
    : availableMetricOptions[0]?.value || SENSOR_TYPE.TEMPERATURE;

  const meta = getSensorTypeMeta(activeMetric);

  const historyQuery = useEnvironmentHistorySeries({
    barns,
    sensors,
    sensorType: activeMetric,
    timeRange,
    customRange,
  });

  const { data, series } = useMemo(
    () => mergeMultiSensorSeries(historyQuery.seriesEntries, barns),
    [historyQuery.seriesEntries, barns]
  );

  const stats = useMemo(() => {
    const allPoints = historyQuery.seriesEntries.flatMap((entry) => entry.points || []);
    return computeHistoryStats(allPoints, meta.precision);
  }, [historyQuery.seriesEntries, meta.precision]);

  const { threshold } = useMemo(
    () => resolveScopedThreshold(thresholds, activeMetric, selectedBarnId),
    [thresholds, activeMetric, selectedBarnId]
  );

  const referenceLines = useMemo(() => {
    if (!threshold) return [];
    const lines = [];
    if (typeof threshold.warningHigh === 'number') {
      lines.push({
        y: threshold.warningHigh,
        label: `Cảnh báo ${formatNumber(threshold.warningHigh)} ${threshold.unit}`,
        color: 'var(--status-warning-fg)',
      });
    }
    if (typeof threshold.criticalHigh === 'number') {
      lines.push({
        y: threshold.criticalHigh,
        label: `Nguy hiểm ${formatNumber(threshold.criticalHigh)} ${threshold.unit}`,
        color: 'var(--status-fault-fg)',
      });
    }
    return lines;
  }, [threshold]);

  if (historyQuery.isError) {
    return (
      <ErrorState
        title="Không thể tải biểu đồ lịch sử môi trường"
        onRetry={historyQuery.refetch}
      />
    );
  }

  return (
    <div className="space-y-3">
      <TimeSeriesChart
        title={`Diễn biến ${meta.label.toLowerCase()} theo thời gian`}
        description={`Đơn vị ${meta.unit} — Các khoảng thiếu dữ liệu được giữ trống, không nội suy giả lập.`}
        data={data}
        series={series}
        referenceLines={referenceLines}
        xFormatter={(ts) => formatTimeAxisTick(ts, timeRange === 'custom' ? '7d' : timeRange)}
        yUnit={meta.unit}
        loading={historyQuery.isLoading}
        height={300}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <FilterSelect
              ariaLabel="Chọn thông số biểu đồ"
              includeAll={false}
              value={activeMetric}
              onChange={setMetric}
              options={availableMetricOptions}
              className="w-44"
            />
            <ChartTimeRangeSelector
              value={timeRange}
              onChange={setTimeRange}
              options={ENVIRONMENT_TIME_RANGES}
            />
          </div>
        }
      />

      {timeRange === 'custom' && (
        <div className="border-border-default bg-bg-surface flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border px-4 py-2.5">
          <span className="text-text-secondary text-xs font-medium">Khoảng ngày tùy chọn:</span>
          <DateRangeFilter value={customRange} onChange={setCustomRange} />
        </div>
      )}

      <div className="border-border-default bg-bg-surface flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span>
            Thấp nhất:{' '}
            <strong className="font-mono-tech">
              {stats.min !== null ? `${formatNumber(stats.min, { precision: meta.precision })} ${meta.unit}` : '—'}
            </strong>
          </span>
          <span>
            Trung bình:{' '}
            <strong className="font-mono-tech">
              {stats.avg !== null ? `${formatNumber(stats.avg, { precision: meta.precision })} ${meta.unit}` : '—'}
            </strong>
          </span>
          <span>
            Cao nhất:{' '}
            <strong className="font-mono-tech">
              {stats.max !== null ? `${formatNumber(stats.max, { precision: meta.precision })} ${meta.unit}` : '—'}
            </strong>
          </span>
        </div>
        <span className="text-text-muted">
          Mẫu hợp lệ: <span className="font-mono-tech">{stats.validPointCount}</span> /{' '}
          <span className="font-mono-tech">{stats.totalPointCount}</span>
        </span>
      </div>
    </div>
  );
}
