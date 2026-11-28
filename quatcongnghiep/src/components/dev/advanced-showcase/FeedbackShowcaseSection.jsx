import { useState } from 'react';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { OfflineState } from '@/components/feedback/OfflineState';
import { PermissionDenied } from '@/components/feedback/PermissionDenied';
import { StaleDataBanner } from '@/components/feedback/StaleDataBanner';
import { Button } from '@/components/ui/button';
import { useDisclosure } from '@/hooks/useDisclosure';
import { useToast } from '@/hooks/useToast';

export function FeedbackShowcaseSection() {
  const toast = useToast();
  const confirmDialog = useDisclosure(false);
  const [confirmVariant, setConfirmVariant] = useState('default');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <LoadingSpinner showLabel />
        <Button
          size="sm"
          variant="outline"
          onClick={() => toast.success('Thành công', 'Đã ghi nhận thao tác minh họa.')}
        >
          Toast Thành công
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => toast.error('Lỗi mẫu', 'Không thể thực hiện tác vụ.')}
        >
          Toast Lỗi
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setConfirmVariant('default');
            confirmDialog.open();
          }}
        >
          Xác nhận thường
        </Button>
        <Button
          size="sm"
          variant="destructive"
          onClick={() => {
            setConfirmVariant('destructive');
            confirmDialog.open();
          }}
        >
          Xác nhận nguy hiểm
        </Button>
      </div>

      <StaleDataBanner
        lastValidAt="2026-11-29T04:00:00+07:00"
        onRefresh={() => toast.info('Đã làm mới')}
      />

      <div className="grid gap-4 md:grid-cols-2">
        <EmptyState />
        <ErrorState onRetry={() => toast.info('Đang thử lại...')} />
        <OfflineState onRetry={() => toast.info('Đang kiểm tra kết nối...')} />
        <PermissionDenied />
      </div>

      <ConfirmDialog
        open={confirmDialog.isOpen}
        onOpenChange={confirmDialog.setOpen}
        title="Xác nhận thao tác mẫu"
        description="Hộp thoại xác nhận dùng chung không sử dụng window.confirm()."
        variant={confirmVariant}
        onConfirm={() => {
          toast.success('Đã xác nhận');
          confirmDialog.close();
        }}
      />
    </div>
  );
}
