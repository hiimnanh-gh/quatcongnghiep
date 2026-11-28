import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { ChartTimeRangeSelector } from '@/components/charts/ChartTimeRangeSelector';
import { TimeSeriesChart } from '@/components/charts/TimeSeriesChart';
import { CardContainer } from '@/components/data-display/CardContainer';
import { MetricValue } from '@/components/data-display/MetricValue';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Button } from '@/components/ui/button';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import {
  DASHBOARD_TIME_RANGES,
  formatTimeAxisTick,
  getTimeRangeLabel,
} from '@/features/dashboard/utils/dashboardFormatters';
import { energyService } from '@/features/energy/services/energyService';

/**
 * Barn-specific energy summary and historical consumption chart (lazy-loaded on Energy tab).
 */
export function BarnEnergyOverview({
  barnId,
  hasPowerSupport = false,
  energySummary = null,
  summaryError = false,
  onRetrySummary,
}) {
  const [timeRange, setTimeRange] = useState('24h');

  const historyQuery = useQuery({
    queryKey: queryKeys.energy.history(barnId, timeRange),
    queryFn: ({ signal }) => energyService.getEnergyHistory(barnId, timeRange, { signal }),
    enabled: Boolean(barnId) && hasPowerSupport,
    staleTime: QUERY_STALE_TIMES.HISTORICAL,
  });

  const chartData = useMemo(() => historyQuery.data || [], [historyQuery.data]);

  if (summaryError) {
    return <ErrorState title="Không thể tải dữ liệu điện năng chuồng" onRetry={onRetrySummary} />;
  }

  return (
    <CardContainer
      title="Điện năng chuồng nuôi"
      description="Tách biệt công suất tức thời (kW) và điện năng tiêu thụ tích lũy (kWh)"
      icon={<Zap className="h-4 w-4" />}
      actions={
        <Button asChild variant="ghost" size="sm">
          <Link to={ROUTE_PATHS.ENERGY} className="inline-flex items-center gap-1">
            <span>Xem trang điện năng</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      }
    >
      {!hasPowerSupport ? (
        <EmptyState
          title="Chưa hỗ trợ đo điện năng"
          description="Các thiết bị trong chuồng nuôi này chưa được trang bị cảm biến đo công suất và sản lượng điện."
        />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="border-border-default bg-bg-muted/40 rounded-[var(--radius-md)] border p-3.5">
              <p className="text-text-secondary text-xs font-medium">Công suất hiện tại</p>
              <div className="mt-1">
                <MetricValue
                  value={energySummary?.totalPowerKw}
                  unit="kW"
                  precision={2}
                  size="md"
                />
              </div>
            </div>

            <div className="border-border-default bg-bg-muted/40 rounded-[var(--radius-md)] border p-3.5">
              <p className="text-text-secondary text-xs font-medium">Điện năng hôm nay</p>
              <div className="mt-1">
                <MetricValue
                  value={energySummary?.totalEnergyKwh}
                  unit="kWh"
                  precision={1}
                  size="md"
                />
              </div>
            </div>
          </div>

          {historyQuery.isError ? (
            <ErrorState title="Không thể tải lịch sử điện năng" onRetry={historyQuery.refetch} />
          ) : (
            <TimeSeriesChart
              title={`Lịch sử tiêu thụ (${getTimeRangeLabel(timeRange)})`}
              data={chartData}
              series={[
                {
                  key: 'energyKwh',
                  label: 'Điện năng (kWh)',
                  color: 'var(--chart-2)',
                  unit: 'kWh',
                },
              ]}
              xFormatter={(ts) => formatTimeAxisTick(ts, timeRange)}
              yUnit="kWh"
              loading={historyQuery.isLoading}
              height={240}
              actions={
                <ChartTimeRangeSelector
                  value={timeRange}
                  onChange={setTimeRange}
                  options={DASHBOARD_TIME_RANGES}
                />
              }
            />
          )}
        </div>
      )}
    </CardContainer>
  );
}
