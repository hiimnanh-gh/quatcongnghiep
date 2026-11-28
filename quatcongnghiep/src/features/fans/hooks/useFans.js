import { useQuery } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { fanService } from '@/features/fans/services/fanService';

export function useFans(filters = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.fans.list(filters),
    queryFn: ({ signal }) => fanService.getFans(filters, { signal }),
    staleTime: QUERY_STALE_TIMES.OPERATIONAL_CONFIG,
    ...options,
  });
}
