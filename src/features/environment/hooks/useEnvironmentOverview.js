import { useCallback, useMemo } from 'react';
import { useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { SENSOR_TYPE } from '@/constants/sensorType';
import { alertService } from '@/features/alerts/services/alertService';
import { barnService } from '@/features/barns/services/barnService';
import { farmService } from '@/features/barns/services/farmService';
import { sensorService } from '@/features/environment/services/sensorService';

/**
 * Fetch all independent queries for Environmental Monitoring using shared Service Layer & queryKeys.
 */
export function useEnvironmentOverview({ farmId = '' } = {}) {
  const queryClient = useQueryClient();

  const farmsQuery = useQuery({
    queryKey: queryKeys.farms.all,
    queryFn: ({ signal }) => farmService.getFarms({ signal }),
    staleTime: QUERY_STALE_TIMES.CONFIGURATION,
  });

  const barnsQuery = useQuery({
    queryKey: queryKeys.barns.list({ farmId: farmId || undefined }),
    queryFn: ({ signal }) => barnService.getBarns({ farmId: farmId || undefined }, { signal }),
    staleTime: QUERY_STALE_TIMES.CONFIGURATION,
  });

  const sensorsQuery = useQuery({
    queryKey: queryKeys.sensors.all,
    queryFn: ({ signal }) => sensorService.getSensors({}, { signal }),
    staleTime: QUERY_STALE_TIMES.OPERATIONAL_CONFIG,
  });

  const sensorReadingsQuery = useQuery({
    queryKey: queryKeys.sensors.readings(),
    queryFn: ({ signal }) => sensorService.getSensorReadings({}, { signal }),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
  });

  const thresholdsQuery = useQuery({
    queryKey: queryKeys.sensors.thresholds(),
    queryFn: ({ signal }) => sensorService.getEnvironmentThresholds({}, { signal }),
    staleTime: QUERY_STALE_TIMES.CONFIGURATION,
  });

  const alertsQuery = useQuery({
    queryKey: queryKeys.alerts.all,
    queryFn: ({ signal }) => alertService.getAlerts({}, { signal }),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
  });

  const refetchAll = useCallback(async () => {
    await queryClient.invalidateQueries({
      predicate: (query) => {
        const root = query.queryKey?.[0];
        return ['farms', 'barns', 'sensors', 'alerts'].includes(root);
      },
    });
  }, [queryClient]);

  const isRefreshing =
    farmsQuery.isFetching ||
    barnsQuery.isFetching ||
    sensorsQuery.isFetching ||
    sensorReadingsQuery.isFetching ||
    thresholdsQuery.isFetching ||
    alertsQuery.isFetching;

  return {
    farmsQuery,
    barnsQuery,
    sensorsQuery,
    sensorReadingsQuery,
    thresholdsQuery,
    alertsQuery,
    isRefreshing,
    refetchAll,
  };
}

/**
 * Fetch historical series for all sensors matching a given sensorType across the scoped barns.
 */
export function useEnvironmentHistorySeries({
  barns = [],
  sensors = [],
  sensorType = SENSOR_TYPE.TEMPERATURE,
  timeRange = '24h',
  customRange = null,
}) {
  const barnMap = useMemo(() => new Map(barns.map((b) => [b.id, b])), [barns]);

  const targetSensors = useMemo(
    () => sensors.filter((s) => s.type === sensorType && barnMap.has(s.barnId)),
    [sensors, sensorType, barnMap]
  );

  const isCustomReady =
    timeRange !== 'custom' || (Boolean(customRange?.from) && Boolean(customRange?.to));

  const queries = useQueries({
    queries: targetSensors.map((sensor) => ({
      queryKey: queryKeys.sensors.history(
        sensor.id,
        timeRange,
        timeRange === 'custom' ? customRange : null
      ),
      queryFn: ({ signal }) =>
        sensorService.getSensorHistory(sensor.id, timeRange, {
          signal,
          from: customRange?.from,
          to: customRange?.to,
        }),
      staleTime: QUERY_STALE_TIMES.HISTORICAL,
      enabled: Boolean(sensor.id) && isCustomReady,
    })),
  });

  const isLoading = queries.some((q) => q.isLoading && !q.data);
  const isError = targetSensors.length > 0 && queries.every((q) => q.isError);

  const seriesEntries = useMemo(
    () =>
      targetSensors.map((sensor, index) => {
        const barn = barnMap.get(sensor.barnId);
        return {
          key: sensor.id,
          barnId: sensor.barnId,
          label: barn ? `${barn.name} (${sensor.id})` : sensor.name,
          unit: sensor.unit,
          points: queries[index]?.data || [],
        };
      }),
    [targetSensors, barnMap, queries]
  );

  return {
    seriesEntries,
    targetSensors,
    isLoading,
    isError,
    refetch: () => Promise.all(queries.map((q) => q.refetch())),
  };
}
