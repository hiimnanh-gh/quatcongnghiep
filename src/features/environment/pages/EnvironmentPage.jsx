import { useState } from 'react';
import { ErrorState } from '@/components/feedback/ErrorState';
import { EnvironmentComparisonChart } from '@/features/environment/components/EnvironmentComparisonChart';
import { EnvironmentFilters } from '@/features/environment/components/EnvironmentFilters';
import { EnvironmentHeader } from '@/features/environment/components/EnvironmentHeader';
import { EnvironmentMetricGrid } from '@/features/environment/components/EnvironmentMetricGrid';
import { EnvironmentRecentAlerts } from '@/features/environment/components/EnvironmentRecentAlerts';
import { EnvironmentTrendChart } from '@/features/environment/components/EnvironmentTrendChart';
import { SensorAvailabilitySummary } from '@/features/environment/components/SensorAvailabilitySummary';
import { SensorDetailPanel } from '@/features/environment/components/SensorDetailPanel';
import { SensorGrid } from '@/features/environment/components/SensorGrid';
import { SensorTable } from '@/features/environment/components/SensorTable';
import { useEnvironmentFilters } from '@/features/environment/hooks/useEnvironmentFilters';
import { useEnvironmentMetrics } from '@/features/environment/hooks/useEnvironmentMetrics';
import { useEnvironmentOverview } from '@/features/environment/hooks/useEnvironmentOverview';
import { useFarmStore } from '@/stores/farmStore';

/**
 * Environmental Monitoring and Sensor Management page (/environment).
 * Read-only monitoring composing independent feature components.
 */
export function EnvironmentPage() {
  const selectedFarmId = useFarmStore((s) => s.selectedFarmId);
  const filters = useEnvironmentFilters();
  const [selectedSensorId, setSelectedSensorId] = useState('');

  const overview = useEnvironmentOverview({ farmId: selectedFarmId });
  const farms = overview.farmsQuery.data || [];
  const barns = overview.barnsQuery.data || [];
  const sensors = overview.sensorsQuery.data || [];
  const readings = overview.sensorReadingsQuery.data || [];
  const thresholds = overview.thresholdsQuery.data || [];
  const alerts = overview.alertsQuery.data || [];

  const activeFarm = farms.find((f) => f.id === selectedFarmId) || farms[0] || null;

  const metrics = useEnvironmentMetrics({
    barns,
    sensors,
    readings,
    thresholds,
    alerts,
    filters,
  });

  const sensorsLoading =
    (overview.sensorsQuery.isLoading && !overview.sensorsQuery.data) ||
    (overview.sensorReadingsQuery.isLoading && !overview.sensorReadingsQuery.data);

  return (
    <div className="space-y-6">
      <EnvironmentHeader
        farm={activeFarm}
        lastValidTimestamp={metrics.lastValidTimestamp}
        isRefreshing={overview.isRefreshing}
        onRefresh={overview.refetchAll}
      />

      {overview.barnsQuery.isError && (
        <ErrorState
          title="Không thể tải danh sách chuồng nuôi"
          onRetry={overview.barnsQuery.refetch}
        />
      )}

      <EnvironmentFilters
        barns={barns}
        filters={filters}
        totalCount={metrics.allSensorItems.length}
        filteredCount={metrics.filteredSensors.length}
      />

      <EnvironmentMetricGrid kpis={metrics.kpis} loading={sensorsLoading} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <EnvironmentTrendChart
          barns={metrics.scopedBarns}
          sensors={metrics.scopedSensors}
          thresholds={thresholds}
          selectedBarnId={filters.barnId}
        />

        <EnvironmentComparisonChart
          barns={barns}
          sensors={metrics.farmSensors}
          getBarnComparison={metrics.getBarnComparison}
          loading={sensorsLoading}
        />
      </div>

      <SensorAvailabilitySummary
        availability={metrics.availability}
        loading={sensorsLoading}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className={selectedSensorId ? 'lg:col-span-8' : 'lg:col-span-12'}>
          {filters.viewMode === 'table' ? (
            <SensorTable
              items={metrics.filteredSensors}
              onSelectSensor={setSelectedSensorId}
              loading={sensorsLoading}
              isError={overview.sensorsQuery.isError}
              onRetry={overview.sensorsQuery.refetch}
            />
          ) : (
            <SensorGrid
              items={metrics.filteredSensors}
              selectedSensorId={selectedSensorId}
              onSelectSensor={setSelectedSensorId}
              loading={sensorsLoading}
              isError={overview.sensorsQuery.isError}
              onRetry={overview.sensorsQuery.refetch}
            />
          )}
        </div>

        {selectedSensorId && (
          <div className="lg:col-span-4">
            <SensorDetailPanel
              sensorId={selectedSensorId}
              onClose={() => setSelectedSensorId('')}
            />
          </div>
        )}
      </div>

      <EnvironmentRecentAlerts
        alerts={metrics.environmentalAlerts}
        barns={barns}
        loading={overview.alertsQuery.isLoading && !overview.alertsQuery.data}
        isError={overview.alertsQuery.isError}
        onRetry={overview.alertsQuery.refetch}
      />
    </div>
  );
}

export default EnvironmentPage;
