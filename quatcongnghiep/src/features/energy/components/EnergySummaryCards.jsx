import { Activity, Coins, Gauge, Radio, TrendingUp, Zap } from 'lucide-react';
import { MetricCard } from '@/components/data-display/MetricCard';
import { MetricGrid } from '@/components/data-display/MetricGrid';
import { TrendIndicator } from '@/components/data-display/TrendIndicator';
import { formatVnd } from '@/features/energy/utils/energyFormatters';

/**
 * 6 energy KPI cards separating instantaneous power (kW) from accumulated energy (kWh).
 */
export function EnergySummaryCards({ kpis, loading = false }) {
  return (
    <MetricGrid columns={3}>
      <MetricCard
        label="Tổng công suất hiện tại"
        value={kpis?.totalCurrentPowerKw}
        unit="kW"
        precision={2}
        unavailable={kpis?.totalCurrentPowerKw === null}
        loading={loading}
        icon={<Zap className="h-4 w-4" />}
        description="Công suất điện tức thời từ thiết bị hợp lệ"
      />

      <MetricCard
        label="Tổng điện năng kỳ chọn"
        value={kpis?.totalEnergyKwh}
        unit="kWh"
        precision={2}
        unavailable={kpis?.totalEnergyKwh === null}
        loading={loading}
        icon={<Activity className="h-4 w-4" />}
        trend={
          typeof kpis?.trendPercent === 'number' ? (
            <TrendIndicator value={kpis.trendPercent} suffix="%" />
          ) : null
        }
        description="Điện năng tích lũy trong kỳ đã chọn"
      />

      <MetricCard
        label="Chi phí điện ước tính"
        value={kpis?.estimatedCostVnd !== null ? formatVnd(kpis.estimatedCostVnd) : null}
        unavailable={kpis?.estimatedCostVnd === null}
        loading={loading}
        icon={<Coins className="h-4 w-4" />}
        description="Chi phí ước tính, không phải hóa đơn điện thực tế"
      />

      <MetricCard
        label="Tiêu thụ trung bình ngày"
        value={kpis?.avgDailyEnergyKwh}
        unit="kWh/ngày"
        precision={2}
        unavailable={kpis?.avgDailyEnergyKwh === null}
        loading={loading}
        icon={<TrendingUp className="h-4 w-4" />}
        description="Tính theo số ngày của kỳ báo cáo"
      />

      <MetricCard
        label="Công suất đỉnh đo được"
        value={kpis?.peakPowerKw}
        unit="kW"
        precision={2}
        unavailable={kpis?.peakPowerKw === null}
        loading={loading}
        icon={<Gauge className="h-4 w-4" />}
        description="Giá trị công suất cao nhất ghi nhận trong kỳ"
      />

      <MetricCard
        label="Thiết bị đo hợp lệ"
        value={`${kpis?.validDeviceCount ?? 0}/${kpis?.totalDeviceCount ?? 0}`}
        loading={loading}
        status={kpis?.incompleteCoverage ? 'warning' : 'normal'}
        icon={<Radio className="h-4 w-4" />}
        description={
          kpis?.incompleteCoverage
            ? 'Độ phủ đo chưa đầy đủ (thiết bị không hỗ trợ/ngoại tuyến không tính là 0)'
            : 'Tất cả thiết bị đều có dữ liệu đo hợp lệ'
        }
      />
    </MetricGrid>
  );
}
