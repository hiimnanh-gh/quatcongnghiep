import { useMutation, useQueryClient } from '@tanstack/react-query';
import { alertService } from '@/features/alerts/services/alertService';
import { useToast } from '@/hooks/useToast';

/**
 * Acknowledge single or multiple alerts and synchronize all alert/history caches.
 * Never mutates device telemetry or marks alerts as resolved.
 */
export function useAcknowledgeAlert() {
  const queryClient = useQueryClient();
  const { success, error, warning } = useToast();

  const invalidateRelatedCaches = async () => {
    await queryClient.invalidateQueries({
      predicate: (q) => ['alerts', 'history'].includes(q.queryKey?.[0]),
    });
  };

  const singleMutation = useMutation({
    mutationFn: ({ alertId, note, actorName }) =>
      alertService.acknowledgeAlert(alertId, { note, actorName }),
    onSuccess: async (updated) => {
      await invalidateRelatedCaches();
      success(`Đã xác nhận cảnh báo ${updated.id}. Lưu ý: sự cố vẫn cần kiểm tra xử lý.`);
    },
    onError: (err) => {
      error(err?.message || 'Không thể xác nhận cảnh báo.');
    },
  });

  const bulkMutation = useMutation({
    mutationFn: ({ alertIds, note, actorName }) =>
      alertService.acknowledgeAlertsBulk(alertIds, { note, actorName }),
    onSuccess: async (res) => {
      await invalidateRelatedCaches();
      if (res.failed.length === 0) {
        success(`Đã xác nhận ${res.succeeded.length} cảnh báo.`);
      } else {
        warning(
          `Đã xác nhận ${res.succeeded.length} cảnh báo; ${res.failed.length} cảnh báo không thể xác nhận.`
        );
      }
    },
    onError: (err) => {
      error(err?.message || 'Không thể xác nhận hàng loạt cảnh báo.');
    },
  });

  return {
    acknowledgeAlert: singleMutation.mutateAsync,
    acknowledgeAlertsBulk: bulkMutation.mutateAsync,
    isPending: singleMutation.isPending || bulkMutation.isPending,
  };
}

