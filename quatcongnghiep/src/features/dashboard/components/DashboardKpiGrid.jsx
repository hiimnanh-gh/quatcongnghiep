import { AlertTriangle, Droplets, Fan, Thermometer, Warehouse, Zap } from 'lucide-react';
import { MetricCard } from '@/components/data-display/MetricCard';
import { MetricGrid } from '@/components/data-display/MetricGrid';
import { formatFanRatio } from '@/features/dashboard/utils/dashboardFormatters';

/**
 * Six primary KPI cards for farm ventilation, environmental averages, energy, and unresolved alerts.
 */
export function DashboardKpiGrid({
  kpis,
  loading = false,
  energyLoading = false,
  energyError = false,
  alertsLoading = false,
  alertsError = false,
}) {
  const alertStatus =
    kpis.criticalAlertCount > 0 ? 'critical' : kpis.unresolvedAlertCount > 0 ? 'warning' : 'normal';

  const fanRatioText = formatFanRatio(kpis.runningFans, kpis.totalFans);

  return (
    <section aria-label="Chỉ số tổng quan chính">
      <MetricGrid columns={3} gap="default">
        <MetricCard
          label="Tổng số chuồng nuôi"
          value={kpis.totalBarns}
          unit="chuồng"
          precision={0}
          icon={<Warehouse className="h-4 w-4" />}
          loading={loading}
          description="Số chuồng thuộc phạm vi đang lọc"
        />

        <MetricCard
          label="Quạt đang hoạt động / tổng số quạt"
          value={fanRatioText}
          unit="quạt"
          icon={<Fan className="h-4 w-4" />}
          loading={loading}
          description="Chỉ tính quạt trực tuyến đã xác nhận"
        />

        <MetricCard
          label="Nhiệt độ trung bình hiện tại"
          value={kpis.avgTemperature}
          unit="°C"
          precision={1}
          icon={<Thermometer className="h-4 w-4" />}
          loading={loading}
          unavailable={!loading && kpis.avgTemperature === null}
          timestamp={kpis.temperatureTimestamp}
          description={
            kpis.temperatureSamples > 0
              ? `Tính từ ${kpis.temperatureSamples} cảm biến hợp lệ`
              : 'Chưa có mẫu cảm biến hợp lệ'
          }
        />

        <MetricCard
          label="Độ ẩm trung bình hiện tại"
          value={kpis.avgHumidity}
          unit="%"
          precision={1}
          icon={<Droplets className="h-4 w-4" />}
          loading={loading}
          unavailable={!loading && kpis.avgHumidity === null}
          timestamp={kpis.humidityTimestamp}
          description={
            kpis.humiditySamples > 0
              ? `Tính từ ${kpis.humiditySamples} cảm biến hợp lệ`
              : 'Loại trừ cảm biến thiếu dữ liệu hoặc đã cũ'
          }
        />

        <MetricCard
          label="Điện năng tiêu thụ hôm nay"
          value={energyError ? null : kpis.todayEnergyKwh}
          unit="kWh"
          precision={1}
          icon={<Zap className="h-4 w-4" />}
          loading={energyLoading}
          unavailable={energyError || (!energyLoading && kpis.todayEnergyKwh === null)}
          status={energyError ? 'warning' : 'normal'}
          description={
            energyError
              ? 'Không thể tải dữ liệu điện năng'
              : 'Tổng hợp từ các thiết bị có đo điện năng'
          }
        />

        <MetricCard
          label="Cảnh báo chưa xử lý"
          value={alertsError ? null : kpis.unresolvedAlertCount}
          unit="cảnh báo"
          precision={0}
          icon={<AlertTriangle className="h-4 w-4" />}
          loading={alertsLoading}
          unavailable={alertsError}
          status={alertsError ? 'warning' : alertStatus}
          description={
            alertsError
              ? 'Không thể tải danh sách cảnh báo'
              : kpis.criticalAlertCount > 0
                ? `${kpis.criticalAlertCount} cảnh báo mức nghiêm trọng`
                : 'Bao gồm cảnh báo đang mở và đã xác nhận'
          }
        />
      </MetricGrid>
    </section>
  );
}
