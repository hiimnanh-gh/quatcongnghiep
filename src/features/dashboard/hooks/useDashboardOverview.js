import { useCallback, useMemo } from 'react';
import { useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { SENSOR_TYPE } from '@/constants/sensorType';
import { alertService } from '@/features/alerts/services/alertService';
import { automationService } from '@/features/automation/services/automationService';
import { barnService } from '@/features/barns/services/barnService';
import { farmService } from '@/features/barns/services/farmService';
import { energyService } from '@/features/energy/services/energyService';
import { sensorService } from '@/features/environment/services/sensorService';
import { fanService } from '@/features/fans/services/fanService';
import { historyService } from '@/features/history/services/historyService';
import { gatewayService } from '@/services/gatewayService';

/**
 * Fetch all independent dashboard overview queries using centralized queryKeys and Service Layer.
 * Individual section failures stay isolated so partial data remains visible.
 */
export function useDashboardOverview({ farmId = '', barnId = '' } = {}) {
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

  const fansQuery = useQuery({
    queryKey: queryKeys.fans.all,
    queryFn: ({ signal }) => fanService.getFans({}, { signal }),
    staleTime: QUERY_STALE_TIMES.CONFIGURATION,
  });

  const fanTelemetryQuery = useQuery({
    queryKey: queryKeys.fans.telemetry(),
    queryFn: ({ signal }) => fanService.getFanTelemetry({}, { signal }),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
  });

  const sensorsQuery = useQuery({
    queryKey: queryKeys.sensors.all,
    queryFn: ({ signal }) => sensorService.getSensors({}, { signal }),
    staleTime: QUERY_STALE_TIMES.CONFIGURATION,
  });

  const sensorReadingsQuery = useQuery({
    queryKey: queryKeys.sensors.readings(),
    queryFn: ({ signal }) => sensorService.getSensorReadings({}, { signal }),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
  });

  const gatewaysQuery = useQuery({
    queryKey: queryKeys.gateways.all,
    queryFn: ({ signal }) => gatewayService.getGateways({ signal }),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
  });

  const alertsQuery = useQuery({
    queryKey: queryKeys.alerts.all,
    queryFn: ({ signal }) => alertService.getAlerts({}, { signal }),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
  });

  const energyQuery = useQuery({
    queryKey: queryKeys.energy.summary(barnId || 'all'),
    queryFn: ({ signal }) => energyService.getEnergySummary(barnId || undefined, { signal }),
    staleTime: QUERY_STALE_TIMES.HISTORICAL,
  });

  const auditLogsQuery = useQuery({
    queryKey: queryKeys.history.auditLogs({ page: 1, pageSize: 5 }),
    queryFn: ({ signal }) => historyService.getAuditLogs({ page: 1, pageSize: 5 }, { signal }),
    staleTime: QUERY_STALE_TIMES.HISTORICAL,
  });

  const automationQuery = useQuery({
    queryKey: queryKeys.automation.byBarn('all'),
    queryFn: ({ signal }) => automationService.getAutomationConfig(undefined, { signal }),
    staleTime: QUERY_STALE_TIMES.CONFIGURATION,
  });

  const refetchAll = useCallback(async () => {
    await queryClient.invalidateQueries({
      predicate: (query) => {
        const root = query.queryKey?.[0];
        return [
          'farms',
          'barns',
          'fans',
          'sensors',
          'gateways',
          'alerts',
          'energy',
          'history',
          'automation',
        ].includes(root);
      },
    });
  }, [queryClient]);

  const isCoreLoading =
    (barnsQuery.isLoading && !barnsQuery.data) ||
    (fansQuery.isLoading && !fansQuery.data) ||
    (fanTelemetryQuery.isLoading && !fanTelemetryQuery.data) ||
    (sensorsQuery.isLoading && !sensorsQuery.data) ||
    (sensorReadingsQuery.isLoading && !sensorReadingsQuery.data);

  const isRefreshing =
    farmsQuery.isFetching ||
    barnsQuery.isFetching ||
    fansQuery.isFetching ||
    fanTelemetryQuery.isFetching ||
    sensorsQuery.isFetching ||
    sensorReadingsQuery.isFetching ||
    gatewaysQuery.isFetching ||
    alertsQuery.isFetching ||
    energyQuery.isFetching ||
    auditLogsQuery.isFetching;

  return {
    farmsQuery,
    barnsQuery,
    fansQuery,
    fanTelemetryQuery,
    sensorsQuery,
    sensorReadingsQuery,
    gatewaysQuery,
    alertsQuery,
    energyQuery,
    auditLogsQuery,
    automationQuery,
    isCoreLoading,
    isRefreshing,
    refetchAll,
  };
}

/**
 * Fetch historical temperature and humidity series per barn for the selected time range.
 */
export function useDashboardEnvironmentHistory({
  barns = [],
  sensors = [],
  sensorType = SENSOR_TYPE.TEMPERATURE,
  timeRange = '24h',
}) {
  const targets = useMemo(() => {
    return barns
      .map((barn) => {
        const sensor = sensors.find((s) => s.barnId === barn.id && s.type === sensorType);
        return sensor ? { barn, sensor } : null;
      })
      .filter(Boolean);
  }, [barns, sensors, sensorType]);

  const queries = useQueries({
    queries: targets.map(({ sensor }) => ({
      queryKey: queryKeys.sensors.history(sensor.id, timeRange),
      queryFn: ({ signal }) => sensorService.getSensorHistory(sensor.id, timeRange, { signal }),
      staleTime: QUERY_STALE_TIMES.HISTORICAL,
      enabled: Boolean(sensor.id),
    })),
  });

  const isLoading = queries.some((q) => q.isLoading && !q.data);
  const isError = targets.length > 0 && queries.every((q) => q.isError);
  const error = queries.find((q) => q.isError)?.error || null;

  const barnSeriesList = useMemo(() => {
    return targets.map(({ barn }, index) => ({
      barnId: barn.id,
      barnName: barn.name,
      points: queries[index]?.data || [],
    }));
  }, [targets, queries]);

  return {
    barnSeriesList,
    isLoading,
    isError,
    error,
    refetch: () => Promise.all(queries.map((q) => q.refetch())),
  };
}

/**
 * Fetch historical energy consumption series per barn for the selected time range.
 */
export function useDashboardEnergyHistory({ barns = [], timeRange = '24h' }) {
  const queries = useQueries({
    queries: barns.map((barn) => ({
      queryKey: queryKeys.energy.history(barn.id, timeRange),
      queryFn: ({ signal }) => energyService.getEnergyHistory(barn.id, timeRange, { signal }),
      staleTime: QUERY_STALE_TIMES.HISTORICAL,
      enabled: Boolean(barn.id),
    })),
  });

  const isLoading = queries.some((q) => q.isLoading && !q.data);
  const isError = barns.length > 0 && queries.every((q) => q.isError);
  const error = queries.find((q) => q.isError)?.error || null;

  const barnEnergyHistories = useMemo(() => {
    return barns.map((barn, index) => ({
      barnId: barn.id,
      barnName: barn.name,
      points: queries[index]?.data || [],
    }));
  }, [barns, queries]);

  return {
    barnEnergyHistories,
    isLoading,
    isError,
    error,
    refetch: () => Promise.all(queries.map((q) => q.refetch())),
  };
}
