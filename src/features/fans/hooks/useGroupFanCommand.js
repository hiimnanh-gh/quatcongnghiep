import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PERMISSIONS } from '@/constants/permissions';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { fanService } from '@/features/fans/services/fanService';
import { useToast } from '@/hooks/useToast';
import { useAuthStore } from '@/stores/authStore';

/**
 * Submit group fan control commands independently per eligible device.
 */
export function useGroupFanCommand() {
  const queryClient = useQueryClient();
  const { can } = usePermissions();
  const user = useAuthStore((state) => state.user);
  const { success, warning, error: showError } = useToast();

  return useMutation({
    mutationFn: async ({ fanIds, commandType, requestedValue = null }) => {
      if (!can(PERMISSIONS.CONTROL_FANS)) {
        throw new Error('Bạn không có quyền điều khiển nhóm quạt.');
      }
      return fanService.sendGroupFanCommand({
        fanIds,
        commandType,
        requestedValue,
        requestedBy: user?.id || 'USR-002',
      });
    },
    onSuccess: (response) => {
      const results = response?.results || [];
      const acceptedCount = results.filter((r) => r.accepted).length;
      const rejectedCount = results.length - acceptedCount;

      if (acceptedCount > 0 && rejectedCount === 0) {
        success(
          'Đã gửi lệnh nhóm quạt',
          `${acceptedCount} thiết bị đã tiếp nhận lệnh, đang chờ xác nhận từ bộ điều khiển.`
        );
      } else if (acceptedCount > 0 && rejectedCount > 0) {
        warning(
          'Gửi lệnh nhóm hoàn tất một phần',
          `${acceptedCount} thiết bị tiếp nhận, ${rejectedCount} thiết bị bị từ chối.`
        );
      } else {
        showError('Không có thiết bị nào tiếp nhận lệnh', 'Vui lòng kiểm tra lý do từng thiết bị.');
      }

      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['fans'] });
        queryClient.invalidateQueries({ queryKey: ['barns'] });
        queryClient.invalidateQueries({ queryKey: ['energy'] });
        queryClient.invalidateQueries({ queryKey: ['history'] });
      }, 320);
    },
    onError: (err) => {
      showError('Không thể thực hiện lệnh nhóm', err?.message || 'Vui lòng thử lại.');
    },
  });
}
