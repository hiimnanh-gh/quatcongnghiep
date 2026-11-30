import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { UserForm } from '@/features/settings/components/users/UserForm';

export function EditUserDialog({
  user,
  open,
  onOpenChange,
  isSelf,
  isLastActiveAdmin,
  isSubmitting,
  onUpdate,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Chỉnh sửa tài khoản</DialogTitle>
          <DialogDescription>
            Cập nhật thông tin hiển thị, vai trò và phạm vi trang trại của {user?.fullName || 'người dùng'}.
          </DialogDescription>
        </DialogHeader>
        {user ? (
          <UserForm
            initialUser={user}
            isSelf={isSelf}
            isLastActiveAdmin={isLastActiveAdmin}
            isSubmitting={isSubmitting}
            submitLabel="Cập nhật tài khoản"
            onCancel={() => onOpenChange(false)}
            onSubmit={(values) => {
              onUpdate(
                { userId: user.id, updates: values },
                {
                  onSuccess: () => onOpenChange(false),
                }
              );
            }}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
