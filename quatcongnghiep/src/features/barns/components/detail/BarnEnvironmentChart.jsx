import { useMemo, useState } from 'react';
import { ChartTimeRangeSelector } from '@/components/charts/ChartTimeRangeSelector';
import { TimeSeriesChart } from '@/components/charts/TimeSeriesChart';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MEASUREMENT_UNITS } from '@/constants/measurementUnits';
import { SENSOR_TYPE } from '@/constants/sensorType';
import { useDashboardEnvironmentHistory } from '@/features/dashboard/hooks/useDashboardOverview';
import {
  DASHBOARD_TIME_RANGES,
  formatTimeAxisTick,
  getTimeRangeLabel,
} from '@/features/dashboard/utils/dashboardFormatters';
import { mergeBarnTimeSeries } from '@/features/dashboard/utils/dashboardSelectors';

/**
 * Environmental history chart for a single barn (loaded lazily when Environment tab is active).
 */
export function BarnEnvironmentChart({ barn, sensors = [] }) {
  const [metric, setMetric] = useState(SENSOR_TYPE.TEMPERATURE);
  const [timeRange, setTimeRange] = useState('24h');

  const barnsList = useMemo(() => (barn ? [barn] : []), [barn]);

  const historyQuery = useDashboardEnvironmentHistory({
    barns: barnsList,
    sensors,
    sensorType: metric,
    timeRange,
  });

  const { data, series } = useMemo(
    () => mergeBarnTimeSeries(historyQuery.barnSeriesList),
    [historyQuery.barnSeriesList]
  );

  if (historyQuery.isError) {
    return (
      <ErrorState title="Không thể tải biểu đồ môi trường chuồng" onRetry={historyQuery.refetch} />
    );
  }

  const isTemp = metric === SENSOR_TYPE.TEMPERATURE;

  return (
    <TimeSeriesChart
      title={isTemp ? 'Lịch sử nhiệt độ chuồng' : 'Lịch sử độ ẩm chuồng'}
      description={`Dữ liệu ${getTimeRangeLabel(timeRange)} — khoảng thiếu dữ liệu được giữ trống`}
      data={data}
      series={series}
      xFormatter={(ts) => formatTimeAxisTick(ts, timeRange)}
      yUnit={isTemp ? MEASUREMENT_UNITS.CELSIUS : MEASUREMENT_UNITS.PERCENT}
      loading={historyQuery.isLoading}
      height={260}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Tabs value={metric} onValueChange={setMetric}>
            <TabsList aria-label="Chọn thông số">
              <TabsTrigger value={SENSOR_TYPE.TEMPERATURE}>Nhiệt độ</TabsTrigger>
              <TabsTrigger value={SENSOR_TYPE.HUMIDITY}>Độ ẩm</TabsTrigger>
            </TabsList>
          </Tabs>
          <ChartTimeRangeSelector
            value={timeRange}
            onChange={setTimeRange}
            options={DASHBOARD_TIME_RANGES}
          />
        </div>
      }
    />
  );
}
