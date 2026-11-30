import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { useBarns } from '@/features/barns/hooks/useBarns';
import { farmService } from '@/features/barns/services/farmService';
import { energyService } from '@/features/energy/services/energyService';
import { useFans } from '@/features/fans/hooks/useFans';
import { useFanTelemetry } from '@/features/fans/hooks/useFanTelemetry';

/**
 * Fetch independent queries for Energy Monitoring using shared Service Layer & queryKeys.
 */
export function useEnergyOverview({ farmId = '', barnId = '' } = {}) {
  const queryClient = useQueryClient();

  const farmsQuery = useQuery({
    queryKey: queryKeys.farms.all,
    queryFn: ({ signal }) => farmService.getFarms({ signal }),
    staleTime: QUERY_STALE_TIMES.CONFIGURATION,
  });

  const barnsQuery = useBarns({ farmId: farmId || undefined });
  const fansQuery = useFans({ barnId: barnId || undefined });
  const telemetryQuery = useFanTelemetry({ barnId: barnId || undefined });

  const energySummaryQuery = useQuery({
    queryKey: queryKeys.energy.summary(barnId || 'all'),
    queryFn: ({ signal }) => energyService.getEnergySummary(barnId || undefined, { signal }),
    staleTime: QUERY_STALE_TIMES.HISTORICAL,
  });

  const refetchAll = useCallback(async () => {
    await queryClient.invalidateQueries({
      predicate: (q) => ['farms', 'barns', 'fans', 'energy'].includes(q.queryKey?.[0]),
    });
  }, [queryClient]);

  const isRefreshing =
    farmsQuery.isFetching ||
    barnsQuery.isFetching ||
    fansQuery.isFetching ||
    telemetryQuery.isFetching ||
    energySummaryQuery.isFetching;

  return {
    farmsQuery,
    barnsQuery,
    fansQuery,
    telemetryQuery,
    energySummaryQuery,
    isRefreshing,
    refetchAll,
  };
}
