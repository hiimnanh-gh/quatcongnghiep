import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarComparisonChart } from '@/components/charts/BarComparisonChart';
import { CardContainer } from '@/components/data-display/CardContainer';
import { FilterSelect } from '@/components/filters/FilterSelect';
import {
  formatEnergyKwh,
  formatOperatingHours,
  formatPowerKw,
  formatVnd,
} from '@/features/energy/utils/energyFormatters';

const SORT_OPTIONS = [
  { value: 'energy', label: 'Điện năng (kWh)' },
  { value: 'power', label: 'Công suất TB (kW)' },
  { value: 'hours', label: 'Giờ vận hành' },
  { value: 'cost', label: 'Chi phí ước tính' },
];

/**
 * Barn-level energy comparison with sorting and navigation to BarnDetailPage.
 */
export function BarnEnergyComparison({ barnComparisons = [], loading = false }) {
  const [sortBy, setSortBy] = useState('energy');

  const sorted = useMemo(() => {
    return [...barnComparisons].sort((a, b) => {
      if (sortBy === 'power') return (b.avgPowerKw ?? -1) - (a.avgPowerKw ?? -1);
      if (sortBy === 'hours') return (b.operatingHours ?? -1) - (a.operatingHours ?? -1);
      if (sortBy === 'cost') return (b.estimatedCostVnd ?? -1) - (a.estimatedCostVnd ?? -1);
      return (b.totalEnergyKwh ?? -1) - (a.totalEnergyKwh ?? -1);
    });
  }, [barnComparisons, sortBy]);

  return (
    <div className="space-y-4">
      <BarComparisonChart
        title="So sánh điện năng theo chuồng"
        description="Mức tiêu thụ phụ thuộc điều kiện môi trường và yêu cầu thông gió riêng của từng chuồng."
        data={sorted}
        xKey="label"
        series={[
          { key: 'totalEnergyKwh', label: 'Điện năng (kWh)', color: 'var(--chart-1)', unit: 'kWh' },
        ]}
        yUnit="kWh"
        loading={loading}
        height={240}
        actions={
          <FilterSelect
            ariaLabel="Sắp xếp so sánh chuồng"
            includeAll={false}
            value={sortBy}
            onChange={setSortBy}
            options={SORT_OPTIONS}
            className="w-44"
          />
        }
      />

      <CardContainer
        title="Chi tiết so sánh theo chuồng"
        description="Nhấn vào tên chuồng để xem cấu hình vật nuôi và nhu cầu thông gió."
        loading={loading}
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {sorted.map((item) => (
            <div
              key={item.barnId}
              className="border-border-default bg-bg-muted/20 space-y-1.5 rounded-[var(--radius-md)] border p-3 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <Link
                  to={`/barns/${item.barnId}`}
                  className="text-brand-primary font-semibold hover:underline"
                >
                  {item.label}
                </Link>
                <span className="font-mono-tech text-text-muted">
                  {item.validDeviceCount}/{item.totalDeviceCount} đo hợp lệ
                </span>
              </div>
              <p>
                Điện năng: <strong className="font-mono-tech">{formatEnergyKwh(item.totalEnergyKwh)}</strong>
              </p>
              <p>
                CS TB / Đỉnh:{' '}
                <strong className="font-mono-tech">
                  {formatPowerKw(item.avgPowerKw)} / {formatPowerKw(item.peakPowerKw)}
                </strong>
              </p>
              <p>
                Giờ chạy tích lũy:{' '}
                <strong className="font-mono-tech">{formatOperatingHours(item.operatingHours)}</strong>
              </p>
              <p>
                Ước tính chi phí:{' '}
                <strong className="font-mono-tech">{formatVnd(item.estimatedCostVnd)}</strong>
              </p>
            </div>
          ))}
        </div>
      </CardContainer>
    </div>
  );
}
