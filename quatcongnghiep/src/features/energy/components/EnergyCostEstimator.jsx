import { Coins } from 'lucide-react';
import { CardContainer } from '@/components/data-display/CardContainer';
import { Badge } from '@/components/ui/badge';
import { ElectricityTariffForm } from '@/features/energy/components/ElectricityTariffForm';
import { COST_ESTIMATION_DISCLAIMER } from '@/features/energy/utils/electricityCost';
import { formatEnergyKwh, formatVnd } from '@/features/energy/utils/energyFormatters';

/**
 * Configurable electricity cost estimator with barn breakdown and explicit disclaimer.
 */
export function EnergyCostEstimator({
  kpis,
  barnComparisons = [],
  tariff,
  canEditTariff = false,
  onSaveTariff,
  onResetTariff,
}) {
  return (
    <CardContainer
      title="Ước tính chi phí điện năng"
      description={`${COST_ESTIMATION_DISCLAIMER} Đơn giá minh họa không bao gồm thuế hoặc phụ phí công suất.`}
      icon={<Coins className="h-4 w-4" />}
      actions={
        <Badge variant="info" className="text-[11px]">
          Đơn giá minh họa
        </Badge>
      }
    >
      <div className="space-y-4">
        <div className="border-border-default bg-bg-muted/20 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border p-3">
          <div>
            <p className="text-text-secondary text-xs">Tổng chi phí ước tính kỳ chọn</p>
            <p className="font-mono-tech text-text-primary text-2xl font-semibold">
              {formatVnd(kpis?.estimatedCostVnd)}
            </p>
          </div>
          <div className="text-right text-xs">
            <p className="text-text-muted">Sản lượng điện quy đổi</p>
            <p className="font-mono-tech font-medium">{formatEnergyKwh(kpis?.totalEnergyKwh)}</p>
          </div>
        </div>

        <ElectricityTariffForm
          tariff={tariff}
          canEdit={canEditTariff}
          onSave={onSaveTariff}
          onReset={onResetTariff}
        />

        {barnComparisons.length > 0 && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {barnComparisons.map((b) => (
              <div
                key={b.barnId}
                className="border-border-default bg-bg-surface flex items-center justify-between rounded-[var(--radius-md)] border px-3 py-2 text-xs"
              >
                <span className="font-medium">{b.label}</span>
                <span className="font-mono-tech font-semibold">{formatVnd(b.estimatedCostVnd)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </CardContainer>
  );
}
