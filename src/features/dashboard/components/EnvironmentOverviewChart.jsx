import { useMemo, useState } from 'react';
import { TimeSeriesChart } from '@/components/charts/TimeSeriesChart';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MEASUREMENT_UNITS } from '@/constants/measurementUnits';
import { SENSOR_TYPE } from '@/constants/sensorType';
import { useDashboardEnvironmentHistory } from '@/features/dashboard/hooks/useDashboardOverview';
import {
  formatTimeAxisTick,
  getTimeRangeLabel,
} from '@/features/dashboard/utils/dashboardFormatters';
import {
  extractConfiguredThresholds,
  mergeBarnTimeSeries,
} from '@/features/dashboard/utils/dashboardSelectors';

/**
 * Multi-barn temperature and humidity historical chart with missing-data gaps and configured thresholds.
 */
export function EnvironmentOverviewChart({
  barns = [],
  sensors = [],
  barnIdsSet,
  automationRules = [],
  timeRange = '24h',
}) {
  const [activeMetric, setActiveMetric] = useState(SENSOR_TYPE.TEMPERATURE);

  const historyQuery = useDashboardEnvironmentHistory({
    barns,
    sensors,
    sensorType: activeMetric,
    timeRange,
  });

  const { data, series } = useMemo(
    () => mergeBarnTimeSeries(historyQuery.barnSeriesList),
    [historyQuery.barnSeriesList]
  );

  const referenceLines = useMemo(
    () => extractConfiguredThresholds(automationRules, activeMetric, barnIdsSet),
    [automationRules, activeMetric, barnIdsSet]
  );

  const isTemperature = activeMetric === SENSOR_TYPE.TEMPERATURE;
  const yUnit = isTemperature ? MEASUREMENT_UNITS.CELSIUS : MEASUREMENT_UNITS.PERCENT;

  if (historyQuery.isError) {
    return (
      <ErrorState
        title="Không thể tải biểu đồ môi trường"
        description="Dữ liệu lịch sử nhiệt độ và độ ẩm chưa sẵn sàng."
        onRetry={historyQuery.refetch}
      />
    );
  }

  return (
    <TimeSeriesChart
      title={isTemperature ? 'Lịch sử nhiệt độ theo chuồng' : 'Lịch sử độ ẩm theo chuồng'}
      description={`Dữ liệu lịch sử ${getTimeRangeLabel(timeRange)} — khoảng thiếu dữ liệu được giữ trống`}
      data={data}
      series={series}
      referenceLines={referenceLines}
      xFormatter={(ts) => formatTimeAxisTick(ts, timeRange)}
      yUnit={yUnit}
      loading={historyQuery.isLoading}
      height={280}
      actions={
        <Tabs value={activeMetric} onValueChange={setActiveMetric}>
          <TabsList aria-label="Chọn thông số môi trường">
            <TabsTrigger value={SENSOR_TYPE.TEMPERATURE}>Nhiệt độ (°C)</TabsTrigger>
            <TabsTrigger value={SENSOR_TYPE.HUMIDITY}>Độ ẩm (%)</TabsTrigger>
          </TabsList>
        </Tabs>
      }
    />
  );
}
