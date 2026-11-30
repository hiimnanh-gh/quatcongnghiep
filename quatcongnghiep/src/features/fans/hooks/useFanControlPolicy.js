import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/config/queryKeys';
import { fanService } from '@/features/fans/services/fanService';

export function useFanControlPolicy(options = {}) {
  return useQuery({
    queryKey: queryKeys.fans.controlPolicy,
    queryFn: ({ signal }) => fanService.getControlPolicy({ signal }),
    staleTime: 60_000,
    ...options,
  });
}
