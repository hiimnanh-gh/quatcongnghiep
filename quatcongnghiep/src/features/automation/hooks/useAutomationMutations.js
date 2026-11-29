import { useMutation, useQueryClient } from '@tanstack/react-query';
import { automationService } from '@/features/automation/services/automationService';
import { useToast } from '@/hooks/useToast';

/**
 * Authorized automation mutations with TanStack Query cache invalidation across
 * automation, barns, and dashboard caches.
 */
export function useAutomationMutations() {
  const queryClient = useQueryClient();
  const { success, error } = useToast();

  const invalidateAutomationCaches = async () => {
    await queryClient.invalidateQueries({
      predicate: (q) => ['automation', 'barns'].includes(q.queryKey?.[0]),
    });
  };

  const createRuleMutation = useMutation({
    mutationFn: (ruleInput) => automationService.createRule(ruleInput),
    onSuccess: async (created) => {
      await invalidateAutomationCaches();
      success(`Đã tạo quy tắc "${created.name}" (chế độ mô phỏng).`);
    },
    onError: (err) => {
      error(err?.message || 'Không thể tạo quy tắc tự động.');
    },
  });

  const updateRuleMutation = useMutation({
    mutationFn: ({ ruleId, patch }) => automationService.updateRule(ruleId, patch),
    onSuccess: async (updated) => {
      await invalidateAutomationCaches();
      success(`Đã cập nhật quy tắc "${updated.name}".`);
    },
    onError: (err) => {
      error(err?.message || 'Không thể cập nhật quy tắc.');
    },
  });

  const deleteRuleMutation = useMutation({
    mutationFn: (ruleId) => automationService.deleteRule(ruleId),
    onSuccess: async () => {
      await invalidateAutomationCaches();
      success('Đã xóa quy tắc tự động.');
    },
    onError: (err) => {
      error(err?.message || 'Không thể xóa quy tắc.');
    },
  });

  const saveStageMutation = useMutation({
    mutationFn: (stageInput) => automationService.saveVentilationStage(stageInput),
    onSuccess: async (saved) => {
      await invalidateAutomationCaches();
      success(`Đã lưu cấp độ thông gió "${saved.name}".`);
    },
    onError: (err) => {
      error(err?.message || 'Không thể lưu cấp độ thông gió.');
    },
  });

  const saveScheduleMutation = useMutation({
    mutationFn: (scheduleInput) => automationService.saveSchedule(scheduleInput),
    onSuccess: async (saved) => {
      await invalidateAutomationCaches();
      success(`Đã lưu lịch vận hành "${saved.name}".`);
    },
    onError: (err) => {
      error(err?.message || 'Không thể lưu lịch vận hành.');
    },
  });

  const deleteScheduleMutation = useMutation({
    mutationFn: (scheduleId) => automationService.deleteSchedule(scheduleId),
    onSuccess: async () => {
      await invalidateAutomationCaches();
      success('Đã xóa lịch vận hành.');
    },
    onError: (err) => {
      error(err?.message || 'Không thể xóa lịch vận hành.');
    },
  });

  return {
    createRule: createRuleMutation.mutateAsync,
    updateRule: updateRuleMutation.mutateAsync,
    deleteRule: deleteRuleMutation.mutateAsync,
    saveStage: saveStageMutation.mutateAsync,
    saveSchedule: saveScheduleMutation.mutateAsync,
    deleteSchedule: deleteScheduleMutation.mutateAsync,
    isMutating:
      createRuleMutation.isPending ||
      updateRuleMutation.isPending ||
      deleteRuleMutation.isPending ||
      saveStageMutation.isPending ||
      saveScheduleMutation.isPending ||
      deleteScheduleMutation.isPending,
  };
}
