import { useState } from 'react';
import { AreaTrendChart } from '@/components/charts/AreaTrendChart';
import { BarComparisonChart } from '@/components/charts/BarComparisonChart';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatTimeAxisTick } from '@/features/dashboard/utils/dashboardFormatters';

/**
 * Accumulated energy consumption chart (kWh) supporting hourly and daily views.
 */
export function EnergyConsumptionChart({
  hourlyData = [],
  hourlySeries = [],
  dailyData = [],
  dailySeries = [],
  timeRange = '24h',
  loading = false,
  isError = false,
  onRetry,
}) {
  const [granularity, setGranularity] = useState(
    timeRange === '7d' || timeRange === '30d' ? 'daily' : 'hourly'
  );

  if (isError) {
    return <ErrorState title="Không thể tải biểu đồ điện năng tiêu thụ" onRetry={onRetry} />;
  }

  const selector = (
    <Tabs value={granularity} onValueChange={setGranularity}>
      <TabsList aria-label="Chọn chu kỳ tổng hợp điện năng">
        <TabsTrigger value="hourly">Theo giờ</TabsTrigger>
        <TabsTrigger value="daily">Theo ngày</TabsTrigger>
      </TabsList>
    </Tabs>
  );

  if (granularity === 'daily') {
    return (
      <BarComparisonChart
        title="Điện năng tiêu thụ theo ngày (kWh)"
        description="Tổng hợp điện năng tích lũy theo ngày tại múi giờ trang trại."
        data={dailyData}
        xKey="label"
        series={dailySeries}
        yUnit="kWh"
        loading={loading}
        height={280}
        actions={selector}
      />
    );
  }

  return (
    <AreaTrendChart
      title="Điện năng tiêu thụ theo khoảng thời gian (kWh)"
      description="Sản lượng điện năng tích lũy theo từng khung giờ."
      data={hourlyData}
      series={hourlySeries}
      xFormatter={(ts) => formatTimeAxisTick(ts, timeRange === 'today' ? '24h' : timeRange)}
      yUnit="kWh"
      loading={loading}
      height={280}
      actions={selector}
    />
  );
}
