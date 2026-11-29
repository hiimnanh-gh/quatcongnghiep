import { Activity, AlertTriangle, CheckCircle2, Radio, Wrench } from 'lucide-react';
import { CardContainer } from '@/components/data-display/CardContainer';
import { Badge } from '@/components/ui/badge';

/**
 * Compact overview of sensor connectivity, measurement quality, and calibration attention.
 */
export function SensorAvailabilitySummary({ availability, loading = false }) {
  const items = [
    {
      label: 'Tổng cảm biến',
      value: availability?.total ?? 0,
      icon: Radio,
      variant: 'neutral',
    },
    {
      label: 'Đo hợp lệ',
      value: availability?.validReadings ?? 0,
      icon: CheckCircle2,
      variant: 'success',
    },
    {
      label: 'Dữ liệu cũ (Stale)',
      value: availability?.staleReadings ?? 0,
      icon: Activity,
      variant: 'warning',
    },
    {
      label: 'Lỗi / Thiếu dữ liệu',
      value: (availability?.invalidReadings ?? 0) + (availability?.missingReadings ?? 0),
      icon: AlertTriangle,
      variant: 'destructive',
    },
    {
      label: 'Cần hiệu chuẩn',
      value: availability?.calibrationAttention ?? 0,
      icon: Wrench,
      variant: 'warning',
    },
  ];

  return (
    <CardContainer
      title="Tổng quan độ sẵn sàng cảm biến"
      description="Phân tách trạng thái kết nối mạng và chất lượng dữ liệu đo thực tế"
      loading={loading}
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="border-border-default bg-bg-muted/30 flex flex-col justify-between gap-2 rounded-[var(--radius-md)] border p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-text-secondary text-xs font-medium">{item.label}</span>
                <Icon className="text-text-muted h-4 w-4 shrink-0" aria-hidden="true" />
              </div>
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-text-primary text-xl font-semibold">
                  {item.value}
                </span>
                <Badge variant={item.variant} className="px-1.5 py-0.5 text-[10px]">
                  {item.value > 0 ? 'Ghi nhận' : 'Trống'}
                </Badge>
              </div>
            </div>
          );
        })}
      </div>
    </CardContainer>
  );
}
