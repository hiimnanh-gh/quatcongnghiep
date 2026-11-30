import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  PauseCircle,
  Sliders,
} from 'lucide-react';
import { MetricCard } from '@/components/data-display/MetricCard';
import { MetricGrid } from '@/components/data-display/MetricGrid';
import { formatDateTime } from '@/utils/formatDateTime';

/**
 * 6 summary KPI cards for AutomationPage.
 */
export function AutomationSummaryCards({ summary, loading = false }) {
  return (
    <MetricGrid columns={3}>
      <MetricCard
        label="Tổng số quy tắc"
        value={summary?.totalRules ?? 0}
        precision={0}
        loading={loading}
        icon={<Sliders className="h-4 w-4" />}
        description="Quy tắc mô phỏng đã cấu hình"
      />
      <MetricCard
        label="Quy tắc đang được bật"
        value={summary?.enabledRules ?? 0}
        precision={0}
        loading={loading}
        icon={<CheckCircle2 className="h-4 w-4" />}
        description="Sẵn sàng đánh giá (khác với đang kích hoạt)"
      />
      <MetricCard
        label="Quy tắc đang bị vô hiệu hóa"
        value={summary?.disabledRules ?? 0}
        precision={0}
        loading={loading}
        icon={<PauseCircle className="h-4 w-4" />}
        description="Bản nháp hoặc tạm tắt"
      />
      <MetricCard
        label="Lịch vận hành"
        value={summary?.totalSchedules ?? 0}
        precision={0}
        loading={loading}
        icon={<CalendarClock className="h-4 w-4" />}
        description="Theo múi giờ trang trại"
      />
      <MetricCard
        label="Xung đột cấu hình"
        value={summary?.conflictCount ?? 0}
        precision={0}
        loading={loading}
        status={(summary?.blockingConflictCount ?? 0) > 0 ? 'warning' : 'normal'}
        icon={<AlertTriangle className="h-4 w-4" />}
        description={`${summary?.blockingConflictCount ?? 0} lỗi chặn kích hoạt`}
      />
      <MetricCard
        label="Lần thực thi gần nhất"
        value={summary?.lastExecutionAt ? formatDateTime(summary.lastExecutionAt) : 'Chưa có'}
        loading={loading}
        icon={<Clock className="h-4 w-4" />}
        description="Bản ghi lịch sử mô phỏng"
      />
    </MetricGrid>
  );
}
