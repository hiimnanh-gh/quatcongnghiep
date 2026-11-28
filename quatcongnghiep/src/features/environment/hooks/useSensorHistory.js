import { useQuery } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { sensorService } from '@/features/environment/services/sensorService';

export function useSensorHistory(sensorId, range = '24h', options = {}) {
  return useQuery({
    queryKey: queryKeys.sensors.history(sensorId, range),
    queryFn: ({ signal }) => sensorService.getSensorHistory(sensorId, range, { signal }),
    enabled: Boolean(sensorId),
    staleTime: QUERY_STALE_TIMES.OPERATIONAL_CONFIG,
    ...options,
  });
}
