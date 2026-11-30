import { useQuery } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { sensorService } from '@/features/environment/services/sensorService';

export function useSensors(filters = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.sensors.list(filters),
    queryFn: ({ signal }) => sensorService.getSensors(filters, { signal }),
    staleTime: QUERY_STALE_TIMES.OPERATIONAL_CONFIG,
    ...options,
  });
}
