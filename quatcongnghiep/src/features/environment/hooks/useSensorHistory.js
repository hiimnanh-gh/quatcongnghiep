import { useQuery } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { sensorService } from '@/features/environment/services/sensorService';

export function useSensorHistory(sensorId, range = '24h', options = {}) {
  const { customRange = null, enabled = true, ...queryOptions } = options;
  const isCustomReady =
    range !== 'custom' || (Boolean(customRange?.from) && Boolean(customRange?.to));

  return useQuery({
    queryKey: queryKeys.sensors.history(
      sensorId,
      range,
      range === 'custom' ? customRange : null
    ),
    queryFn: ({ signal }) =>
      sensorService.getSensorHistory(sensorId, range, {
        signal,
        from: customRange?.from,
        to: customRange?.to,
      }),
    enabled: Boolean(sensorId) && enabled && isCustomReady,
    staleTime: QUERY_STALE_TIMES.HISTORICAL,
    ...queryOptions,
  });
}
