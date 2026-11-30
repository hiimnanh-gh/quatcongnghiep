import { AlertOctagon, Clock, Fan, Power, PowerOff, WifiOff } from 'lucide-react';
import { MetricCard } from '@/components/data-display/MetricCard';
import { MetricGrid } from '@/components/data-display/MetricGrid';

/**
 * Six primary summary KPI cards for FansPage.
 */
export function FanSummaryCards({ summary, loading = false }) {
  return (
    <section aria-label="Thống kê tổng hợp quạt thông gió">
      <MetricGrid columns={3} gap="default">
        <MetricCard
          label="Tổng số quạt"
          value={summary?.totalFans}
          unit="quạt"
          precision={0}
          icon={<Fan className="h-4 w-4" />}
          loading={loading}
        />

        <MetricCard
          label="Quạt đang hoạt động"
          value={summary?.runningFans}
          unit="quạt"
          precision={0}
          icon={<Power className="h-4 w-4" />}
          loading={loading}
          description="Chỉ tính quạt trực tuyến đã xác nhận"
        />

        <MetricCard
          label="Quạt đã dừng"
          value={summary?.stoppedFans}
          unit="quạt"
          precision={0}
          icon={<PowerOff className="h-4 w-4" />}
          loading={loading}
        />

        <MetricCard
          label="Quạt gặp sự cố"
          value={summary?.faultFans}
          unit="quạt"
          precision={0}
          icon={<AlertOctagon className="h-4 w-4" />}
          loading={loading}
          status={(summary?.faultFans || 0) > 0 ? 'critical' : 'normal'}
        />

        <MetricCard
          label="Quạt ngoại tuyến"
          value={summary?.offlineFans}
          unit="quạt"
          precision={0}
          icon={<WifiOff className="h-4 w-4" />}
          loading={loading}
          status={(summary?.offlineFans || 0) > 0 ? 'warning' : 'normal'}
        />

        <MetricCard
          label="Lệnh đang chờ phản hồi"
          value={summary?.pendingCommands}
          unit="lệnh"
          precision={0}
          icon={<Clock className="h-4 w-4" />}
          loading={loading}
          status={(summary?.pendingCommands || 0) > 0 ? 'warning' : 'normal'}
        />
      </MetricGrid>
    </section>
  );
}
