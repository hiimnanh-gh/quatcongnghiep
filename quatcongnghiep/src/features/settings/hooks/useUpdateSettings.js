import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/config/queryKeys';
import { settingsService } from '@/features/settings/services/settingsService';
import { useToast } from '@/hooks/useToast';

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  const { success, error } = useToast();

  return useMutation({
    mutationFn: (updates) => settingsService.saveSystemSettings(updates),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.settings.all, data);
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.farms.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.history.auditLogs() });
      success('Đã lưu cài đặt hệ thống.');
    },
    onError: (err) => {
      error(err?.message || 'Không thể lưu cài đặt hệ thống.');
    },
  });
}

export function useResetDemoData() {
  const queryClient = useQueryClient();
  const { success, error } = useToast();

  return useMutation({
    mutationFn: () => settingsService.resetDemoData(),
    onSuccess: () => {
      queryClient.invalidateQueries();
      success('Đã khôi phục toàn bộ dữ liệu mô phỏng về mặc định.');
    },
    onError: (err) => {
      error(err?.message || 'Không thể khôi phục dữ liệu mô phỏng.');
    },
  });
}
