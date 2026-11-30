import { useState } from 'react';
import { FlaskConical, RotateCcw } from 'lucide-react';
import { CardContainer } from '@/components/data-display/CardContainer';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { envConfig } from '@/config/envConfig';
import { useMockRepositoryStats } from '@/features/settings/hooks/useSettings';
import { useResetDemoData } from '@/features/settings/hooks/useUpdateSettings';

const STAT_LABELS = [
  { key: 'farms', label: 'Trang trại' },
  { key: 'barns', label: 'Chuồng nuôi' },
  { key: 'fans', label: 'Quạt thông gió' },
  { key: 'sensors', label: 'Cảm biến' },
  { key: 'gateways', label: 'Gateway' },
  { key: 'alerts', label: 'Cảnh báo' },
  { key: 'users', label: 'Người dùng' },
  { key: 'auditLogs', label: 'Nhật ký hệ thống' },
];

export function SimulationSettings() {
  const isMockMode = envConfig.VITE_USE_MOCK_DATA;
  const { data: stats } = useMockRepositoryStats({ enabled: isMockMode });
  const resetDemoData = useResetDemoData();
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!isMockMode) {
    return null;
  }

  return (
    <CardContainer
      title="Môi trường mô phỏng (Demo Repository)"
      description="Theo dõi số lượng bản ghi trong bộ nhớ mô phỏng và khôi phục dữ liệu mẫu khi cần."
      actions={
        <Badge variant="info" className="gap-1">
          <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
          Chỉ khả dụng ở chế độ Demo
        </Badge>
      }
    >
      <div className="space-y-5">
        {stats ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {STAT_LABELS.map((item) => (
              <div
                key={item.key}
                className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-muted)] p-3"
              >
                <div className="text-xs text-[var(--text-muted)]">{item.label}</div>
                <div className="mt-1 font-mono text-lg font-semibold text-[var(--text-primary)]">
                  {stats[item.key] ?? 0}
                </div>
              </div>
            ))}
          </div>
        ) : null}

        <div className="flex flex-col justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--status-warning)]/40 bg-[var(--status-warning-bg)] p-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">
              Khôi phục dữ liệu mô phỏng mặc định
            </h4>
            <p className="text-xs text-[var(--text-secondary)]">
              Đưa toàn bộ trang trại, thiết bị, người dùng, cảnh báo và cài đặt về trạng thái khởi tạo ban đầu và làm mới bộ nhớ đệm.
            </p>
          </div>
          <Button
            type="button"
            variant="destructive"
            onClick={() => setConfirmOpen(true)}
            isLoading={resetDemoData.isPending}
          >
            <RotateCcw className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Khôi phục dữ liệu mẫu
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Khôi phục toàn bộ dữ liệu mẫu?"
        description="Mọi thay đổi hiện tại đối với người dùng demo, cấu hình thiết bị, ngưỡng cảnh báo và cài đặt hệ thống sẽ được đặt lại về mặc định."
        confirmLabel="Khôi phục ngay"
        variant="destructive"
        isLoading={resetDemoData.isPending}
        onConfirm={() => {
          resetDemoData.mutate(undefined, {
            onSuccess: () => setConfirmOpen(false),
          });
        }}
      />
    </CardContainer>
  );
}
