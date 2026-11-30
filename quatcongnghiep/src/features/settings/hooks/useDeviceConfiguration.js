import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/config/queryKeys';
import { farmService } from '@/features/barns/services/farmService';
import { fanService } from '@/features/fans/services/fanService';
import { useToast } from '@/hooks/useToast';

export function useFarms(options = {}) {
  return useQuery({
    queryKey: queryKeys.farms.all,
    queryFn: ({ signal }) => farmService.getFarms({ signal }),
    staleTime: 30_000,
    ...options,
  });
}

export function useUpdateFarm() {
  const queryClient = useQueryClient();
  const { success, error } = useToast();

  return useMutation({
    mutationFn: ({ farmId, updates }) => farmService.updateFarm(farmId, updates),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.farms.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.farms.detail(updated.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.history.auditLogs() });
      success('Đã lưu thông tin trang trại.');
    },
    onError: (err) => {
      error(err?.message || 'Không thể cập nhật thông tin trang trại.');
    },
  });
}

export function useUpdateFanMetadata() {
  const queryClient = useQueryClient();
  const { success, error } = useToast();

  return useMutation({
    mutationFn: ({ fanId, updates }) => fanService.updateFanMetadata(fanId, updates),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.fans.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.fans.detail(updated.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.barns.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.history.auditLogs() });
      success(`Đã cập nhật cấu hình thiết bị ${updated.name}.`);
    },
    onError: (err) => {
      error(err?.message || 'Không thể cập nhật cấu hình thiết bị.');
    },
  });
}
