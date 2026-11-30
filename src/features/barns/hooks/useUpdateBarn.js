import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PERMISSIONS } from '@/constants/permissions';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { barnService } from '@/features/barns/services/barnService';
import { useToast } from '@/hooks/useToast';

/**
 * Update barn metadata with permission guard and cache invalidation.
 */
export function useUpdateBarn() {
  const queryClient = useQueryClient();
  const { can } = usePermissions();
  const { success, error: showError } = useToast();

  return useMutation({
    mutationFn: async ({ barnId, updates }) => {
      if (!can(PERMISSIONS.MANAGE_DEVICES)) {
        throw new Error('Bạn không có quyền chỉnh sửa thông tin chuồng nuôi.');
      }
      return barnService.updateBarn(barnId, updates);
    },
    onSuccess: async (updated) => {
      await queryClient.invalidateQueries({ queryKey: ['barns'] });
      await queryClient.invalidateQueries({ queryKey: ['farms'] });
      success(
        'Đã cập nhật chuồng nuôi',
        `Thông tin chuồng "${updated.name}" (${updated.code}) đã được lưu.`
      );
    },
    onError: (err) => {
      showError(
        'Không thể cập nhật chuồng nuôi',
        err?.message || 'Vui lòng kiểm tra lại thông tin và thử lại.'
      );
    },
  });
}
