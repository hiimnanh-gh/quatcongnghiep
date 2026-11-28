import { useState } from 'react';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { BarnForm } from '@/features/barns/components/BarnForm';
import { useCreateBarn } from '@/features/barns/hooks/useCreateBarn';

/**
 * Dialog for creating a new barn metadata record with unsaved-changes confirmation.
 */
export function CreateBarnDialog({
  open,
  onOpenChange,
  farmId = 'FARM-001',
  existingBarns = [],
  gateways = [],
}) {
  const createMutation = useCreateBarn();
  const [isDirty, setIsDirty] = useState(false);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);

  const handleRequestClose = (nextOpen) => {
    if (!nextOpen && isDirty && !createMutation.isPending) {
      setConfirmDiscardOpen(true);
      return;
    }
    if (!nextOpen) {
      createMutation.reset();
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = async (values) => {
    try {
      await createMutation.mutateAsync({
        ...values,
        farmId: farmId || 'FARM-001',
      });
      setIsDirty(false);
      onOpenChange(false);
    } catch {
      // Error surfaced via mutation state and toast.
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={handleRequestClose}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Thêm chuồng nuôi mới</DialogTitle>
            <DialogDescription>
              Tạo hồ sơ chuồng nuôi trong hệ thống. Thiết bị quạt và cảm biến sẽ được gán riêng sau
              khi tạo.
            </DialogDescription>
          </DialogHeader>

          <BarnForm
            existingBarns={existingBarns}
            gateways={gateways}
            isSubmitting={createMutation.isPending}
            submitError={createMutation.error?.message || ''}
            submitLabel="Tạo chuồng nuôi"
            onDirtyChange={setIsDirty}
            onCancel={() => handleRequestClose(false)}
            onSubmit={handleSubmit}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirmDiscardOpen}
        onOpenChange={setConfirmDiscardOpen}
        title="Hủy thay đổi chưa lưu?"
        description="Thông tin chuồng nuôi bạn vừa nhập chưa được lưu và sẽ bị mất."
        confirmLabel="Bỏ thay đổi"
        cancelLabel="Tiếp tục chỉnh sửa"
        variant="destructive"
        onConfirm={() => {
          setConfirmDiscardOpen(false);
          setIsDirty(false);
          createMutation.reset();
          onOpenChange(false);
        }}
      />
    </>
  );
}
