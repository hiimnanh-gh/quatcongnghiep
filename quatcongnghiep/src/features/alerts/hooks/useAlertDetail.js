import { useQuery } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { alertService } from '@/features/alerts/services/alertService';

/**
 * Fetch single alert detail by alertId.
 */
export function useAlertDetail(alertId, options = {}) {
  return useQuery({
    queryKey: queryKeys.alerts.detail(alertId),
    queryFn: ({ signal }) => alertService.getAlertById(alertId, { signal }),
    enabled: Boolean(alertId),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
    ...options,
  });
}

