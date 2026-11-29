import { Activity, Clock, Gauge, Thermometer, Zap } from 'lucide-react';
import { MetricCard } from '@/components/data-display/MetricCard';
import { MetricGrid } from '@/components/data-display/MetricGrid';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { formatMeasurement } from '@/utils/formatMeasurement';

/**
 * Six primary telemetry KPI cards for FanDetailPage.
 */
export function FanDetailMetrics({ fan, telemetry, loading = false }) {
  const isOnline = telemetry?.connectionStatus === CONNECTION_STATUS.ONLINE;
  const cap = fan?.capabilities || {};

  const currentText = formatMeasurement(isOnline ? telemetry?.current : null, 'A', {
    precision: 1,
  }).displayText;
  const voltageText = formatMeasurement(isOnline ? telemetry?.voltage : null, 'V', {
    precision: 0,
  }).displayText;

  return (
    <section aria-label="Thông số vận hành hiện tại của quạt">
      <MetricGrid columns={3} gap="default">
        <MetricCard
          label="Tốc độ xác nhận"
          value={isOnline ? telemetry?.actualSpeed : null}
          unit="%"
          precision={0}
          icon={<Activity className="h-4 w-4" />}
          loading={loading}
          unavailable={!loading && (!isOnline || telemetry?.actualSpeed === null)}
        />

        <MetricCard
          label="Tốc độ quay (RPM)"
          value={isOnline && cap.supportsRpmMeasurement ? telemetry?.rpm : null}
          unit="vòng/phút"
          precision={0}
          icon={<Gauge className="h-4 w-4" />}
          loading={loading}
          unavailable={
            !loading && (!isOnline || !cap.supportsRpmMeasurement || telemetry?.rpm === null)
          }
          description={
            cap.supportsRpmMeasurement ? 'Đo trực tiếp từ cảm biến trục' : 'Không hỗ trợ đo RPM'
          }
        />

        <MetricCard
          label="Công suất hiện tại"
          value={isOnline && cap.supportsPowerMeasurement ? telemetry?.power : null}
          unit="kW"
          precision={2}
          icon={<Zap className="h-4 w-4" />}
          loading={loading}
          unavailable={
            !loading && (!isOnline || !cap.supportsPowerMeasurement || telemetry?.power === null)
          }
          description={
            cap.supportsPowerMeasurement ? 'Công suất tức thời' : 'Không hỗ trợ đo công suất'
          }
        />

        <MetricCard
          label="Nhiệt độ động cơ"
          value={isOnline && cap.supportsMotorTemperature ? telemetry?.motorTemperature : null}
          unit="°C"
          precision={1}
          icon={<Thermometer className="h-4 w-4" />}
          loading={loading}
          unavailable={
            !loading &&
            (!isOnline || !cap.supportsMotorTemperature || telemetry?.motorTemperature === null)
          }
          description={
            cap.supportsMotorTemperature ? 'Cảm biến nhiệt cuộn dây' : 'Không hỗ trợ đo nhiệt độ'
          }
        />

        <MetricCard
          label="Tổng giờ vận hành"
          value={cap.supportsRuntimeMeasurement ? telemetry?.operatingHours : null}
          unit="giờ"
          precision={1}
          icon={<Clock className="h-4 w-4" />}
          loading={loading}
          unavailable={
            !loading && (!cap.supportsRuntimeMeasurement || telemetry?.operatingHours === null)
          }
        />

        <MetricCard
          label="Dòng điện / Điện áp"
          value={
            isOnline && (telemetry?.current !== null || telemetry?.voltage !== null)
              ? `${currentText} / ${voltageText}`
              : null
          }
          icon={<Zap className="h-4 w-4" />}
          loading={loading}
          unavailable={
            !loading && (!isOnline || (telemetry?.current === null && telemetry?.voltage === null))
          }
          description="Thông số điện lưới cấp vào động cơ"
        />
      </MetricGrid>
    </section>
  );
}
