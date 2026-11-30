import { useQuery } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { fanService } from '@/features/fans/services/fanService';

export function useFanTelemetry(filters = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.fans.telemetry(filters),
    queryFn: ({ signal }) => fanService.getFanTelemetry(filters, { signal }),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
    ...options,
  });
}
