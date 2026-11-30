import { useQuery } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { automationService } from '@/features/automation/services/automationService';

/**
 * Fetch simulated automation execution history records.
 */
export function useAutomationHistory(filters = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.automation.executions(filters),
    queryFn: ({ signal }) => automationService.getExecutionHistory(filters, { signal }),
    staleTime: QUERY_STALE_TIMES.HISTORICAL,
    ...options,
  });
}
