import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarComparisonChart } from '@/components/charts/BarComparisonChart';
import { FilterSelect } from '@/components/filters/FilterSelect';
import {
  formatEnergyKwh,
  formatOperatingHours,
  formatPowerKw,
  formatVnd,
} from '@/features/energy/utils/energyFormatters';

const FAN_SORT_OPTIONS = [
  { value: 'energy', label: 'Điện năng (kWh)' },
  { value: 'power', label: 'Công suất hiện tại (kW)' },
  { value: 'hours', label: 'Giờ vận hành' },
  { value: 'cost', label: 'Chi phí ước tính' },
];

/**
 * Individual fan energy comparison for supported fans with links to FanDetailPage.
 */
export function FanEnergyComparison({ deviceItems = [], loading = false }) {
  const [sortBy, setSortBy] = useState('energy');

  const measurableFans = useMemo(() => {
    const filtered = deviceItems.filter(
      (d) => d.supportsPower && (d.energyKwh !== null || d.currentPowerKw !== null)
    );
    return [...filtered].sort((a, b) => {
      if (sortBy === 'power') return (b.currentPowerKw ?? -1) - (a.currentPowerKw ?? -1);
      if (sortBy === 'hours') return (b.operatingHours ?? -1) - (a.operatingHours ?? -1);
      if (sortBy === 'cost') return (b.estimatedCostVnd ?? -1) - (a.estimatedCostVnd ?? -1);
      return (b.energyKwh ?? -1) - (a.energyKwh ?? -1);
    });
  }, [deviceItems, sortBy]);

  const chartRows = useMemo(
    () =>
      measurableFans.map((item) => ({
        label: item.fan.code,
        energyKwh: item.energyKwh,
      })),
    [measurableFans]
  );

  return (
    <div className="space-y-3">
      <BarComparisonChart
        title="So sánh điện năng theo quạt có cảm biến đo"
        description="Chỉ hiển thị các quạt hỗ trợ đo công suất/điện năng hợp lệ."
        data={chartRows}
        xKey="label"
        series={[
          { key: 'energyKwh', label: 'Điện năng (kWh)', color: 'var(--chart-2)', unit: 'kWh' },
        ]}
        yUnit="kWh"
        loading={loading}
        height={240}
        actions={
          <FilterSelect
            ariaLabel="Sắp xếp so sánh quạt"
            includeAll={false}
            value={sortBy}
            onChange={setSortBy}
            options={FAN_SORT_OPTIONS}
            className="w-48"
          />
        }
      />

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {measurableFans.slice(0, 6).map((item) => (
          <div
            key={item.fan.id}
            className="border-border-default bg-bg-surface flex items-center justify-between gap-2 rounded-[var(--radius-md)] border px-3 py-2 text-xs"
          >
            <div>
              <Link
                to={`/fans/${item.fan.id}`}
                className="text-brand-primary font-semibold hover:underline"
              >
                {item.fan.name}
              </Link>
              <p className="text-text-muted">
                {formatPowerKw(item.currentPowerKw)} · {formatOperatingHours(item.operatingHours)}
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono-tech font-semibold">{formatEnergyKwh(item.energyKwh)}</p>
              <p className="font-mono-tech text-text-muted">{formatVnd(item.estimatedCostVnd)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
