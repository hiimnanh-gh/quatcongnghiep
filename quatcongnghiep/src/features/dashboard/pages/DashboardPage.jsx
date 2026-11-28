import { StaleDataBanner } from '@/components/feedback/StaleDataBanner';
import { BarnOverviewGrid } from '@/features/dashboard/components/BarnOverviewGrid';
import { DashboardFilters } from '@/features/dashboard/components/DashboardFilters';
import { DashboardHeader } from '@/features/dashboard/components/DashboardHeader';
import { DashboardKpiGrid } from '@/features/dashboard/components/DashboardKpiGrid';
import { DashboardSkeleton } from '@/features/dashboard/components/DashboardSkeleton';
import { EnergyOverviewChart } from '@/features/dashboard/components/EnergyOverviewChart';
import { EnvironmentOverviewChart } from '@/features/dashboard/components/EnvironmentOverviewChart';
import { FanStatusOverview } from '@/features/dashboard/components/FanStatusOverview';
import { GatewayOverview } from '@/features/dashboard/components/GatewayOverview';
import { RecentActivities } from '@/features/dashboard/components/RecentActivities';
import { RecentAlerts } from '@/features/dashboard/components/RecentAlerts';
import { useDashboardFilters } from '@/features/dashboard/hooks/useDashboardFilters';
import { useDashboardMetrics } from '@/features/dashboard/hooks/useDashboardMetrics';
import { useDashboardOverview } from '@/features/dashboard/hooks/useDashboardOverview';

/**
 * Main Dashboard Overview page composing independent, service-backed monitoring sections.
 */
export function DashboardPage() {
  const filters = useDashboardFilters();
  const overview = useDashboardOverview({
    farmId: filters.selectedFarmId,
    barnId: filters.selectedBarnId,
  });

  const metrics = useDashboardMetrics({
    overview,
    farmId: filters.selectedFarmId,
    barnId: filters.selectedBarnId,
  });

  if (overview.isCoreLoading) {
    return (
      <div className="space-y-6">
        <DashboardHeader
          selectedFarm={metrics.selectedFarm}
          lastValidTimestamp={metrics.lastValidTimestamp}
          isRefreshing={overview.isRefreshing}
          onRefresh={overview.refetchAll}
        />
        <DashboardSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DashboardHeader
        selectedFarm={metrics.selectedFarm}
        lastValidTimestamp={metrics.lastValidTimestamp}
        isRefreshing={overview.isRefreshing}
        onRefresh={overview.refetchAll}
      />

      <DashboardFilters
        farms={metrics.farms}
        selectedFarmId={filters.selectedFarmId}
        onFarmChange={filters.setSelectedFarmId}
        barns={metrics.farmBarns}
        selectedBarnId={filters.selectedBarnId}
        onBarnChange={filters.setSelectedBarnId}
        timeRange={filters.timeRange}
        onTimeRangeChange={filters.setTimeRange}
      />

      {metrics.hasStaleData && (
        <StaleDataBanner
          lastValidAt={metrics.lastValidTimestamp}
          message="Một số thiết bị hoặc cảm biến đang ngoại tuyến hoặc dữ liệu đã cũ. Các chỉ số trung bình chỉ tính từ mẫu hợp lệ."
          onRefresh={overview.refetchAll}
        />
      )}

      <DashboardKpiGrid
        kpis={metrics.kpis}
        loading={overview.isCoreLoading}
        energyLoading={overview.energyQuery.isLoading && !overview.energyQuery.data}
        energyError={overview.energyQuery.isError}
        alertsLoading={overview.alertsQuery.isLoading && !overview.alertsQuery.data}
        alertsError={overview.alertsQuery.isError}
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-8">
          <EnvironmentOverviewChart
            barns={metrics.scopedBarns}
            sensors={metrics.scopedSensors}
            barnIdsSet={metrics.scopedBarnIds}
            automationRules={metrics.automationRules}
            timeRange={filters.timeRange}
          />
        </div>
        <div className="min-w-0 xl:col-span-4">
          <FanStatusOverview
            fanDistribution={metrics.fanDistribution}
            loading={
              (overview.fansQuery.isLoading && !overview.fansQuery.data) ||
              (overview.fanTelemetryQuery.isLoading && !overview.fanTelemetryQuery.data)
            }
            isError={overview.fansQuery.isError || overview.fanTelemetryQuery.isError}
            onRetry={overview.refetchAll}
          />
        </div>
      </div>

      <BarnOverviewGrid
        items={metrics.barnCards}
        isError={overview.barnsQuery.isError}
        onRetry={overview.barnsQuery.refetch}
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-8">
          <EnergyOverviewChart
            energyOverview={metrics.energyOverview}
            barns={metrics.scopedBarns}
            timeRange={filters.timeRange}
            summaryLoading={overview.energyQuery.isLoading && !overview.energyQuery.data}
            summaryError={overview.energyQuery.isError}
            onRetrySummary={overview.energyQuery.refetch}
          />
        </div>
        <div className="min-w-0 xl:col-span-4">
          <GatewayOverview
            gatewayItems={metrics.gatewayItems}
            loading={overview.gatewaysQuery.isLoading && !overview.gatewaysQuery.data}
            isError={overview.gatewaysQuery.isError}
            onRetry={overview.gatewaysQuery.refetch}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <RecentAlerts
          alerts={metrics.recentAlerts}
          loading={overview.alertsQuery.isLoading && !overview.alertsQuery.data}
          isError={overview.alertsQuery.isError}
          onRetry={overview.alertsQuery.refetch}
        />
        <RecentActivities
          activities={metrics.recentActivities}
          loading={overview.auditLogsQuery.isLoading && !overview.auditLogsQuery.data}
          isError={overview.auditLogsQuery.isError}
          onRetry={overview.auditLogsQuery.refetch}
        />
      </div>
    </div>
  );
}

export default DashboardPage;
