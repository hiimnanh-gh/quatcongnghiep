import { useQuery } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { historyService } from '@/features/history/services/historyService';

/**
 * Fetch paginated command lifecycle history via centralized HistoryService.
 */
export function useCommandHistory(filters = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.history.commands(filters),
    queryFn: ({ signal }) => historyService.getCommandHistory(filters, { signal }),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
    ...options,
  });
}

