import { useState } from 'react';
import { ErrorState } from '@/components/feedback/ErrorState';
import { PERMISSIONS } from '@/constants/permissions';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { BarnEnergyComparison } from '@/features/energy/components/BarnEnergyComparison';
import { EnergyConsumptionChart } from '@/features/energy/components/EnergyConsumptionChart';
import { EnergyCostEstimator } from '@/features/energy/components/EnergyCostEstimator';
import { EnergyDataAvailability } from '@/features/energy/components/EnergyDataAvailability';
import { EnergyDeviceTable } from '@/features/energy/components/EnergyDeviceTable';
import { EnergyDistributionChart } from '@/features/energy/components/EnergyDistributionChart';
import { EnergyEfficiencyOverview } from '@/features/energy/components/EnergyEfficiencyOverview';
import { EnergyExportDialog } from '@/features/energy/components/EnergyExportDialog';
import { EnergyFilters } from '@/features/energy/components/EnergyFilters';
import { EnergyHeader } from '@/features/energy/components/EnergyHeader';
import { EnergySummaryCards } from '@/features/energy/components/EnergySummaryCards';
import { FanEnergyComparison } from '@/features/energy/components/FanEnergyComparison';
import { PowerTrendChart } from '@/features/energy/components/PowerTrendChart';
import { useElectricityTariff } from '@/features/energy/hooks/useElectricityTariff';
import { useEnergyFilters } from '@/features/energy/hooks/useEnergyFilters';
import { useEnergyHistory } from '@/features/energy/hooks/useEnergyHistory';
import { useEnergyMetrics } from '@/features/energy/hooks/useEnergyMetrics';
import { useEnergyOverview } from '@/features/energy/hooks/useEnergyOverview';
import { useToast } from '@/hooks/useToast';
import { useFarmStore } from '@/stores/farmStore';

/**
 * Energy Monitoring, Electricity Consumption & Cost Analytics page (/energy).
 */
export function EnergyPage() {
  const selectedFarmId = useFarmStore((s) => s.selectedFarmId);
  const { can } = usePermissions();
  const canExport = can(PERMISSIONS.EXPORT_REPORTS);
  const canEditTariff = can(PERMISSIONS.MANAGE_DEVICES) || can(PERMISSIONS.MANAGE_AUTOMATION);
  const { success } = useToast();

  const filters = useEnergyFilters();
  const { tariff, updateTariff, resetTariff } = useElectricityTariff();
  const [exportOpen, setExportOpen] = useState(false);

  const overview = useEnergyOverview({
    farmId: selectedFarmId,
    barnId: filters.barnId,
  });

  const farms = overview.farmsQuery.data || [];
  const barns = overview.barnsQuery.data || [];
  const fans = overview.fansQuery.data || [];
  const fanTelemetry = overview.telemetryQuery.data || [];
  const energyReadings = overview.energySummaryQuery.data?.readings || [];
  const activeFarm = farms.find((f) => f.id === selectedFarmId) || farms[0] || null;

  const scopedBarnsForHistory = filters.barnId
    ? barns.filter((b) => b.id === filters.barnId)
    : barns;

  const history = useEnergyHistory({
    barns: scopedBarnsForHistory,
    timeRange: filters.timeRange,
    customRange: filters.customRange,
  });

  const metrics = useEnergyMetrics({
    barns,
    fans,
    fanTelemetry,
    energyReadings,
    barnHistories: history.barnHistories,
    filters,
    tariff,
  });

  const coreLoading =
    (overview.fansQuery.isLoading && !overview.fansQuery.data) ||
    (overview.telemetryQuery.isLoading && !overview.telemetryQuery.data) ||
    (overview.energySummaryQuery.isLoading && !overview.energySummaryQuery.data);

  return (
    <div className="space-y-6">
      <EnergyHeader
        farm={activeFarm}
        lastValidTimestamp={metrics.kpis.latestValidTimestamp}
        isRefreshing={overview.isRefreshing}
        onRefresh={overview.refetchAll}
        canExport={canExport}
        onExportClick={() => setExportOpen(true)}
      />

      {overview.barnsQuery.isError && (
        <ErrorState
          title="Không thể tải danh sách chuồng nuôi"
          onRetry={overview.barnsQuery.refetch}
        />
      )}

      <EnergyFilters barns={barns} fans={fans} filters={filters} />

      <EnergySummaryCards kpis={metrics.kpis} loading={coreLoading} />

      <EnergyDataAvailability kpis={metrics.kpis} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <PowerTrendChart
          data={metrics.powerTrend.data}
          series={metrics.powerTrend.series}
          timeRange={filters.timeRange}
          loading={history.isLoading}
          isError={history.isError}
          onRetry={history.refetch}
        />

        <EnergyConsumptionChart
          hourlyData={metrics.energyHourlyTrend.data}
          hourlySeries={metrics.energyHourlyTrend.series}
          dailyData={metrics.dailyEnergyComparison.data}
          dailySeries={metrics.dailyEnergyComparison.series}
          timeRange={filters.timeRange}
          loading={history.isLoading}
          isError={history.isError}
          onRetry={history.refetch}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <BarnEnergyComparison
            barnComparisons={metrics.barnComparisons}
            loading={coreLoading || history.isLoading}
          />
        </div>
        <EnergyDistributionChart
          barnComparisons={metrics.barnComparisons}
          loading={coreLoading || history.isLoading}
        />
      </div>

      <FanEnergyComparison deviceItems={metrics.filteredDeviceItems} loading={coreLoading} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <EnergyCostEstimator
          kpis={metrics.kpis}
          barnComparisons={metrics.barnComparisons}
          tariff={tariff}
          canEditTariff={canEditTariff}
          onSaveTariff={(vals) => {
            const res = updateTariff(vals);
            if (res.success) success('Đã cập nhật đơn giá điện minh họa.');
            return res;
          }}
          onResetTariff={() => {
            resetTariff();
            success('Đã khôi phục đơn giá điện mặc định.');
          }}
        />

        <EnergyEfficiencyOverview efficiency={metrics.efficiency} loading={coreLoading} />
      </div>

      <EnergyDeviceTable
        deviceItems={metrics.filteredDeviceItems}
        loading={coreLoading}
        isError={overview.energySummaryQuery.isError}
        onRetry={overview.energySummaryQuery.refetch}
      />

      <EnergyExportDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        deviceItems={metrics.filteredDeviceItems}
        farm={activeFarm}
        barnId={filters.barnId}
        timeRange={filters.timeRange}
        tariff={tariff}
      />
    </div>
  );
}

export default EnergyPage;
