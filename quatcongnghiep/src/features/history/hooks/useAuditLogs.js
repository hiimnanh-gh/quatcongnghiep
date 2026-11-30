import { useQuery } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { historyService } from '@/features/history/services/historyService';

/**
 * Fetch paginated audit logs via centralized HistoryService.
 */
export function useAuditLogs(filters = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.history.auditLogs(filters),
    queryFn: ({ signal }) => historyService.getAuditLogs(filters, { signal }),
    staleTime: QUERY_STALE_TIMES.HISTORICAL,
    ...options,
  });
}

