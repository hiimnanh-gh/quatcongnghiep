import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/config/queryKeys';
import { useToast } from '@/hooks/useToast';
import { gatewayService } from '@/services/gatewayService';

export function useGateways(options = {}) {
  return useQuery({
    queryKey: queryKeys.gateways.all,
    queryFn: ({ signal }) => gatewayService.getGateways({ signal }),
    staleTime: 20_000,
    ...options,
  });
}

export function useUpdateGateway() {
  const queryClient = useQueryClient();
  const { success, error } = useToast();

  return useMutation({
    mutationFn: ({ gatewayId, updates }) => gatewayService.updateGateway(gatewayId, updates),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.gateways.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.gateways.detail(updated.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.history.auditLogs() });
      success(`Đã cập nhật thông tin gateway ${updated.name}.`);
    },
    onError: (err) => {
      error(err?.message || 'Không thể cập nhật thông tin gateway.');
    },
  });
}
