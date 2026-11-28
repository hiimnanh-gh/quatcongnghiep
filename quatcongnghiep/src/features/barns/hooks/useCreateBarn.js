import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PERMISSIONS } from '@/constants/permissions';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { barnService } from '@/features/barns/services/barnService';
import { useToast } from '@/hooks/useToast';

/**
 * Create a new barn record with permission guard and cache invalidation.
 */
export function useCreateBarn() {
  const queryClient = useQueryClient();
  const { can } = usePermissions();
  const { success, error: showError } = useToast();

  return useMutation({
    mutationFn: async (payload) => {
      if (!can(PERMISSIONS.MANAGE_DEVICES)) {
        throw new Error('Bạn không có quyền tạo mới chuồng nuôi.');
      }
      return barnService.createBarn(payload);
    },
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: ['barns'] });
      await queryClient.invalidateQueries({ queryKey: ['farms'] });
      success(
        'Đã thêm chuồng nuôi',
        `Chuồng "${created.name}" (${created.code}) đã được tạo thành công.`
      );
    },
    onError: (err) => {
      showError(
        'Không thể tạo chuồng nuôi',
        err?.message || 'Vui lòng kiểm tra lại thông tin và thử lại.'
      );
    },
  });
}
