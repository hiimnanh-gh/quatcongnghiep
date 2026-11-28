import { useQuery } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { barnService } from '@/features/barns/services/barnService';

export function useBarns(filters = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.barns.list(filters),
    queryFn: ({ signal }) => barnService.getBarns(filters, { signal }),
    staleTime: QUERY_STALE_TIMES.OPERATIONAL_CONFIG,
    ...options,
  });
}
