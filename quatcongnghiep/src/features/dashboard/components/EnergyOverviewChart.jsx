import { useMemo } from 'react';
import { ArrowRight, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { BarComparisonChart } from '@/components/charts/BarComparisonChart';
import { TimeSeriesChart } from '@/components/charts/TimeSeriesChart';
import { CardContainer } from '@/components/data-display/CardContainer';
import { MetricValue } from '@/components/data-display/MetricValue';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useDashboardEnergyHistory } from '@/features/dashboard/hooks/useDashboardOverview';
import {
  formatTimeAxisTick,
  getTimeRangeLabel,
} from '@/features/dashboard/utils/dashboardFormatters';

/**
 * Energy overview separating instantaneous power (kW) from accumulated energy (kWh)
 * and reporting barns/devices without power monitoring capabilities.
 */
export function EnergyOverviewChart({
  energyOverview,
  barns = [],
  timeRange = '24h',
  summaryLoading = false,
  summaryError = false,
  onRetrySummary,
}) {
  const monitoredBarns = useMemo(() => {
    const monitoredIds = new Set(
      (energyOverview?.byBarn || [])
        .filter((item) => item.hasPowerMonitoring)
        .map((item) => item.barnId)
    );
    return barns.filter((b) => monitoredIds.has(b.id));
  }, [barns, energyOverview]);

  const historyQuery = useDashboardEnergyHistory({
    barns: monitoredBarns,
    timeRange,
  });

  const comparisonData = useMemo(() => {
    return (energyOverview?.byBarn || [])
      .filter((item) => item.hasPowerMonitoring && item.energyKwh !== null)
      .map((item) => ({
        barnName: item.barnName,
        energyKwh: item.energyKwh,
      }));
  }, [energyOverview]);

  const historicalChart = useMemo(() => {
    const rowMap = new Map();
    historyQuery.barnEnergyHistories.forEach(({ barnId, points }) => {
      for (const point of points) {
        if (!point.timestamp) continue;
        if (!rowMap.has(point.timestamp)) {
          rowMap.set(point.timestamp, { timestamp: point.timestamp });
        }
        rowMap.get(point.timestamp)[barnId] = point.energyKwh;
      }
    });
    const data = Array.from(rowMap.values()).sort(
      (a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp)
    );
    const series = monitoredBarns.map((barn, idx) => ({
      key: barn.id,
      label: barn.name,
      color: `var(--chart-${(idx % 6) + 1})`,
      unit: 'kWh',
    }));
    return { data, series };
  }, [historyQuery.barnEnergyHistories, monitoredBarns]);

  if (summaryError) {
    return (
      <ErrorState
        title="Không thể tải dữ liệu điện năng"
        description="Các phần khác của trang tổng quan vẫn hoạt động bình thường."
        onRetry={onRetrySummary}
      />
    );
  }

  return (
    <CardContainer
      title="Tổng quan điện năng"
      description="Tách biệt công suất tức thời (kW) và điện năng tiêu thụ tích lũy (kWh)"
      icon={<Zap className="h-4 w-4" />}
      actions={
        <Button asChild variant="ghost" size="sm">
          <Link to={ROUTE_PATHS.ENERGY} className="inline-flex items-center gap-1">
            <span>Chi tiết điện năng</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="border-border-default bg-bg-muted/40 rounded-[var(--radius-md)] border p-3.5">
            <p className="text-text-secondary text-xs font-medium">Công suất tức thời hiện tại</p>
            <div className="mt-1">
              <MetricValue
                value={summaryLoading ? null : energyOverview?.totalPowerKw}
                unit="kW"
                precision={2}
                size="md"
              />
            </div>
            <p className="text-text-muted mt-1 text-[11px]">
              {energyOverview?.powerCapableFanCount || 0}/{energyOverview?.totalFanCount || 0} quạt
              có đo công suất
            </p>
          </div>

          <div className="border-border-default bg-bg-muted/40 rounded-[var(--radius-md)] border p-3.5">
            <p className="text-text-secondary text-xs font-medium">Điện năng tiêu thụ hôm nay</p>
            <div className="mt-1">
              <MetricValue
                value={summaryLoading ? null : energyOverview?.totalEnergyKwh}
                unit="kWh"
                precision={1}
                size="md"
              />
            </div>
            <p className="text-text-muted mt-1 text-[11px]">Sản lượng điện tích lũy trong ngày</p>
          </div>
        </div>

        {(energyOverview?.barnsWithoutMonitoring?.length || 0) > 0 && (
          <div className="border-border-default bg-bg-muted/30 flex flex-wrap items-center gap-2 rounded-[var(--radius-md)] border px-3 py-2 text-xs">
            <span className="text-text-secondary font-medium">Chưa hỗ trợ đo điện năng:</span>
            {energyOverview.barnsWithoutMonitoring.map((item) => (
              <Badge key={item.barnId} variant="neutral" className="text-[11px]">
                {item.barnName} — Không có dữ liệu
              </Badge>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <BarComparisonChart
            title="So sánh điện năng theo chuồng"
            data={comparisonData}
            xKey="barnName"
            series={[{ key: 'energyKwh', label: 'Điện năng hôm nay', color: 'var(--chart-2)' }]}
            yUnit="kWh"
            loading={summaryLoading}
            height={220}
          />

          {historyQuery.isError ? (
            <ErrorState title="Không thể tải lịch sử điện năng" onRetry={historyQuery.refetch} />
          ) : (
            <TimeSeriesChart
              title={`Lịch sử tiêu thụ (${getTimeRangeLabel(timeRange)})`}
              data={historicalChart.data}
              series={historicalChart.series}
              xFormatter={(ts) => formatTimeAxisTick(ts, timeRange)}
              yUnit="kWh"
              loading={historyQuery.isLoading}
              height={220}
            />
          )}
        </div>
      </div>
    </CardContainer>
  );
}
