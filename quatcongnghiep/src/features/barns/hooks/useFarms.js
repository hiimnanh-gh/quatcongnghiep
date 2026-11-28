import { useQuery } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { farmService } from '@/features/barns/services/farmService';

export function useFarms(options = {}) {
  return useQuery({
    queryKey: queryKeys.farms.all,
    queryFn: ({ signal }) => farmService.getFarms({ signal }),
    staleTime: QUERY_STALE_TIMES.STATIC_METADATA,
    ...options,
  });
}
