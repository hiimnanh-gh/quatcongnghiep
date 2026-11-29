import { useCallback, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { COMMAND_STATUS } from '@/constants/commandStatus';
import { PERMISSIONS } from '@/constants/permissions';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { useCommandStatus } from '@/features/fans/hooks/useCommandStatus';
import { fanService } from '@/features/fans/services/fanService';
import { useToast } from '@/hooks/useToast';
import { useAuthStore } from '@/stores/authStore';

/**
 * Submit single-fan simulated control commands and track asynchronous confirmation.
 */
export function useFanCommand() {
  const queryClient = useQueryClient();
  const { can } = usePermissions();
  const user = useAuthStore((state) => state.user);
  const { success, error: showError, warning } = useToast();
  const [activeCommandId, setActiveCommandId] = useState(null);

  const handleResolved = useCallback(
    (resolved) => {
      if (resolved.status === COMMAND_STATUS.CONFIRMED) {
        success('Lệnh đã được xác nhận', `Thiết bị ${resolved.deviceId} đã cập nhật trạng thái.`);
      } else if (resolved.status === COMMAND_STATUS.TIMEOUT) {
        warning(
          'Hết thời gian phản hồi',
          resolved.errorMessage || 'Kết quả thực thi chưa chắc chắn do quá thời gian chờ.'
        );
      } else {
        showError(
          'Lệnh bị từ chối hoặc thất bại',
          resolved.errorMessage || 'Bộ điều khiển không thể thực thi lệnh yêu cầu.'
        );
      }
    },
    [showError, success, warning]
  );

  const statusQuery = useCommandStatus(activeCommandId, { onResolved: handleResolved });

  const mutation = useMutation({
    mutationFn: async ({ fanId, commandType, requestedValue = null }) => {
      if (!can(PERMISSIONS.CONTROL_FANS)) {
        throw new Error('Bạn không có quyền điều khiển quạt.');
      }
      return fanService.sendFanCommand({
        fanId,
        commandType,
        requestedValue,
        requestedBy: user?.id || 'USR-002',
      });
    },
    onSuccess: (command) => {
      setActiveCommandId(command.id);
      queryClient.invalidateQueries({ queryKey: ['fans'] });
      queryClient.invalidateQueries({ queryKey: ['history'] });
    },
    onError: (err) => {
      showError('Không thể gửi lệnh điều khiển', err?.message || 'Vui lòng thử lại.');
    },
  });

  return {
    sendCommand: mutation.mutateAsync,
    isSubmitting: mutation.isPending,
    activeCommand: statusQuery.data || mutation.data || null,
    clearActiveCommand: () => setActiveCommandId(null),
  };
}
