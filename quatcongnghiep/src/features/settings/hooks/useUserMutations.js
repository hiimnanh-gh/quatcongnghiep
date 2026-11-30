import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/config/queryKeys';
import { userService } from '@/features/settings/services/userService';
import { useToast } from '@/hooks/useToast';

export function useUserMutations() {
  const queryClient = useQueryClient();
  const { success, error } = useToast();

  const invalidateUsers = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.history.auditLogs() });
  };

  const createUser = useMutation({
    mutationFn: (payload) => userService.createUser(payload),
    onSuccess: (created) => {
      invalidateUsers();
      success(`Đã tạo tài khoản ${created.fullName}.`);
    },
    onError: (err) => {
      error(err?.message || 'Không thể tạo tài khoản người dùng.');
    },
  });

  const updateUser = useMutation({
    mutationFn: ({ userId, updates }) => userService.updateUser(userId, updates),
    onSuccess: (updated) => {
      invalidateUsers();
      success(`Đã cập nhật tài khoản ${updated.fullName}.`);
    },
    onError: (err) => {
      error(err?.message || 'Không thể cập nhật tài khoản người dùng.');
    },
  });

  const toggleUserStatus = useMutation({
    mutationFn: ({ userId, isActive }) => userService.toggleUserStatus(userId, isActive),
    onSuccess: (updated) => {
      invalidateUsers();
      success(
        updated.isActive
          ? `Đã kích hoạt tài khoản ${updated.fullName}.`
          : `Đã vô hiệu hóa tài khoản ${updated.fullName}.`
      );
    },
    onError: (err) => {
      error(err?.message || 'Không thể thay đổi trạng thái tài khoản.');
    },
  });

  return {
    createUser,
    updateUser,
    toggleUserStatus,
  };
}
