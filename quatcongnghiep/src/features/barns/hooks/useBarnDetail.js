import { useQuery } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { barnService } from '@/features/barns/services/barnService';

export function useBarnDetail(barnId, options = {}) {
  return useQuery({
    queryKey: queryKeys.barns.detail(barnId),
    queryFn: ({ signal }) => barnService.getBarnById(barnId, { signal }),
    enabled: Boolean(barnId),
    staleTime: QUERY_STALE_TIMES.OPERATIONAL_CONFIG,
    ...options,
  });
}
