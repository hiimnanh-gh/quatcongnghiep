import { useQuery } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { alertService } from '@/features/alerts/services/alertService';

export function useAlerts(filters = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.alerts.list(filters),
    queryFn: ({ signal }) => alertService.getAlerts(filters, { signal }),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
    ...options,
  });
}
