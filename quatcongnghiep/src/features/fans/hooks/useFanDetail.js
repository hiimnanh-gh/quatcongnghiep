import { useQuery } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { fanService } from '@/features/fans/services/fanService';

export function useFanDetail(fanId, options = {}) {
  return useQuery({
    queryKey: queryKeys.fans.detail(fanId),
    queryFn: ({ signal }) => fanService.getFanById(fanId, { signal }),
    enabled: Boolean(fanId),
    staleTime: QUERY_STALE_TIMES.OPERATIONAL_CONFIG,
    ...options,
  });
}
