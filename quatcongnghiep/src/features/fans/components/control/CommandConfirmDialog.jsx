import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';

/**
 * Explicit confirmation dialog before sending a fan control command.
 */
export function CommandConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Xác nhận gửi lệnh',
  variant = 'default',
  isLoading = false,
  onConfirm,
}) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      cancelLabel="Hủy"
      variant={variant}
      isLoading={isLoading}
      onConfirm={onConfirm}
    />
  );
}
