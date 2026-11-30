import { useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { automationService } from '@/features/automation/services/automationService';
import { detectAutomationConflicts } from '@/features/automation/utils/conflictDetector';
import { useBarns } from '@/features/barns/hooks/useBarns';
import { useSensorReadings } from '@/features/environment/hooks/useSensorReadings';
import { useSensors } from '@/features/environment/hooks/useSensors';
import { useFans } from '@/features/fans/hooks/useFans';

/**
 * Fetch automation configuration, barns, fans, sensors, and compute conflict analysis.
 */
export function useAutomationRules({ farmId = '', barnId = '' } = {}) {
  const queryClient = useQueryClient();

  const automationQuery = useQuery({
    queryKey: queryKeys.automation.byBarn(barnId || 'all'),
    queryFn: ({ signal }) => automationService.getAutomationConfig(barnId || undefined, { signal }),
    staleTime: QUERY_STALE_TIMES.CONFIGURATION,
  });

  const barnsQuery = useBarns({ farmId: farmId || undefined });
  const fansQuery = useFans();
  const sensorsQuery = useSensors();
  const readingsQuery = useSensorReadings();
  const executionsQuery = useQuery({
    queryKey: queryKeys.automation.executions({ barnId: barnId || undefined }),
    queryFn: ({ signal }) =>
      automationService.getExecutionHistory({ barnId: barnId || undefined }, { signal }),
    staleTime: QUERY_STALE_TIMES.HISTORICAL,
  });

  const barns = useMemo(() => barnsQuery.data || [], [barnsQuery.data]);
  const barnIdsSet = useMemo(() => new Set(barns.map((b) => b.id)), [barns]);

  const rules = useMemo(() => {
    const raw = automationQuery.data?.rules || [];
    return barnIdsSet.size > 0 ? raw.filter((r) => barnIdsSet.has(r.barnId)) : raw;
  }, [automationQuery.data, barnIdsSet]);

  const stages = useMemo(() => {
    const raw = automationQuery.data?.stages || [];
    return barnIdsSet.size > 0 ? raw.filter((s) => barnIdsSet.has(s.barnId)) : raw;
  }, [automationQuery.data, barnIdsSet]);

  const schedules = useMemo(() => {
    const raw = automationQuery.data?.schedules || [];
    return barnIdsSet.size > 0 ? raw.filter((s) => barnIdsSet.has(s.barnId)) : raw;
  }, [automationQuery.data, barnIdsSet]);

  const fans = useMemo(() => fansQuery.data || [], [fansQuery.data]);
  const sensors = useMemo(() => sensorsQuery.data || [], [sensorsQuery.data]);
  const readings = useMemo(() => readingsQuery.data || [], [readingsQuery.data]);
  const executions = useMemo(() => executionsQuery.data || [], [executionsQuery.data]);

  const conflictReport = useMemo(
    () =>
      detectAutomationConflicts({
        rules,
        stages,
        schedules,
        fans,
        sensors,
      }),
    [rules, stages, schedules, fans, sensors]
  );

  const summary = useMemo(() => {
    const enabledCount = rules.filter((r) => r.enabled).length;
    const disabledCount = rules.length - enabledCount;
    const latestExecution =
      [...executions].sort((a, b) => Date.parse(b.executedAt) - Date.parse(a.executedAt))[0] ||
      null;

    return {
      totalRules: rules.length,
      enabledRules: enabledCount,
      disabledRules: disabledCount,
      totalSchedules: schedules.length,
      conflictCount: conflictReport.conflicts.length,
      blockingConflictCount: conflictReport.blockingCount,
      lastExecutionAt: latestExecution?.executedAt || null,
    };
  }, [rules, schedules.length, conflictReport, executions]);

  const refetchAll = useCallback(async () => {
    await queryClient.invalidateQueries({
      predicate: (q) => ['automation', 'barns', 'fans', 'sensors'].includes(q.queryKey?.[0]),
    });
  }, [queryClient]);

  return {
    automationQuery,
    barnsQuery,
    fansQuery,
    sensorsQuery,
    executionsQuery,
    barns,
    rules,
    stages,
    schedules,
    fans,
    sensors,
    readings,
    executions,
    conflictReport,
    summary,
    isLoading: automationQuery.isLoading && !automationQuery.data,
    isRefreshing: automationQuery.isFetching || executionsQuery.isFetching,
    refetchAll,
  };
}
