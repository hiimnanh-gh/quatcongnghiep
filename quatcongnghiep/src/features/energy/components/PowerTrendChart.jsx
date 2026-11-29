import { TimeSeriesChart } from '@/components/charts/TimeSeriesChart';
import { ErrorState } from '@/components/feedback/ErrorState';
import { formatTimeAxisTick } from '@/features/dashboard/utils/dashboardFormatters';

/**
 * Instantaneous power (kW) trend chart preserving missing-data gaps.
 */
export function PowerTrendChart({
  data = [],
  series = [],
  timeRange = '24h',
  loading = false,
  isError = false,
  onRetry,
}) {
  if (isError) {
    return <ErrorState title="Không thể tải biểu đồ công suất" onRetry={onRetry} />;
  }

  return (
    <TimeSeriesChart
      title="Biểu đồ công suất tức thời (kW)"
      description="Theo dõi công suất điện tức thời theo thời gian — khoảng thiếu dữ liệu được giữ trống."
      data={data}
      series={series}
      xFormatter={(ts) => formatTimeAxisTick(ts, timeRange === 'custom' || timeRange === 'today' ? '7d' : timeRange)}
      yUnit="kW"
      loading={loading}
      height={280}
    />
  );
}
