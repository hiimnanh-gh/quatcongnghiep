import { AlertTriangle, CheckCircle2, Fan, Warehouse } from 'lucide-react';
import { MetricCard } from '@/components/data-display/MetricCard';
import { MetricGrid } from '@/components/data-display/MetricGrid';
import { formatFanRatio } from '@/features/dashboard/utils/dashboardFormatters';

/**
 * Four summary KPI cards for Barn Management.
 */
export function BarnSummaryCards({ summary, loading = false }) {
  const fanRatioText = formatFanRatio(summary?.runningFans, summary?.totalFans);

  return (
    <section aria-label="Thống kê tổng hợp chuồng nuôi">
      <MetricGrid columns={4} gap="default">
        <MetricCard
          label="Tổng số chuồng nuôi"
          value={summary?.totalBarns}
          unit="chuồng"
          precision={0}
          icon={<Warehouse className="h-4 w-4" />}
          loading={loading}
          description="Thuộc trang trại đang chọn"
        />

        <MetricCard
          label="Chuồng hoạt động bình thường"
          value={summary?.normalBarns}
          unit="chuồng"
          precision={0}
          icon={<CheckCircle2 className="h-4 w-4" />}
          loading={loading}
          description="Kết nối ổn định, không lỗi hay cảnh báo"
        />

        <MetricCard
          label="Chuồng cần chú ý"
          value={summary?.attentionBarns}
          unit="chuồng"
          precision={0}
          icon={<AlertTriangle className="h-4 w-4" />}
          loading={loading}
          status={(summary?.attentionBarns || 0) > 0 ? 'warning' : 'normal'}
          description="Mất kết nối, lỗi quạt hoặc có cảnh báo"
        />

        <MetricCard
          label="Quạt đang hoạt động / tổng số quạt"
          value={fanRatioText}
          unit="quạt"
          icon={<Fan className="h-4 w-4" />}
          loading={loading}
          description="Chỉ tính quạt trực tuyến đã xác nhận"
        />
      </MetricGrid>
    </section>
  );
}
