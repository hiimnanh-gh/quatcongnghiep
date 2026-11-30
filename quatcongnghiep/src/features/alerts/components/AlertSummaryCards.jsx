import {
  AlertTriangle,
  BellRing,
  CheckCheck,
  CheckCircle2,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import { MetricCard } from '@/components/data-display/MetricCard';
import { MetricGrid } from '@/components/data-display/MetricGrid';

/**
 * 6 alert summary cards separating severity from acknowledgement/resolution lifecycle.
 */
export function AlertSummaryCards({ summary, loading = false }) {
  return (
    <MetricGrid columns={3}>
      <MetricCard
        label="Chưa xử lý xong"
        value={summary?.unresolved ?? 0}
        precision={0}
        loading={loading}
        status={(summary?.unresolved ?? 0) > 0 ? 'warning' : 'normal'}
        icon={<BellRing className="h-4 w-4" />}
        description="Gồm cảnh báo chưa xác nhận và đã xác nhận"
      />
      <MetricCard
        label="Mức nghiêm trọng (Critical)"
        value={summary?.critical ?? 0}
        precision={0}
        loading={loading}
        status={(summary?.critical ?? 0) > 0 ? 'critical' : 'normal'}
        icon={<ShieldAlert className="h-4 w-4" />}
        description="Sự cố cần ưu tiên kiểm tra ngay"
      />
      <MetricCard
        label="Mức cảnh báo (Warning)"
        value={summary?.warning ?? 0}
        precision={0}
        loading={loading}
        icon={<AlertTriangle className="h-4 w-4" />}
        description="Vượt ngưỡng hoặc suy giảm kết nối"
      />
      <MetricCard
        label="Chưa xác nhận"
        value={summary?.active ?? 0}
        precision={0}
        loading={loading}
        icon={<Clock className="h-4 w-4" />}
        description="Chờ người vận hành tiếp nhận"
      />
      <MetricCard
        label="Đã xác nhận"
        value={summary?.acknowledged ?? 0}
        precision={0}
        loading={loading}
        icon={<CheckCircle2 className="h-4 w-4" />}
        description="Đã tiếp nhận nhưng chưa tự động đóng"
      />
      <MetricCard
        label="Đã xử lý"
        value={summary?.resolved ?? 0}
        precision={0}
        loading={loading}
        icon={<CheckCheck className="h-4 w-4" />}
        description="Đã xác nhận khôi phục bình thường"
      />
    </MetricGrid>
  );
}

