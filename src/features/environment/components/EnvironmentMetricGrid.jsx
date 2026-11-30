import { MetricGrid } from '@/components/data-display/MetricGrid';
import { EnvironmentMetricCard } from '@/features/environment/components/EnvironmentMetricCard';

/**
 * Responsive grid of environmental KPI cards (primary Temperature & Humidity + optional metrics).
 */
export function EnvironmentMetricGrid({ kpis = [], loading = false }) {
  return (
    <MetricGrid columns={3}>
      {kpis.map((kpi) => (
        <EnvironmentMetricCard key={kpi.sensorType} kpi={kpi} loading={loading} />
      ))}
    </MetricGrid>
  );
}
