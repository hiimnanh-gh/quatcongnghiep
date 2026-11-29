import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { energyService } from '@/features/energy/services/energyService';

/**
 * Fetch historical energy consumption series per barn for the selected time range.
 */
export function useEnergyHistory({
  barns = [],
  timeRange = '24h',
  customRange = null,
}) {
  const isCustomReady =
    timeRange !== 'custom' || (Boolean(customRange?.from) && Boolean(customRange?.to));

  const queries = useQueries({
    queries: barns.map((barn) => ({
      queryKey: queryKeys.energy.history(
        barn.id,
        timeRange,
        timeRange === 'custom' ? customRange : null
      ),
      queryFn: ({ signal }) =>
        energyService.getEnergyHistory(barn.id, timeRange, {
          signal,
          from: customRange?.from,
          to: customRange?.to,
        }),
      staleTime: QUERY_STALE_TIMES.HISTORICAL,
      enabled: Boolean(barn.id) && isCustomReady,
    })),
  });

  const isLoading = queries.some((q) => q.isLoading && !q.data);
  const isError = barns.length > 0 && queries.every((q) => q.isError);

  const barnHistories = useMemo(
    () =>
      barns.map((barn, index) => ({
        barnId: barn.id,
        barnName: barn.name,
        points: queries[index]?.data || [],
      })),
    [barns, queries]
  );

  return {
    barnHistories,
    isLoading,
    isError,
    refetch: () => Promise.all(queries.map((q) => q.refetch())),
  };
}
