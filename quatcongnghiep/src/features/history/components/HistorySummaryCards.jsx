import { Activity, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { MetricCard } from '@/components/data-display/MetricCard';
import { MetricGrid } from '@/components/data-display/MetricGrid';

/**
 * 4 KPI summary cards for HistoryPage.
 */
export function HistorySummaryCards({ summary, loading = false }) {
  return (
    <MetricGrid columns={4}>
      <MetricCard
        label="Tổng sự kiện trong kỳ"
        value={summary?.totalEvents ?? 0}
        precision={0}
        loading={loading}
        icon={<Activity className="h-4 w-4" />}
        description="Lệnh, tự động hóa và nhật ký"
      />
      <MetricCard
        label="Lệnh đã xác nhận"
        value={summary?.confirmedCommands ?? 0}
        precision={0}
        loading={loading}
        icon={<CheckCircle2 className="h-4 w-4" />}
        description="Bộ điều khiển đã xác nhận thực thi"
      />
      <MetricCard
        label="Lệnh lỗi / từ chối"
        value={summary?.failedCommands ?? 0}
        precision={0}
        loading={loading}
        status={(summary?.failedCommands ?? 0) > 0 ? 'critical' : 'normal'}
        icon={<AlertCircle className="h-4 w-4" />}
        description="Không tự động gửi lại lệnh"
      />
      <MetricCard
        label="Đang chờ / không chắc chắn"
        value={summary?.uncertainCommands ?? 0}
        precision={0}
        loading={loading}
        status={(summary?.uncertainCommands ?? 0) > 0 ? 'warning' : 'normal'}
        icon={<Clock className="h-4 w-4" />}
        description="Gồm PENDING, ACCEPTED và TIMEOUT"
      />
    </MetricGrid>
  );
}

