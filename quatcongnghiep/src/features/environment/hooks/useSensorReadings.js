import { useQuery } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { sensorService } from '@/features/environment/services/sensorService';

export function useSensorReadings(filters = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.sensors.readings(filters),
    queryFn: ({ signal }) => sensorService.getSensorReadings(filters, { signal }),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
    ...options,
  });
}
