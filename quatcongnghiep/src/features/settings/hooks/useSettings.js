import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/config/queryKeys';
import { settingsService } from '@/features/settings/services/settingsService';

export function useSettings(options = {}) {
  return useQuery({
    queryKey: queryKeys.settings.all,
    queryFn: ({ signal }) => settingsService.getSystemSettings({ signal }),
    staleTime: 30_000,
    ...options,
  });
}

export function useMockRepositoryStats(options = {}) {
  return useQuery({
    queryKey: [...queryKeys.settings.all, 'repo-stats'],
    queryFn: ({ signal }) => settingsService.getMockRepositoryStats({ signal }),
    staleTime: 10_000,
    ...options,
  });
}
