import { useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/config/queryKeys';
import { COMMAND_STATUS } from '@/constants/commandStatus';
import { fanService } from '@/features/fans/services/fanService';
import { ACTIVE_COMMAND_STATUSES } from '@/features/fans/utils/fanControlPolicy';

const TERMINAL_SET = new Set([
  COMMAND_STATUS.CONFIRMED,
  COMMAND_STATUS.REJECTED,
  COMMAND_STATUS.TIMEOUT,
  COMMAND_STATUS.FAILED,
]);

/**
 * Poll simulated command lifecycle until terminal state, then synchronize cross-page caches.
 */
export function useCommandStatus(commandId, { onResolved } = {}) {
  const queryClient = useQueryClient();
  const notifiedIdRef = useRef(null);

  const query = useQuery({
    queryKey: queryKeys.commands.detail(commandId),
    queryFn: ({ signal }) => fanService.getCommandStatus(commandId, { signal }),
    enabled: Boolean(commandId),
    refetchInterval: (q) => {
      const status = q.state.data?.status;
      if (!status || ACTIVE_STATUS_CHECK(status)) return 150;
      return false;
    },
  });

  const data = query.data;

  useEffect(() => {
    if (!data || !TERMINAL_SET.has(data.status)) return;
    if (notifiedIdRef.current === data.id) return;
    notifiedIdRef.current = data.id;

    queryClient.invalidateQueries({ queryKey: ['fans'] });
    queryClient.invalidateQueries({ queryKey: ['barns'] });
    queryClient.invalidateQueries({ queryKey: ['energy'] });
    queryClient.invalidateQueries({ queryKey: ['history'] });
    onResolved?.(data);
  }, [data, onResolved, queryClient]);

  return query;
}

function ACTIVE_STATUS_CHECK(status) {
  return ACTIVE_COMMAND_STATUSES.includes(status);
}
