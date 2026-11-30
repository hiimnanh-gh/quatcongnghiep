import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { UserForm } from '@/features/settings/components/users/UserForm';

export function CreateUserDialog({ open, onOpenChange, isSubmitting, onCreate }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Thêm tài khoản người dùng</DialogTitle>
          <DialogDescription>
            Tạo tài khoản demo mới và gán vai trò phù hợp trong hệ thống AgriVent IoT.
          </DialogDescription>
        </DialogHeader>
        <UserForm
          isSubmitting={isSubmitting}
          submitLabel="Tạo tài khoản"
          onCancel={() => onOpenChange(false)}
          onSubmit={(values) => {
            onCreate(values, {
              onSuccess: () => onOpenChange(false),
            });
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
