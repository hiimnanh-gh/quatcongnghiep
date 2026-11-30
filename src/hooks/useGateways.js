import { useQuery } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { gatewayService } from '@/services/gatewayService';

export function useGateways(options = {}) {
  return useQuery({
    queryKey: queryKeys.gateways.all,
    queryFn: ({ signal }) => gatewayService.getGateways({ signal }),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
    ...options,
  });
}
