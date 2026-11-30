import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';

export function UserStatusDialog({ user, open, onOpenChange, isLoading, onConfirm }) {
  if (!user) return null;
  const nextActive = !user.isActive;

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={nextActive ? 'Kích hoạt tài khoản?' : 'Vô hiệu hóa tài khoản?'}
      description={
        nextActive
          ? `Tài khoản ${user.fullName} (${user.email}) sẽ được phép đăng nhập và thao tác theo vai trò đã gán.`
          : `Tài khoản ${user.fullName} (${user.email}) sẽ bị tạm ngưng quyền truy cập trong hệ thống mô phỏng.`
      }
      confirmLabel={nextActive ? 'Kích hoạt' : 'Vô hiệu hóa'}
      variant={nextActive ? 'default' : 'destructive'}
      isLoading={isLoading}
      onConfirm={() => {
        onConfirm(
          { userId: user.id, isActive: nextActive },
          {
            onSuccess: () => onOpenChange(false),
          }
        );
      }}
    />
  );
}
