import { Gauge } from 'lucide-react';
import { CardContainer } from '@/components/data-display/CardContainer';
import { formatOperatingHours, formatPowerKw } from '@/features/energy/utils/energyFormatters';
import { formatNumber } from '@/utils/formatNumber';

/**
 * Read-only operational efficiency metrics (never treats rated power as measured consumption
 * and never recommends disabling ventilation).
 */
export function EnergyEfficiencyOverview({ efficiency, loading = false }) {
  const items = [
    {
      label: 'Điện năng / giờ vận hành',
      value:
        efficiency?.energyPerOperatingHourKwh !== null
          ? `${formatNumber(efficiency.energyPerOperatingHourKwh, { precision: 3 })} kWh/giờ`
          : '—',
    },
    {
      label: 'Công suất TB khi chạy',
      value: formatPowerKw(efficiency?.avgPowerWhileOperatingKw),
    },
    {
      label: 'Tổng giờ chạy xác nhận',
      value: formatOperatingHours(efficiency?.totalOperatingHours),
    },
    {
      label: 'Tỷ lệ so với CS định mức',
      value:
        efficiency?.ratedLoadPercent !== null
          ? `${formatNumber(efficiency.ratedLoadPercent, { precision: 1 })}%`
          : '—',
    },
    {
      label: 'Độ phủ đo công suất',
      value: `${formatNumber(efficiency?.validCoveragePercent ?? 0, { precision: 1 })}%`,
    },
  ];

  return (
    <CardContainer
      title="Chỉ số vận hành & hiệu suất điện năng (Chỉ đọc)"
      description="Phản ánh dữ liệu đo thực tế so với công suất định mức; không tự động khuyến nghị tắt quạt."
      icon={<Gauge className="h-4 w-4" />}
      loading={loading}
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((item) => (
          <div
            key={item.label}
            className="border-border-default bg-bg-muted/20 rounded-[var(--radius-md)] border p-3"
          >
            <p className="text-text-secondary text-xs">{item.label}</p>
            <p className="font-mono-tech text-text-primary mt-1 text-base font-semibold">
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </CardContainer>
  );
}
