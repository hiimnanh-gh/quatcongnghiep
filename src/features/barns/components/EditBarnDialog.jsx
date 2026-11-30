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
import { useUpdateBarn } from '@/features/barns/hooks/useUpdateBarn';

/**
 * Dialog for editing barn metadata with unsaved-changes confirmation.
 */
export function EditBarnDialog({ barn, open, onOpenChange, existingBarns = [], gateways = [] }) {
  const updateMutation = useUpdateBarn();
  const [isDirty, setIsDirty] = useState(false);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);

  if (!barn) return null;

  const handleRequestClose = (nextOpen) => {
    if (!nextOpen && isDirty && !updateMutation.isPending) {
      setConfirmDiscardOpen(true);
      return;
    }
    if (!nextOpen) {
      updateMutation.reset();
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = async (values) => {
    try {
      await updateMutation.mutateAsync({
        barnId: barn.id,
        updates: values,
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
            <DialogTitle>Chỉnh sửa thông tin {barn.name}</DialogTitle>
            <DialogDescription>
              Cập nhật thông tin mô tả chuồng nuôi. Chế độ vận hành thiết bị được quản lý riêng tại
              trang điều khiển.
            </DialogDescription>
          </DialogHeader>

          <BarnForm
            key={barn.id}
            initialValues={barn}
            existingBarns={existingBarns}
            editingBarnId={barn.id}
            gateways={gateways}
            isSubmitting={updateMutation.isPending}
            submitError={updateMutation.error?.message || ''}
            submitLabel="Lưu thay đổi"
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
        description="Các thay đổi bạn vừa thực hiện cho chuồng nuôi sẽ không được lưu."
        confirmLabel="Bỏ thay đổi"
        cancelLabel="Tiếp tục chỉnh sửa"
        variant="destructive"
        onConfirm={() => {
          setConfirmDiscardOpen(false);
          setIsDirty(false);
          updateMutation.reset();
          onOpenChange(false);
        }}
      />
    </>
  );
}
