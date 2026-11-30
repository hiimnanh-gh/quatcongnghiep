import { useMemo, useState } from 'react';
import { ChartTimeRangeSelector } from '@/components/charts/ChartTimeRangeSelector';
import { TimeSeriesChart } from '@/components/charts/TimeSeriesChart';
import { ErrorState } from '@/components/feedback/ErrorState';
import {
  DASHBOARD_TIME_RANGES,
  formatTimeAxisTick,
  getTimeRangeLabel,
} from '@/features/dashboard/utils/dashboardFormatters';

/**
 * Historical telemetry chart for a fan (speed % and power kW with missing-data gaps).
 */
export function FanTelemetryChart({
  fan,
  history = [],
  timeRange = '24h',
  onTimeRangeChange,
  loading = false,
  isError = false,
  onRetry,
}) {
  const [selectedMetric, setSelectedMetric] = useState('speed');

  const chartData = useMemo(() => {
    return history.map((item) => ({
      timestamp: item.timestamp,
      actualSpeed: item.actualSpeed,
      power: item.power,
    }));
  }, [history]);

  if (isError) {
    return <ErrorState title="Không thể tải biểu đồ lịch sử quạt" onRetry={onRetry} />;
  }

  const showPower = selectedMetric === 'power' && fan?.capabilities?.supportsPowerMeasurement;
  const series = showPower
    ? [{ key: 'power', label: 'Công suất (kW)', color: 'var(--chart-2)', unit: 'kW' }]
    : [{ key: 'actualSpeed', label: 'Tốc độ (%)', color: 'var(--chart-1)', unit: '%' }];

  return (
    <TimeSeriesChart
      title={showPower ? 'Lịch sử công suất tiêu thụ' : 'Lịch sử tốc độ quạt'}
      description={`Dữ liệu ${getTimeRangeLabel(timeRange)} — khoảng mất kết nối được giữ trống`}
      data={chartData}
      series={series}
      xFormatter={(ts) => formatTimeAxisTick(ts, timeRange)}
      yUnit={showPower ? 'kW' : '%'}
      loading={loading}
      height={260}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {fan?.capabilities?.supportsPowerMeasurement && (
            <div className="border-border-default bg-bg-muted inline-flex rounded-[var(--radius-md)] border p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setSelectedMetric('speed')}
                className={
                  selectedMetric === 'speed'
                    ? 'bg-bg-surface text-text-primary rounded-[var(--radius-sm)] px-2.5 py-1 font-medium shadow-[var(--shadow-sm)]'
                    : 'text-text-secondary px-2.5 py-1'
                }
              >
                Tốc độ (%)
              </button>
              <button
                type="button"
                onClick={() => setSelectedMetric('power')}
                className={
                  selectedMetric === 'power'
                    ? 'bg-bg-surface text-text-primary rounded-[var(--radius-sm)] px-2.5 py-1 font-medium shadow-[var(--shadow-sm)]'
                    : 'text-text-secondary px-2.5 py-1'
                }
              >
                Công suất (kW)
              </button>
            </div>
          )}
          <ChartTimeRangeSelector
            value={timeRange}
            onChange={onTimeRangeChange}
            options={DASHBOARD_TIME_RANGES}
          />
        </div>
      }
    />
  );
}
