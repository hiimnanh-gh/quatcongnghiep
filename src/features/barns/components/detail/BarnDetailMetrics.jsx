import { AlertTriangle, Droplets, Fan, Radio, Thermometer, Zap } from 'lucide-react';
import { MetricCard } from '@/components/data-display/MetricCard';
import { MetricGrid } from '@/components/data-display/MetricGrid';
import { formatFanRatio } from '@/features/dashboard/utils/dashboardFormatters';

/**
 * Six primary KPI cards for BarnDetailPage.
 */
export function BarnDetailMetrics({ kpis, loading = false, energyError = false }) {
  const fanRatioText = formatFanRatio(kpis?.runningFans, kpis?.totalFans);
  const sensorRatioText = formatFanRatio(kpis?.onlineSensors, kpis?.totalSensors);

  return (
    <section aria-label="Chỉ số hiện tại của chuồng nuôi">
      <MetricGrid columns={3} gap="default">
        <MetricCard
          label="Nhiệt độ hiện tại"
          value={kpis?.currentTemperature}
          unit="°C"
          precision={1}
          icon={<Thermometer className="h-4 w-4" />}
          loading={loading}
          unavailable={!loading && kpis?.currentTemperature === null}
          description="Mẫu hợp lệ mới nhất"
        />

        <MetricCard
          label="Độ ẩm hiện tại"
          value={kpis?.currentHumidity}
          unit="%"
          precision={1}
          icon={<Droplets className="h-4 w-4" />}
          loading={loading}
          unavailable={!loading && kpis?.currentHumidity === null}
          description="Loại trừ cảm biến lỗi/thiếu dữ liệu"
        />

        <MetricCard
          label="Quạt đang chạy / tổng số quạt"
          value={fanRatioText}
          unit="quạt"
          icon={<Fan className="h-4 w-4" />}
          loading={loading}
          description="Chỉ tính quạt trực tuyến đã xác nhận"
        />

        <MetricCard
          label="Công suất tiêu thụ hiện tại"
          value={energyError ? null : kpis?.currentPowerKw}
          unit="kW"
          precision={2}
          icon={<Zap className="h-4 w-4" />}
          loading={loading}
          unavailable={energyError || (!loading && !kpis?.hasPowerSupport)}
          description={
            kpis?.hasPowerSupport
              ? 'Công suất tức thời các quạt có đo điện năng'
              : 'Chuồng chưa có thiết bị hỗ trợ đo công suất'
          }
        />

        <MetricCard
          label="Cảnh báo chưa xử lý"
          value={kpis?.unresolvedAlertCount}
          unit="cảnh báo"
          precision={0}
          icon={<AlertTriangle className="h-4 w-4" />}
          loading={loading}
          status={(kpis?.unresolvedAlertCount || 0) > 0 ? 'warning' : 'normal'}
          description="Cảnh báo đang mở hoặc đã xác nhận"
        />

        <MetricCard
          label="Cảm biến khả dụng"
          value={sensorRatioText}
          unit="cảm biến"
          icon={<Radio className="h-4 w-4" />}
          loading={loading}
          description="Số cảm biến đang trực tuyến"
        />
      </MetricGrid>
    </section>
  );
}
