import { useMemo } from 'react';
import { DonutChart } from '@/components/charts/DonutChart';

/**
 * Proportional kWh distribution across barns using DonutChart.
 */
export function EnergyDistributionChart({ barnComparisons = [], loading = false }) {
  const data = useMemo(() => {
    const colors = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)'];
    return barnComparisons
      .filter((b) => typeof b.totalEnergyKwh === 'number' && b.totalEnergyKwh > 0)
      .map((b, idx) => ({
        name: b.label,
        value: b.totalEnergyKwh,
        color: colors[idx % colors.length],
      }));
  }, [barnComparisons]);

  return (
    <DonutChart
      title="Phân bổ điện năng theo chuồng (kWh)"
      description="Tỷ trọng tiêu thụ điện giữa các chuồng trong kỳ báo cáo"
      data={data}
      unit="kWh"
      loading={loading}
      height={260}
    />
  );
}
